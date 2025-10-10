import express from "express";
import {
  updateAvatar,
  updateUser,
  deleteProfile,
} from "../controller/updateProfile.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import {
  validateUserId,
  validateAvatar,
  validateProfileUpdate,
  checkUserOwnership,
} from "../middlewares/validateProfile.js";

const router = express.Router();

router.post(
  "/avatar/:userId",
  verifyToken,
  validateUserId,
  checkUserOwnership,
  validateAvatar,
  updateAvatar
);

router.put(
  "/:userId",
  verifyToken,
  validateUserId,
  checkUserOwnership,
  validateProfileUpdate,
  updateUser
);

router.delete(
  "/delete/:userId",
  verifyToken,
  validateUserId,
  checkUserOwnership,
  deleteProfile
);

export default router;
