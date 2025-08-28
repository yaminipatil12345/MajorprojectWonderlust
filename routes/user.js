const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { isLoggedIn, saveRedirectUrl } = require("../middleware.js"); // Corrected import

// Route to display the signup form
router.get("/signup", (req, res) => {
    res.render("users/signup.ejs");
});

// Route to handle user signup
router.post("/signup", wrapAsync(async (req, res) => {
    try {
        let { username, email, password } = req.body;
        const newUser = new User({ email, username });
        const registeredUser = await User.register(newUser, password);
        console.log(registeredUser);

        // Automatically log in the user after signup
        req.login(registeredUser, (err) => {
            if (err) {
                req.flash("error", "Failed to log in after signup");
                return res.redirect("/login");
            }
            req.flash("success", "Welcome to WonderLust!");
            res.redirect("/listings"); // Fixed: Redirect to a default route
        });
    } catch (e) {
        req.flash("error", e.message);
        res.redirect("/signup");
    }
}));

// Route to display the login form
router.get("/login", (req, res) => {
    res.render("users/login.ejs");
});

// Route to handle user login
router.post(
    "/login",
    saveRedirectUrl, // Middleware to save redirect URL
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true,
    }),
    (req, res) => {
        req.flash("success", "Welcome back to WonderLust!");
        let redirectUrl = res.locals.redirectUrl || "/listings"; // Use saved redirect URL or default
        res.redirect(redirectUrl);
    }
);

// Route to handle user logout
router.get("/logout", (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.flash("success", "You have been logged out!");
        res.redirect("/listings");
    });
});

module.exports = router;