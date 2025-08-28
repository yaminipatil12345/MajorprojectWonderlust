const Listing = require("../models/listing");
const ExpressError = require("../utils/ExpressError");

module.exports = {
    // INDEX - Display all listings
    index: async (req, res) => {
        try {
            const listings = await Listing.find({}).sort({ createdAt: -1 });
            res.render("listings/index", { 
                listings,
                pageTitle: "All Listings"
            });
        } catch (err) {
            console.error("Error fetching listings:", err);
            throw new ExpressError(500, "Failed to load listings");
        }
    },

    // SHOW - Display single listing
    show: async (req, res, next) => {
        try {
            const listing = await Listing.findById(req.params.id)
                .populate({
                    path: 'owner',
                    select: 'username email' // Only include necessary fields
                })
                .populate({
                    path: 'reviews',
                    populate: {
                        path: 'author',
                        select: 'username' // Only include necessary fields
                    }
                });

            if (!listing) {
                req.flash("error", "Listing not found");
                return res.redirect("/listings");
            }

            res.render("listings/show", {
                listing,
                currentUser: req.user // Pass current user for UI checks
            });
        } catch (err) {
            console.error("Error showing listing:", err);
            throw new ExpressError(500, "Failed to load listing details");
        }
    },

    // NEW - Display form to create new listing
    renderNewForm: (req, res) => {
        res.render("listings/new", {
            pageTitle: "Create New Listing"
        });
    },

    // CREATE - Add new listing to DB
    createListing: async (req, res, next) => {
        try {
            const { listing } = req.body;
            const newListing = new Listing({
                ...listing,
                owner: req.user._id
            });

            await newListing.save();
            req.flash("success", "Successfully created new listing!");
            res.redirect(`/listings/${newListing._id}`);
        } catch (err) {
            console.error("Error creating listing:", err);
            req.flash("error", "Failed to create listing. Please try again.");
            res.redirect("/listings/new");
        }
    },

    // EDIT - Display form to edit listing
    renderEditForm: async (req, res, next) => {
        try {
            const listing = await Listing.findById(req.params.id);
            if (!listing) {
                req.flash("error", "Listing not found");
                return res.redirect("/listings");
            }
            res.render("listings/edit", {
                listing,
                pageTitle: `Edit ${listing.title}`
            });
        } catch (err) {
            console.error("Error fetching listing for edit:", err);
            throw new ExpressError(500, "Failed to load edit page");
        }
    },

    // UPDATE - Update listing in DB
    updateListing: async (req, res, next) => {
        try {
            const { id } = req.params;
            const updatedListing = await Listing.findByIdAndUpdate(
                id,
                { ...req.body.listing },
                { new: true, runValidators: true }
            );
            
            req.flash("success", "Listing updated successfully!");
            res.redirect(`/listings/${updatedListing._id}`);
        } catch (err) {
            console.error("Error updating listing:", err);
            req.flash("error", "Failed to update listing");
            res.redirect(`/listings/${req.params.id}/edit`);
        }
    },

    // DELETE - Remove listing from DB
    deleteListing: async (req, res, next) => {
        try {
            const { id } = req.params;
            await Listing.findByIdAndDelete(id);
            req.flash("success", "Listing deleted successfully");
            res.redirect("/listings");
        } catch (err) {
            console.error("Error deleting listing:", err);
            throw new ExpressError(500, "Failed to delete listing");
        }
    }
};