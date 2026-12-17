const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const { validateReview, isLoggedIn, isReviewAuthor, validateObjectIds } = require("./middleware.js");
const reviewController = require("../controllers/reviews.js");

router.post(
    "/",
    validateObjectIds("id"),
    isLoggedIn,
    validateReview,
    wrapAsync(reviewController.createReview)
);

router.delete(
    "/:reviewId",
    validateObjectIds("id", "reviewId"),
    isLoggedIn,
    wrapAsync(isReviewAuthor),
    wrapAsync(reviewController.destroyReview)
);

module.exports = router;
