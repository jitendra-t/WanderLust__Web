const Joi = require("joi");
const { CATEGORY_VALUES } = require("./utils/categories.js");

module.exports.listingSchema = Joi.object({
    listing: Joi.object({
        title: Joi.string().trim().max(100).required(),
        description: Joi.string().trim().max(2000).required(),
        location: Joi.string().trim().max(100).required(),
        country: Joi.string().trim().max(60).required(),
        price: Joi.number().integer().min(0).max(10000000).required(),
        category: Joi.string().valid(...CATEGORY_VALUES).required(),
        image: Joi.string().allow("", null),
    }).required(),
});

module.exports.reviewSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number().integer().min(1).max(5).required(),
        comment: Joi.string().trim().max(1000).required(),
    }).required(),
});

module.exports.signupSchema = Joi.object({
    username: Joi.string().trim().pattern(/^[A-Za-z0-9_.-]{3,30}$/).required()
        .messages({ "string.pattern.base": "Username must be 3–30 letters, numbers, dots, dashes or underscores" }),
    email: Joi.string().trim().lowercase().email().max(254).required(),
    password: Joi.string().min(8).max(128).required(),
});
