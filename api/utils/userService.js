import User from "../models/userSchema.js";

export const findUserById = async (userId) => {
  try {
    const user = await User.findById(userId);
    return user;
  } catch (error) {
    throw new Error("Error finding user: " + error.message);
  }
};

export const updateUserAvatar = async (userId, avatarData) => {
  try {
    const user = await User.findById(userId);

    if (!user) {
      return null;
    }

    user.avatar = avatarData;
    const savedUser = await user.save();

    return savedUser;
  } catch (error) {
    throw new Error("Error updating avatar: " + error.message);
  }
};

export const updateUserProfile = async (userId, updateData, authProvider) => {
  try {
    if (authProvider === "google" && updateData.email) {
      delete updateData.email;
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    return updatedUser;
  } catch (error) {
    throw new Error("Error updating profile: " + error.message);
  }
};

export const deleteUserById = async (userId) => {
  try {
    const user = await User.findById(userId);

    if (!user) {
      return null;
    }

    await User.findByIdAndDelete(userId);

    return true;
  } catch (error) {
    throw new Error("Error deleting user: " + error.message);
  }
};
