// const express = require("express");
// const router = express.Router({ mergeParams: true });
// const wrapAsync = require("../utils/wrapAsync.js");
// const ExpressError = require("../utils/ExpressError.js");
// const Review = require("../models/review.js");
// const Listing = require("../models/listing.js");
// const { validateReview, isLoggedIn, isReviewAuthor } = require("../middleware.js");

// // POST route to add a review
// router.post(
//     "/",
//     isLoggedIn,
//     validateReview,
//     wrapAsync(async (req, res) => {
//         const { id } = req.params;
//         const listing = await Listing.findById(id);
        
//         if (!listing) {
//             req.flash("error", "Listing not found");
//             return res.redirect("/listings");
//         }

//         const newReview = new Review({
//             ...req.body.review,
//             author: req.user._id,
//             listing: id  // Add reference to the listing
//         });

//         await newReview.save();
//         listing.reviews.push(newReview);
//         await listing.save();
        
//         req.flash("success", "Review added successfully");
//         res.redirect(`/listings/${id}`);
//     })
// );

// // DELETE route to remove a review
// router.delete(
//     "/:reviewId",
//     isLoggedIn,
//     isReviewAuthor,
//     wrapAsync(async (req, res) => {
//         const { id, reviewId } = req.params;
        
//         // Atomic operation to remove review from listing and delete it
//         await Promise.all([
//             Listing.findByIdAndUpdate(id, {
//                 $pull: { reviews: reviewId }
//             }),
//             Review.findByIdAndDelete(reviewId)
//         ]);
        
//         req.flash("success", "Review deleted successfully");
//         res.redirect(`/listings/${id}`);
//     })
// );

// module.exports = router;

const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, validateReview, isReviewAuthor } = require("../middleware.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");

// POST route - Create new review
router.post("/",
    isLoggedIn,
    validateReview,
    wrapAsync(async (req, res) => {
        const { id } = req.params;
        const listing = await Listing.findById(id);
        
        if (!listing) {
            req.flash("error", "Listing not found");
            return res.redirect("/listings");
        }

        const review = new Review(req.body.review);
        review.author = req.user._id;
        review.listing = id;
        await review.save();

        listing.reviews.push(review);
        await listing.save();

        req.flash("success", "Successfully added review!");
        res.redirect(`/listings/${id}`);
    })
);

// DELETE route - Remove review
router.delete("/:reviewId",
    isLoggedIn,
    isReviewAuthor,
    wrapAsync(async (req, res) => {
        const { id, reviewId } = req.params;
        
        await Promise.all([
            Listing.findByIdAndUpdate(id, {
                $pull: { reviews: reviewId }
            }),
            Review.findByIdAndDelete(reviewId)
        ]);

        req.flash("success", "Successfully deleted review");
        res.redirect(`/listings/${id}`);
    })
);

module.exports = router;