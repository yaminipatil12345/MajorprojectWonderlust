// const express = require("express");
// const mongoose = require("mongoose");
// const path = require("path");
// const methodOverride = require("method-override");
// const ejsMate = require("ejs-mate");
// const session = require("express-session");
// const MongoStore = require("connect-mongo");
// const flash = require("connect-flash");
// const passport = require("passport");
// const LocalStrategy = require("passport-local");
// const User = require("./models/user.js");
// const Listing = require("./models/listing.js");
// const ExpressError = require("./utils/ExpressError.js");
// const listingRouter = require("./routes/listing.js");
// const reviewRouter = require("./routes/review.js");
// const userRouter = require("./routes/user.js");

// // Fix mongoose strictQuery warning
// mongoose.set('strictQuery', true);

// // Initialize Express app
// const app = express();

// // Set the view engine to EJS
// app.engine("ejs", ejsMate);
// app.set("view engine", "ejs");
// app.set("views", path.join(__dirname, "views"));

// // Middleware
// app.use(express.urlencoded({ extended: true }));
// app.use(methodOverride("_method"));
// app.use(express.static(path.join(__dirname, "/public")));

// // Session configuration
// const MONGO_URL = "mongodb://127.0.0.1:27017/wonderlust";
// const sessionOptions = {
//     secret: "mysupersecretCode",
//     resave: false,
//     saveUninitialized: true,
//     store: MongoStore.create({ 
//         mongoUrl: MONGO_URL,
//         touchAfter: 24 * 3600 // time period in seconds
//     }),
//     cookie: {
//         expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
//         maxAge: 7 * 24 * 60 * 60 * 1000,
//         httpOnly: true,
//         // secure: true // enable in production with HTTPS
//     }
// };
// app.use(session(sessionOptions));
// app.use(flash());

// // Passport configuration
// app.use(passport.initialize());
// app.use(passport.session());
// passport.use(new LocalStrategy(User.authenticate()));
// passport.serializeUser(User.serializeUser());
// passport.deserializeUser(User.deserializeUser());

// // Flash messages and current user middleware
// app.use((req, res, next) => {
//     res.locals.success = req.flash("success");
//     res.locals.error = req.flash("error");
//     res.locals.currentUser = req.user;
//     next();
// });

// // MongoDB Connection
// async function main() {
//     try {
//         await mongoose.connect(MONGO_URL, {
//             useNewUrlParser: true,
//             useUnifiedTopology: true
//         });
//         console.log("Connected to MongoDB");

//         // Optional: Data cleanup
//         await Listing.deleteMany({ 
//             $or: [
//                 { price: { $exists: false } },
//                 { price: null }
//             ]
//         });
//     } catch (err) {
//         console.error("DB Connection Error:", err);
//         process.exit(1);
//     }
// }

// main().catch(err => console.error(err));

// // Routes
// app.use("/listings", listingRouter);
// app.use("/listings/:id/reviews", reviewRouter);
// app.use("/", userRouter);

// // 404 Route
// app.all("*", (req, res, next) => {
//     next(new ExpressError(404, "Page Not Found"));
// });

// // Error Handling Middleware
// app.use((err, req, res, next) => {
//     const { statusCode = 500, message = "Something went wrong!" } = err;
//     console.error("Error:", { statusCode, message, stack: err.stack });
//     res.status(statusCode).render("error", { message });
// });

// // Server Listener
// const PORT = process.env.PORT || 8080;
// app.listen(PORT, () => {
//     console.log(`App is listening on port ${PORT}`);
// });
// require('events').EventEmitter.defaultMaxListeners = 15;
// const express = require("express");
// const mongoose = require("mongoose");
// const path = require("path");
// const methodOverride = require("method-override");
// const ejsMate = require("ejs-mate");
// const session = require("express-session");
// const MongoStore = require("connect-mongo");
// const flash = require("connect-flash");
// const passport = require("passport");
// const LocalStrategy = require("passport-local");
// const User = require("./models/user.js");
// const ExpressError = require("./utils/ExpressError.js");
// const path = require('path');
// app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// // Database connection
// mongoose.set('strictQuery', true);
// const MONGO_URL = "mongodb://127.0.0.1:27017/wonderlust";

