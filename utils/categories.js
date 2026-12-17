// Single source of truth for listing categories: used by the Mongoose model,
// the Joi validator, the listing forms and the filter bar.
const CATEGORIES = [
    { value: "trending", label: "Trending", icon: "fa-solid fa-fire" },
    { value: "rooms", label: "Rooms", icon: "fa-solid fa-bed" },
    { value: "iconic-cities", label: "Iconic Cities", icon: "fa-solid fa-mountain-city" },
    { value: "castles", label: "Castles", icon: "fa-brands fa-fort-awesome" },
    { value: "mountains", label: "Mountains", icon: "fa-solid fa-mountain-sun" },
    { value: "amazing-pools", label: "Amazing Pools", icon: "fa-solid fa-person-swimming" },
    { value: "camping", label: "Camping", icon: "fa-solid fa-campground" },
    { value: "farms", label: "Farms", icon: "fa-solid fa-cow" },
    { value: "arctic", label: "Arctic", icon: "fa-solid fa-snowflake" },
];

const CATEGORY_VALUES = CATEGORIES.map((c) => c.value);

module.exports = { CATEGORIES, CATEGORY_VALUES };
