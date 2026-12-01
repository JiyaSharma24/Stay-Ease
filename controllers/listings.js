
const Listing = require("../models/Listing.js");
const mbxGeocoding= require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient=mbxGeocoding({accessToken:mapToken});
const ExpressError = require("../utils/ExpressError.js");
const mongoose = require("mongoose");


module.exports.index = async (req, res, next) => {
    try {
        const search = (req.query.search || "").trim();
        const category = (req.query.category || "").trim();

        let filter = {};

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { location: { $regex: search, $options: "i" } },
                { country: { $regex: search, $options: "i" } }
            ];
        }

        if (category && category !== "Trending") {
            filter.category = category;
        }

        console.log("Selected category:", category);
        console.log("MongoDB filter:", filter);

        const allListings = await Listing.find(filter);

        console.log("Filtered listings:", allListings.length);

        res.render("listings/index", {
            allListings,
            search,
            category
        });

    } catch (err) {
        next(err);
    }
};
// SHOW LISTING
module.exports.show = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ExpressError(400, "Invalid Listing ID");
    }

    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author"
            }
        })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing does not exist");
        return res.redirect("/listings");
    }
console.log("MAP TOKEN:", mapToken ? "Available" : "Missing");
console.log("LISTING GEOMETRY:", listing.geometry);
    res.render("listings/show", {
        listing,
        mapToken
    });
};
// NEW FORM
module.exports.renderNewForm = (req, res) => {
  res.render("listings/new");
};

// CREATE

module.exports.createListing = async (req, res, next) => {
  try {
    const { location, country } = req.body.listing;

    // Get coordinates using Mapbox
    const response = await geocodingClient
      .forwardGeocode({
        query: `${location}, ${country}`,
        limit: 1
      })
      .send();

    if (!response.body.features.length) {
      throw new ExpressError(400, "Location not found");
    }

    // Get longitude and latitude
    const coords = response.body.features[0].geometry.coordinates;

    // Create new listing
    const newListing = new Listing(req.body.listing);

    // Save GeoJSON coordinates
    newListing.geometry = {
      type: "Point",
      coordinates: coords
    };

    // Save image
    newListing.image = {
      url: req.file.path,
      filename: req.file.filename
    };

    // Set listing owner
    newListing.owner = req.user._id;

    await newListing.save();

    req.flash("success", "New listing created!");

    res.redirect("/listings");

  } catch (err) {
    next(err);
  }
};

// EDIT FORM

// EDIT FORM
module.exports.renderEditForm = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return next(new ExpressError(400, "Invalid Listing ID"));
        }

        const listing = await Listing.findById(id);

        if (!listing) {
            req.flash("error", "Listing does not exist");
            return res.redirect("/listings");
        }

        let originalimage = listing.image.url;
        originalimage = originalimage.replace(
            "/upload",
            "/upload/h_300,w_250"
        );

        res.render("listings/edit.ejs", {
            listing,
            originalimage
        });

    } catch (err) {
        next(err);
    }
};


// UPDATE

module.exports.updateListing = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ExpressError(400, "Invalid Listing ID");
    }

    const listing = await Listing.findById(id);

    if (!listing) {
      throw new ExpressError(404, "Listing not found");
    }

    Object.assign(listing, req.body.listing);

    // Update coordinates if location changes
    const { location, country } = req.body.listing;

    if (location && country) {
      const response = await geocodingClient
        .forwardGeocode({
          query: `${location}, ${country}`,
          limit: 1
        })
        .send();

      if (!response.body.features.length) {
        throw new ExpressError(400, "Location not found");
      }

      listing.geometry = {
        type: "Point",
        coordinates: response.body.features[0].geometry.coordinates
      };
    }

    // Update image if uploaded
    if (req.file) {
      listing.image = {
        url: req.file.path,
        filename: req.file.filename
      };
    }

    await listing.save();

    req.flash("success", "Listing updated!");

    res.redirect(`/listings/${id}`);

  } catch (err) {
    next(err);
  }
};

// DELETE
module.exports.destroy = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).send("❌ Invalid Listing ID");
  }

  try {
    const deletedListing = await Listing.findByIdAndDelete(id);

    if (!deletedListing) {
      return res.status(404).send("❌ Listing not found");
    }

    req.flash("success", "Listing is deleted");
    res.redirect("/listings");
  } catch (err) {
    console.error("🔥 Error deleting listing:", err);
    res.status(500).send("Internal Server Error");
  }
};