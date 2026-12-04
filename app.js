require("dotenv").config();

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const User = require("./models/user.js");

const listingsRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

const port = Number(process.env.PORT) || 8080;
const dbUrl = process.env.ATLASDB_URL;
const sessionSecret = process.env.SECRET;
const isProduction = process.env.NODE_ENV === "production";

const missingEnvironmentVariables = [
    ["ATLASDB_URL", dbUrl],
    ["SECRET", sessionSecret]
]
    .filter(([, value]) => !value)
    .map(([name]) => name);

if (missingEnvironmentVariables.length > 0) {
    throw new Error(
        `Missing required environment variables: ${missingEnvironmentVariables.join(", ")}. ` +
        "Copy .env.example to .env and configure the values."
    );
}

if (isProduction) {
    app.set("trust proxy", 1);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);

app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: sessionSecret
    },
    touchAfter: 24 * 60 * 60
});

store.on("error", (error) => {
    console.error("MongoDB session store error:", error);
});

const sessionOptions = {
    store,
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: "lax",
        secure: isProduction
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
    next();
});

app.get("/", (req, res) => {
    res.redirect("/listings");
});

app.use("/listings", listingsRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);

app.use((err, req, res, next) => {
    console.error("Request error:", err);

    const { statusCode = 500, message = "Something went wrong" } = err;
    res.status(statusCode).render("error.ejs", { statusCode, message });
});

async function startServer() {
    await mongoose.connect(dbUrl);
    console.log("MongoDB connected");

    const server = app.listen(port, () => {
        console.log(`Wanderlust is listening on port ${port}`);
    });

    const shutdown = (signal) => {
        console.log(`${signal} received. Shutting down gracefully...`);

        server.close(async () => {
            await mongoose.disconnect();
            console.log("HTTP server and MongoDB connection closed");
            process.exit(0);
        });
    };

    process.once("SIGINT", () => shutdown("SIGINT"));
    process.once("SIGTERM", () => shutdown("SIGTERM"));

    return server;
}

if (require.main === module) {
    startServer().catch((error) => {
        console.error("Wanderlust startup failed:", error);
        process.exitCode = 1;
    });
}

module.exports = { app, startServer };
