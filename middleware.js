
const Listing = require("./models/listing.js");
const Review = require("./models/review.js");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema, reviewSchema } = require("./schema.js");

// Auth middleware
module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        req.session.returnTo = req.originalUrl;
        req.flash("error", "You must be logged in");
        return res.redirect("/login");
    }
    next();
};

module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.returnTo) {
        res.locals.returnTo = req.session.returnTo;
    }
    next();
};

// Ownership check
module.exports.isOwner = async (req, res, next) => {
    const { id } = req.params;
    try {
        const listing = await Listing.findById(id).populate('owner');
        if (!listing) {
            req.flash("error", "Listing not found");
            return res.redirect("/listings");
        }
        if (!listing.owner || !listing.owner._id.equals(req.user._id)) {
            req.flash("error", "You don't have permission");
            return res.redirect(`/listings/${id}`);
        }
        next();
    } catch (err) {
        req.flash("error", "Something went wrong");
        res.redirect("/listings");
    }
};

// Validation middlewares
module.exports.validateListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body);
    if (error) {
        const msg = error.details.map(el => el.message).join(",");
        throw new ExpressError(msg, 400);
    }
    next();
};

module.exports.validateReview = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body);
    if (error) {
        const msg = error.details.map(el => el.message).join(",");
        throw new ExpressError(msg, 400);
    }
    next();
};

// Review authorization
module.exports.isReviewAuthor = async (req, res, next) => {
    const { reviewId } = req.params;
    try {
        const review = await Review.findById(reviewId);
        if (!review || !review.author.equals(req.user._id)) {
            req.flash("error", "No permission");
            return res.redirect(`/listings/${req.params.id}`);
        }
        next();
    } catch (err) {
        req.flash("error", "Failed to verify ownership");
        res.redirect("/listings");
    }
};