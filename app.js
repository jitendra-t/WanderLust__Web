if(process.env.NODE_ENV != 'production'){
    require('dotenv').config();
}

for (const name of ["ATLASDB_URL", "SECRET"]) {
    if (!process.env[name]) {
        console.error(`Missing required environment variable ${name}. See .env.example.`);
        process.exit(1);
    }
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");
const { useCloudinary, UPLOAD_DIR } = require("./cloudConfig.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

// const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

const dbUrl = process.env.ATLASDB_URL;




main().then(() => {
    console.log("connected to db");
})
    .catch((err) => {
        console.error("Could not connect to MongoDB:", err.message);
        process.exit(1);
});
async function main() {
    await mongoose.connect(dbUrl);
}

app.set("view engine","ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "/public")));
if (!useCloudinary) app.use("/uploads", express.static(UPLOAD_DIR));

// Behind Render/Railway/Fly the app sits behind an HTTPS proxy.
app.set("trust proxy", 1);

app.get("/healthz", (req, res) => {
    const ok = mongoose.connection.readyState === 1;
    res.status(ok ? 200 : 503).json({ ok });
});

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET,
    },
    touchAfter: 24 * 3600,
})

store.on("error", (err) => {
    console.error("Session store error:", err);
});

const sessionOptions = {
    store,
    secret:process.env.SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7,
        httpOnly: true,
        sameSite: "lax",
        secure: "auto", // HTTPS-only cookies when served over HTTPS
    }
};


app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    res.locals.searchQuery = typeof req.query.q === "string" ? req.query.q : "";
    res.locals.searchCategory = typeof req.query.category === "string" ? req.query.category : "";
    next();
});

// app.get("/demouser", async (req, res) => {
//     let fakeUser = new User({
//         email: "student@gmail.com",
//         username: "alpha-student",
//         });
    
//         let registeredUser = await User.register(fakeUser, "helloworld");
//         res.send(registeredUser);
// });
// });

app.get("/", (req, res) => res.redirect("/listings"));
app.use("/listings",listingRouter);
app.use("/listings/:id/reviews",reviewRouter);
app.use("/", userRouter);


app.all( "*" ,(req, res, next) =>{
    next(new ExpressError(404, "The page you're looking for doesn't exist."));
});

app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);

    let statusCode = err.statusCode || 500;
    let message = err.message;
    if (err.name === "CastError") {
        statusCode = 404;
        message = "That page doesn't exist.";
    } else if (err.name === "ValidationError" || err.code === "LIMIT_FILE_SIZE") {
        statusCode = 400;
    }
    if (statusCode >= 500) {
        console.error(err);
        message = "Something went wrong on our side. Please try again.";
    }
    res.status(statusCode).render("error.ejs", { statusCode, message, pageTitle: "Error" });
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
    console.log(`server is running on port ${port}`);
});