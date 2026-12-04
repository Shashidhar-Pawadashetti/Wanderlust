const Listing = require("../models/listing");
const ExpressError = require("../utils/ExpressError");
const uploadImage = require("../utils/uploadImage");

module.exports.index = async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id)
        .populate({ path: "reviews", populate: { path: "author" } })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async (req, res) => {
    if (!req.file) {
        throw new ExpressError(400, "Please upload a listing image.");
    }

    const uploadedImage = await uploadImage(req.file.buffer, req.file.originalname);
    const newListing = new Listing(req.body.listing);

    newListing.owner = req.user._id;
    newListing.image = {
        url: uploadedImage.secure_url,
        filename: uploadedImage.public_id
    };

    await newListing.save();

    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    const imageUrl = listing.image?.url || "";
    const originalImageUrl = imageUrl.startsWith("http")
        ? imageUrl.replace("/upload", "/upload/w_250")
        : imageUrl;

    res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

    if (!listing) {
        throw new ExpressError(404, "Listing you requested for does not exist!");
    }

    if (req.file) {
        const uploadedImage = await uploadImage(req.file.buffer, req.file.originalname);
        listing.image = {
            url: uploadedImage.secure_url,
            filename: uploadedImage.public_id
        };

        await listing.save();
    }

    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    const { id } = req.params;
    await Listing.findByIdAndDelete(id);

    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
};
