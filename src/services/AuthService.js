const User = require('../models/User');
const AppError = require('../utils/AppError');
const { generateToken, generateRefreshToken } = require('../utils/tokenUtils');
const bcrypt = require('bcryptjs');

class AuthService {
  async signup(userData) {
    const { name, email, password, role, interests } = userData;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new AppError('Email is already registered', 400);
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'attendee',
      interests: interests || [],
    });

    // Generate tokens
    const token = generateToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    return {
      success: true,
      user: user.toJSON(),
      token,
      refreshToken,
    };
  }

  async login(email, password) {
    // Validate email & password
    if (!email || !password) {
      throw new AppError('Please provide email and password', 400);
    }

    // Find user and select password field
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    // Compare password
    const isPasswordCorrect = await user.comparePassword(password);
    if (!isPasswordCorrect) {
      user.loginAttempts += 1;
      if (user.loginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 30 * 60 * 1000); // Lock for 30 min
      }
      await user.save();
      throw new AppError('Invalid email or password', 401);
    }

    // Reset login attempts
    user.loginAttempts = 0;
    user.lockUntil = undefined;
    user.lastLogin = new Date();
    await user.save();

    // Generate tokens
    const token = generateToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    return {
      success: true,
      user: user.toJSON(),
      token,
      refreshToken,
    };
  }

  async updateProfile(userId, updateData) {
    const user = await User.findByIdAndUpdate(
      userId,
      {
        name: updateData.name,
        bio: updateData.bio,
        phone: updateData.phone,
        interests: updateData.interests,
        avatar: updateData.avatar,
        location: updateData.location,
      },
      { new: true, runValidators: true }
    );

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  }

  async changePassword(userId, currentPassword, newPassword) {
    const user = await User.findById(userId).select('+password');

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Check current password
    const isPasswordCorrect = await user.comparePassword(currentPassword);
    if (!isPasswordCorrect) {
      throw new AppError('Current password is incorrect', 401);
    }

    // Update password
    user.password = newPassword;
    user.passwordChangeAt = new Date();
    await user.save();

    return { success: true };
  }

  async getUserById(userId) {
    const user = await User.findById(userId).populate('bookedEvents');
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return user;
  }
}

module.exports = new AuthService();
