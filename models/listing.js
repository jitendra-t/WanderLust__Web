const mongoose = require("mongoose");
const Schema  = mongoose.Schema;
const Review = require('./review.js');
const { CATEGORY_VALUES } = require("../utils/categories.js");

const listingSchema = new Schema({
    title: {
        type: String,
        required: true
    },
    description: String,
    image: 
    {
        url: String,
        filename: String
    },
    price: {
        type: Number,
        min: 0,
    },
    location: String,
    country: String,
    category: {
        type: String,
        enum: CATEGORY_VALUES,
        default: "trending",
    },
    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: "Review",
        },
    ],
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
    geometry: {
        type : {
            type: String,
            enum: ['Point'],
            required: true
        },
        coordinates: {
        type: [Number],
        required: true,
        }
    }
});


listingSchema.post("findOneAndDelete", async (listing) =>{
    if(listing) {
    await Review.deleteMany({ _id : {$in : listing.reviews}});
}
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;