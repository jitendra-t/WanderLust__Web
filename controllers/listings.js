const Listing = require("../models/listing.js");
const geocode = require("../utils/geocode.js");
const { imageFromFile, removeImage, thumbnailUrl } = require("../cloudConfig.js");
const { CATEGORIES, CATEGORY_VALUES } = require("../utils/categories.js");

const DEFAULT_IMAGE = {
    url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=60",
    filename: "listingimage",
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

module.exports.index = async (req, res) => {
    const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 100) : "";
    const category = CATEGORY_VALUES.includes(req.query.category) ? req.query.category : "";

    const filter = {};
    if (category) filter.category = category;
    if (q) {
        const pattern = new RegExp(escapeRegex(q), "i");
        filter.$or = [{ title: pattern }, { location: pattern }, { country: pattern }];
    }

    const allListings = await Listing.find(filter).sort({ _id: -1 });
    res.render("listings/index.ejs", { allListings, categories: CATEGORIES, q, category });
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs", { categories: CATEGORIES, pageTitle: "List your home" });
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
        req.flash("error", "That listing doesn't exist or was removed.");
        return res.redirect("/listings");
    }
    const category = CATEGORIES.find((c) => c.value === listing.category);
    res.render("listings/show.ejs", { listing, category, pageTitle: listing.title });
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
    req.flash("success", "Your listing is live!");
    res.redirect(`/listings/${newListing._id}`);
};


module.exports.renderEditForm = async (req, res) => {
    let { id }= req.params;
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash("error", "That listing doesn't exist or was removed.");
        return res.redirect("/listings");
    }

    const originalImageUrl = thumbnailUrl(listing.image && listing.image.url);
    res.render("listings/edit.ejs", {
        listing,
        originalImageUrl,
        categories: CATEGORIES,
        pageTitle: `Edit ${listing.title}`,
    });
};

module.exports.updateListing = async (req, res) => {
    let { id }= req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "That listing doesn't exist or was removed.");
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
    const previousImage = listing.image;
    if (image) listing.image = image;

    await listing.save();
    if (image) await removeImage(previousImage);
    req.flash("success", "Listing updated.");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let { id }= req.params;
    const deleted = await Listing.findByIdAndDelete(id);
    if (deleted) await removeImage(deleted.image);
    req.flash("success", "Listing deleted.");
    res.redirect("/listings");
};
