import cloudinary from "../utils/cloudinary.js";
import Listing from "../models/listingSchema.js";
import fs from "fs";

export const uploadImages = async (req, res) => {
  try {
    const uploadPromises = req.files.map(async (file) => {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: "real-estate-listings",
      });
      fs.unlinkSync(file.path); // delete temp file
      return result.secure_url;
    });

    const urls = await Promise.all(uploadPromises);
    res.status(200).json({ success: true, urls });
  } catch (err) {
    console.error("Cloudinary upload error:", err);
    res.status(500).json({ success: false, message: "Image upload failed" });
  }
};

export const createListing = async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      address,
      images,
      bedrooms,
      bathrooms,
      area,
      listedBy,
    } = req.body;

    const newListing = await Listing.create({
      title,
      description,
      price,
      address,
      bedrooms,
      bathrooms,
      area,
      images,
      listedBy,
    });

    res.status(201).json({ success: true, listing: newListing });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
export const getListings = async (req, res) => {
  try {
    const listings = await Listing.find();
    res.json(listings);
  } catch (error) {
    console.error("Error fetching listings:", error);
    res.status(500).json({ message: "Server error fetching listings" });
  }
};