// // Routes
// const listingRouter = require("./routes/listing.js");
// const reviewRouter = require("./routes/review.js");
// const userRouter = require("./routes/user.js");

// const app = express();

// // View engine setup
// app.engine("ejs", ejsMate);
// app.set("view engine", "ejs");
// app.set("views", path.join(__dirname, "views"));

// // Middleware
// app.use(express.urlencoded({ extended: true }));
// app.use(methodOverride("_method"));
// app.use(express.static(path.join(__dirname, "public")));

// // Session configuration
// const store = MongoStore.create({
//     mongoUrl: MONGO_URL,
//     touchAfter: 24 * 3600,
//     crypto: { secret: "mysupersecretcode" }
// });

// app.use(session({
//     store,
//     secret: "mysupersecret",
//     resave: false,
//     saveUninitialized: true,
//     cookie: {
//         httpOnly: true,
//         expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
//         maxAge: 1000 * 60 * 60 * 24 * 7
//     }
// }));

// // Passport setup
// app.use(passport.initialize());
// app.use(passport.session());
// passport.use(new LocalStrategy(User.authenticate()));
// passport.serializeUser(User.serializeUser());
// passport.deserializeUser(User.deserializeUser());

// // Flash messages
// app.use(flash());
// app.use((req, res, next) => {
//     res.locals.currentUser = req.user;
//     res.locals.success = req.flash("success");
//     res.locals.error = req.flash("error");
//     next();
// });

// // Database connection
// async function main() {
//     await mongoose.connect(MONGO_URL);
//     console.log("Connected to MongoDB");
// }
// main().catch(err => console.log(err));

// // Routes
// app.use("/", userRouter);
// app.use("/listings", listingRouter);
// app.use("/listings/:id/reviews", reviewRouter);

// // 404 handler
// app.all("*", (req, res, next) => {
//     next(new ExpressError(404, "Page Not Found"));
// });

// // Error handler

// // Error handler
// app.use((err, req, res, next) => {
//     const { statusCode = 500, message = "Something went wrong" } = err;
//     res.status(statusCode).render("error", { 
//         statusCode,  // Make sure to pass statusCode
//         message 
//     });
// });

// // Start server
// const PORT = 8080;
// app.listen(PORT, () => {
//     console.log(`Server running on port ${PORT}`);
// });
if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}
require('events').EventEmitter.defaultMaxListeners = 15;
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");
const ExpressError = require("./utils/ExpressError.js");

// Database connection
mongoose.set('strictQuery', true);
// const MONGO_URL = "mongodb://127.0.0.1:27017/wonderlust";
const dbUrl = process.env.ATLASDB_URL;

// Routes
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

const app = express();

// View engine setup
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
// Fixed this line
// Add this near your other middleware
app.use(express.static(path.join(__dirname, "public")));


// Session configuration
const store = MongoStore.create({
    mongoUrl: dbUrl,
    touchAfter: 24 * 3600,
    crypto: { secret: "mysupersecretcode" }
});

store.on("error", (err) => {
    console.log("ERROR in MONGO SESSION STORE", err);
});


const sessionConfig = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true,
        expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
};


app.use(session(sessionConfig));

// Passport setup
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Flash messages
app.use(flash());
app.use((req, res, next) => {
    res.locals.currentUser = req.user;
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next();
});

// Database connection
async function main() {
    await mongoose.connect(dbUrl);
    console.log("Connected to MongoDB");
}
main().catch(err => console.log(err));

// Routes
app.use("/", userRouter);
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);

// 404 handler
app.all("*", (req, res, next) => {
    next(new ExpressError(404, "Page Not Found"));
});

// Error handler
app.use((err, req, res, next) => {
    const { statusCode = 500, message = "Something went wrong" } = err;
    res.status(statusCode).render("error", { 
        statusCode,
        message 
    });
});

// Start server
const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});