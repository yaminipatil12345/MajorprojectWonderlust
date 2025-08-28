const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");
const multer = require("multer");
const { storage } = require("../cloudconfig.js");

const upload = multer({ storage });


// ROUTES

// INDEX Route
router.get("/", wrapAsync(async (req, res) => {
    const listings = await Listing.find({});
    res.render("listings/index", { listings });
}));

// NEW Route
router.get("/new", isLoggedIn, (req, res) => {
    res.render("listings/new");
});

// CREATE Route
router.post("/",
    isLoggedIn,
    upload.single("listing[image]"),   // <-- must match form input name
    wrapAsync(async (req, res, next) => {
        validateListing(req, res, next);   // ✅ validate after multer parses form
    }),
    wrapAsync(async (req, res) => {
        const { listing } = req.body;

        // Default placeholder image
        let imageData = {
            url: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
            filename: "defaultImage"
        };

        // If Cloudinary file uploaded, use it
        if (req.file) {
            imageData = {
                url: req.file.path,
                filename: req.file.filename
            };
        }

        const newListing = new Listing({
            ...listing,
            image: imageData,
            owner: req.user._id,
            geometry: {
                type: "Point",
                coordinates: [77.2090, 28.6139] // Default Delhi coords
            }
        });

        await newListing.save();
        req.flash("success", "Successfully created new listing!");
        res.redirect(`/listings/${newListing._id}`);
    })
);

// SHOW Route
router.get("/:id", wrapAsync(async (req, res) => {
    const listing = await Listing.findById(req.params.id)
        .populate("owner")
        .populate({
            path: "reviews",
            populate: { path: "author" }
        });

    if (!listing) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }

    res.render("listings/show", { 
        listing,
        currUser: req.user
    });
}));

// EDIT Route
router.get("/:id/edit", 
    isLoggedIn,
    wrapAsync(async (req, res, next) => {
        const listing = await Listing.findById(req.params.id).populate("owner");
        if (!listing) {
            req.flash("error", "Listing not found");
            return res.redirect("/listings");
        }
        res.locals.listing = listing;
        next();
    }),
    isOwner,
    (req, res) => {
        res.render("listings/edit", { listing: res.locals.listing });
    }
);

// UPDATE Route
router.put("/:id", 
    isLoggedIn,
    isOwner,
    upload.single("listing[image]"),
    wrapAsync(async (req, res, next) => {
        validateListing(req, res, next);  // ✅ validate after multer
    }),
    wrapAsync(async (req, res) => {
        const { id } = req.params;
        const listing = await Listing.findByIdAndUpdate(id, req.body.listing, { new: true });

        // If new image uploaded, replace it
        if (req.file) {
            listing.image = {
                url: req.file.path,
                filename: req.file.filename
            };
            await listing.save();
        }

        req.flash("success", "Listing updated successfully!");
        res.redirect(`/listings/${id}`);
    })
);

// DELETE Route
router.delete("/:id", 
    isLoggedIn,
    isOwner,
    wrapAsync(async (req, res) => {
        const { id } = req.params;
        await Listing.findByIdAndDelete(id);
        req.flash("success", "Listing deleted successfully");
        res.redirect("/listings");
    })
);

// Helper function
function isValidURL(url) {
    try {
        new URL(url);
        return true;
    } catch (_) {
        return false;
    }
}

module.exports = router;
