const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const ExpressError = require("../utils/ExpressError.js");
const { listingSchema, reviewSchema } = require("../schema.js");

module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        // Only remember pages the user can be sent back to with a GET.
        if (req.method === "GET") req.session.redirectUrl = req.originalUrl;
        req.flash("error", "Please log in to continue.");
        return res.redirect("/login");
    }
    next();
};

// Passport regenerates the session on login, so copy the return URL into
// res.locals before authentication runs.
module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};

// Rejects malformed ids with a 404 instead of a Mongoose CastError.
module.exports.validateObjectIds = (...params) => (req, res, next) => {
    for (const name of params) {
        if (!mongoose.isValidObjectId(req.params[name])) {
            return next(new ExpressError(404, "That page doesn't exist."));
        }
    }
    next();
};

module.exports.isOwner = async (req, res, next) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "That listing no longer exists.");
        return res.redirect("/listings");
    }
    if (!listing.owner || !listing.owner.equals(res.locals.currUser._id)) {
        req.flash("error", "Only the host can change this listing.");
        return res.redirect(`/listings/${id}`);
    }
    res.locals.listing = listing;
    next();
};

module.exports.isReviewAuthor = async (req, res, next) => {
    const { id, reviewId } = req.params;
    const review = await Review.findById(reviewId);
    if (!review) {
        req.flash("error", "That review no longer exists.");
        return res.redirect(`/listings/${id}`);
    }
    if (!review.author || !review.author.equals(res.locals.currUser._id)) {
        req.flash("error", "You can only delete your own reviews.");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

const validateWith = (schema) => (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) {
        const message = error.details.map((d) => d.message.replace(/"/g, "")).join(", ");
        return next(new ExpressError(400, message));
    }
    req.body = value; // trimmed, type-converted values
    next();
};

module.exports.validateListing = validateWith(listingSchema);
module.exports.validateReview = validateWith(reviewSchema);
