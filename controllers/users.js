const User = require("../models/user");

module.exports.renderSignupForm = (req, res) => {
    res.render("users/signup.ejs");
};

module.exports.renderLoginForm = (req, res) => {
    res.render("users/login.ejs");
};

module.exports.logIn = (req, res) => {
    req.flash("success", "Welcome back to WanderLust!");

    const redirectUrl = res.locals.redirectUrl || "/listings";
    delete req.session.redirectUrl;

    res.redirect(redirectUrl);
};

module.exports.signUp = async (req, res, next) => {
    try {
        const { username, email, password } = req.body;
        const newUser = new User({ username, email });
        const registeredUser = await User.register(newUser, password);

        req.login(registeredUser, (error) => {
            if (error) {
                return next(error);
            }

            req.flash("success", "Welcome to WanderLust!");
            res.redirect("/listings");
        });
    } catch (error) {
        if (error.code === 11000) {
            req.flash("error", "That username or email is already registered.");
        } else {
            req.flash("error", error.message);
        }

        res.redirect("/signup");
    }
};

module.exports.logOut = (req, res, next) => {
    req.logOut((error) => {
        if (error) {
            return next(error);
        }

        req.flash("success", "You are logged out now!");
        res.redirect("/listings");
    });
};
