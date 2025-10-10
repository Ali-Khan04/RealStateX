import express from "express";
import {
  createListing,
  uploadImages,
  getListings,
} from "../controller/listingController.js";
import multer from "multer";

const router = express.Router();

const upload = multer({ dest: "uploads/" });

router.post("/upload", upload.array("images", 10), uploadImages);
router.post("/", createListing);
router.get("/get", getListings);

export default router;
