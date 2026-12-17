const Listing = require("../models/listing.js");
const Review = require("../models/review.js");

module.exports.createReview = async (req, res) => {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
        req.flash("error", "That listing no longer exists.");
        return res.redirect("/listings");
    }
    if (listing.owner && listing.owner.equals(req.user._id)) {
        req.flash("error", "You can't review your own listing.");
        return res.redirect(`/listings/${listing._id}`);
    }

    const review = new Review({ ...req.body.review, author: req.user._id });
    await review.save();
    listing.reviews.push(review._id);
    await listing.save();

    req.flash("success", "Thanks! Your review is posted.");
    res.redirect(`/listings/${listing._id}#reviews`);
};

module.exports.destroyReview = async (req, res) => {
    const { id, reviewId } = req.params;
    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
    await Review.findByIdAndDelete(reviewId);
    req.flash("success", "Review deleted.");
    res.redirect(`/listings/${id}#reviews`);
};
