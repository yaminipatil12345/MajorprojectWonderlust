const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

/**
 * Listing Schema
 * Defines the structure and validation for property listings.
 * Includes geospatial data, image validation, and review references.
 */
const listingSchema = new Schema({
  // Basic Information
  title: {
    type: String,
    required: [true, "Title is required"],
    trim: true,
    maxlength: [100, "Title cannot exceed 100 characters"],
    validate: {
      validator: (v) => v.trim().length > 0,
      message: "Title cannot be empty",
    },
  },

  description: {
    type: String,
    required: [true, "Description is required"],
    minlength: [20, "Description should be at least 20 characters"],
    validate: {
      validator: (v) => v.trim().length >= 20,
      message: "Description must be meaningful (at least 20 characters)",
    },
  },

  // Media
  image: {
    filename: {
      type: String,
      default: "listing_image",
    },
    url: {
      type: String,
      default: "https://images.unsplash.com/photo-1625505826533-5c80aca7d157?ixlib=rb-4.0.3",
      validate: {
        validator: (v) =>
          /^(https?:\/\/.*\.(?:png|jpg|jpeg|gif|webp)|https?:\/\/images\.unsplash\.com\/.*|https?:\/\/.*\.(?:unsplash|pexels)\.com\/.*)$/i.test(v),
        message: (props) =>
          `${props.value} is not a valid image URL! Must be .jpg, .png, etc. or from Unsplash/Pexels`,
      },
    },
  },

  // Pricing
  price: {
    type: Number,
    required: [true, "Price is required"],
    min: [0, "Price cannot be negative"],
    max: [1000000, "Price cannot exceed ₹10,00,000"],
    get: (v) => Math.round(v * 100) / 100,
    set: (v) => Math.round(v * 100) / 100,
  },

  // Location Details
  location: {
    type: String,
    required: [true, "Location is required"],
    trim: true,
    validate: {
      validator: (v) => v.trim().length > 0,
      message: "Location cannot be empty",
    },
  },

  country: {
    type: String,
    required: [true, "Country is required"],
    trim: true,
    validate: {
      validator: (v) => v.trim().length > 0,
      message: "Country cannot be empty",
    },
  },

  // Relationships
  reviews: [
    {
      type: Schema.Types.ObjectId,
      ref: "Review",
    },
  ],

  owner: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: [true, "Listing must have an owner"],
    validate: {
      validator: (v) => mongoose.Types.ObjectId.isValid(v),
      message: "Invalid owner reference",
    },
  },

  // Geospatial Data
  geometry: {
    type: {
      type: String,
      enum: ["Point"],
      required: true,
      default: "Point",
    },
    coordinates: {
      type: [Number],
      required: [true, "Coordinates are required"],
      validate: {
        validator: function (v) {
          return (
            Array.isArray(v) &&
            v.length === 2 &&
            !isNaN(v[0]) &&
            !isNaN(v[1]) &&
            v[0] >= -180 &&
            v[0] <= 180 &&
            v[1] >= -90 &&
            v[1] <= 90
          );
        },
        message: (props) =>
          `Invalid coordinates [longitude, latitude]. Received: ${JSON.stringify(
            props.value
          )}`,
      },
    },
  },
}, {
  // Schema Options
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
  toObject: {
    virtuals: true,
    transform: (doc, ret) => {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
});

/**
 * Virtual for average rating
 * @returns {string} Average rating to 1 decimal place
 */
listingSchema.virtual("avgRating").get(function () {
  if (this.reviews?.length > 0) {
    const sum = this.reviews.reduce((total, review) => total + (review.rating || 0), 0);
    return (sum / this.reviews.length).toFixed(1);
  }
  return "0.0";
});

/**
 * Post-delete hook to clean up reviews
 */
listingSchema.post("findOneAndDelete", async (doc) => {
  if (doc?.reviews?.length > 0) {
    await Review.deleteMany({ _id: { $in: doc.reviews } });
  }
});

/**
 * Text index for search functionality
 */
listingSchema.index({
  title: "text",
  description: "text",
  location: "text",
  country: "text",
});

// 2dsphere index for geospatial queries
listingSchema.index({ geometry: "2dsphere" });

/**
 * Pre-save hook to validate geometry
 */
listingSchema.pre("save", function (next) {
  if (this.geometry?.coordinates) {
    if (
      !Array.isArray(this.geometry.coordinates) ||
      this.geometry.coordinates.length !== 2 ||
      isNaN(this.geometry.coordinates[0]) ||
      isNaN(this.geometry.coordinates[1])
    ) {
      throw new Error("Invalid coordinates format");
    }
  }
  next();
});

module.exports = mongoose.model("Listing", listingSchema);