const Listing = require("../models/listing.js");
const geocode = require("../utils/geocode.js");
const { imageFromFile, removeImage, thumbnailUrl } = require("../cloudConfig.js");

const DEFAULT_IMAGE = {
    url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=60",
    filename: "listingimage",
};

module.exports.index = async (req, res)=>{
    const allListings = await Listing.find({});
    res.render("listings/index.ejs",{allListings});
};

module.exports.renderNewFrom = (req, res) => {
    res.render("listings/new.ejs")
};

module.exports.showListing = async (req, res) => {
    let { id }= req.params;
    const listing = await Listing.findById(id)
    .populate({
        path : "reviews",
        populate:{
            path : "author",
        }
    })
    .populate("owner");
    if(!listing){
        req.flash("error", "Listing you requested for does not exist !");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs",{listing});
};

module.exports.createListing = async (req, res, next) => {
    const image = imageFromFile(req.file);
    const { location, country } = req.body.listing;
    const geometry = await geocode(location, country);
    if (!geometry) {
        await removeImage(image);
        req.flash("error", `Couldn't find "${location}, ${country}" on the map. Please check the location.`);
        return res.redirect("/listings/new");
    }

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = image || DEFAULT_IMAGE;
    newListing.geometry = geometry;

    await newListing.save();
    req.flash("success", "New Listing Created !");
    res.redirect("/listings");
};


module.exports.renderEditForm = async (req, res) => {
    let { id }= req.params;
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash("error", "Listing you requested for does not exist !");
        return res.redirect("/listings");
    }

    const originalImageUrl = thumbnailUrl(listing.image && listing.image.url);
    res.render("listings/edit.ejs",{listing, originalImageUrl});
};

module.exports.updateListing = async (req, res) => {
    let { id }= req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist !");
        return res.redirect("/listings");
    }

    const locationChanged =
        req.body.listing.location !== listing.location || req.body.listing.country !== listing.country;
    Object.assign(listing, req.body.listing);

    if (locationChanged || !listing.geometry || !listing.geometry.type) {
        const geometry = await geocode(listing.location, listing.country);
        if (geometry) listing.geometry = geometry;
        else req.flash("error", "Couldn't find the new location on the map, so the map pin was not moved.");
    }

    const image = imageFromFile(req.file);
    if (image) listing.image = image;

    await listing.save();
    req.flash("success", "Listing Updated !");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let { id }= req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", " Listing Deleted !");
    res.redirect("/listings");
};
