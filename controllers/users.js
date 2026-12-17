const User = require("../models/user.js");
const { signupSchema } = require("../schema.js");

module.exports.renderSignupForm = (req, res) => {
    res.render("users/signup.ejs", { pageTitle: "Sign up" });
};

module.exports.signup = async (req, res, next) => {
    const { error, value } = signupSchema.validate(req.body, { stripUnknown: true });
    if (error) {
        req.flash("error", error.details[0].message.replace(/"/g, ""));
        return res.redirect("/signup");
    }

    const { username, email, password } = value;
    let registeredUser;
    try {
        registeredUser = await User.register(new User({ email, username }), password);
    } catch (err) {
        // passport-local-mongoose reports duplicate usernames as UserExistsError.
        req.flash("error", err.name === "UserExistsError" ? "That username is taken. Try another one." : err.message);
        return res.redirect("/signup");
    }

    req.login(registeredUser, (err) => {
        if (err) return next(err);
        req.flash("success", `Welcome to WanderLust, ${registeredUser.username}!`);
        res.redirect("/listings");
    });
};

module.exports.renderLoginForm = (req, res) => {
    res.render("users/login.ejs", { pageTitle: "Log in" });
};

module.exports.login = (req, res) => {
    req.flash("success", `Welcome back, ${req.user.username}!`);
    // Only follow local paths, never an absolute URL.
    const target = res.locals.redirectUrl;
    const redirectUrl = typeof target === "string" && target.startsWith("/") && !target.startsWith("//")
        ? target
        : "/listings";
    res.redirect(redirectUrl);
};

module.exports.logout = (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);
        req.flash("success", "You've been logged out.");
        res.redirect("/listings");
    });
};
