const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isOwner, validateListing, validateObjectIds } = require("./middleware.js");
const listingController = require("../controllers/listings.js");
const { upload } = require("../cloudConfig.js");

router
    .route("/")
    .get(wrapAsync(listingController.index))
    .post(
        isLoggedIn,
        upload.single("listing[image]"),
        validateListing,
        wrapAsync(listingController.createListing)
    );

router.get("/new", isLoggedIn, listingController.renderNewForm);

router
    .route("/:id")
    .all(validateObjectIds("id"))
    .get(wrapAsync(listingController.showListing))
    .put(
        isLoggedIn,
        wrapAsync(isOwner),
        upload.single("listing[image]"),
        validateListing,
        wrapAsync(listingController.updateListing)
    )
    .delete(isLoggedIn, wrapAsync(isOwner), wrapAsync(listingController.destroyListing));

router.get(
    "/:id/edit",
    validateObjectIds("id"),
    isLoggedIn,
    wrapAsync(isOwner),
    wrapAsync(listingController.renderEditForm)
);

module.exports = router;
