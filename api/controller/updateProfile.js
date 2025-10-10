import User from "../models/userSchema.js";
import mongoose from "mongoose";
import { exceptionHandler } from "../utils/exceptionHandler.js";

export const updateAvatar = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { avatar } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "Id is required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Id format",
      });
    }

    if (!avatar || typeof avatar !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid image format",
      });
    }

    if (!avatar.startsWith("data:image/")) {
      return res.status(400).json({
        success: false,
        message: "Invalid image format",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.avatar = avatar;
    const savedUser = await user.save();

    res.status(200).json({
      success: true,
      message: "Avatar updated successfully",
      avatarUrl: savedUser.avatar,
      user: {
        _id: savedUser._id,
        username: savedUser.username,
        email: savedUser.email,
        avatar: savedUser.avatar,
        phone: savedUser.phone,
        bio: savedUser.bio,
        authProvider: savedUser.authProvider,
      },
    });
  } catch (err) {
    console.error("Avatar update error:", err);
    console.error("Error stack:", err.stack);

    if (err.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Validation error: " + err.message,
      });
    }

    if (err.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error occurred",
      error: err.message,
    });
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID format",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.authProvider === "google" && req.body.email) {
      delete req.body.email;
    }

    const allowedFields = ["username", "email", "phone", "bio"];
    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        _id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        avatar: updatedUser.avatar,
        phone: updatedUser.phone,
        bio: updatedUser.bio,
        authProvider: updatedUser.authProvider,
      },
    });
  } catch (err) {
    console.error("Update user error:", err);
    console.error("Error stack:", err.stack);

    if (err.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Validation error: " + err.message,
      });
    }

    if (err.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error occurred",
      error: err.message,
    });
  }
};

export const deleteProfile = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return next(exceptionHandler(400, "User ID is required"));
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return next(exceptionHandler(400, "Invalid user ID format"));
    }

    // Verify user owns this account (assuming req.userId is set by auth middleware)
    if (req.userId && req.userId !== userId) {
      return next(
        exceptionHandler(
          401,
          "Unauthorized: You can only delete your own account"
        )
      );
    }

    const user = await User.findById(userId);
    if (!user) {
      return next(exceptionHandler(404, "User not found"));
    }

    await User.findByIdAndDelete(userId);

    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    });

    res.status(200).json({
      success: true,
      message: "User account deleted successfully",
    });
  } catch (error) {
    console.error("Delete profile error:", error);
    next(exceptionHandler(500, "Server error occurred"));
  }
};
