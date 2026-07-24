import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import otpGenerator from "otp-generator";
import { User } from "../user/user.model.js";
import { Profile } from "../user/profile.model.js";
import { generateAccessToken, generateRefreshToken, generateAuthPayload } from "./auth.utils.js";
import { OTP } from "./otp.model.js";

export const registerUser = async (payload) => {
    const { name, email, password, accountType, otp } = payload;

    // 1. Validate required fields
    if (!name || !email || !password || !accountType || !otp) {
        throw new Error("All fields are required, including OTP");
    }

    // 2. Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
        throw new Error("User already exists");
    }

    // 3. Find the most recent OTP for this email
    // .sort({ createdAt: -1 }) ensures we get the latest one if they requested multiple
    const recentOtp = await OTP.findOne({ email: email.toLowerCase() })
        .sort({ createdAt: -1 })
        .limit(1);

    if (!recentOtp) {
        throw new Error("OTP not found or expired");
    }

    // 4. Validate OTP
    if (recentOtp.otp !== otp) {
        throw new Error("Invalid OTP");
    }

    // 5. Hash the password securely
    const hashedPassword = await bcrypt.hash(password, 10);

    // 6. Create the Profile document FIRST (Because User model requires its ID)
    const profileDetails = await Profile.create({
        gender: null,
        dateOfBirth: null,
        about: null,
        contactNumber: null,
    });

    // 7. Create the User document
    const user = await User.create({
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        accountType,
        additionalDetails: profileDetails._id, // Link the profile we just created!
    });

    // 8. Clean up the OTP document so it can't be reused
    await OTP.deleteOne({ _id: recentOtp._id });

    // 9. Generate Tokens using your existing utility
    return generateAuthPayload(user);
};

export const loginUser = async (email, password) => {

    const user = await User.findOne({ email, });

    if (!user) {
        throw new Error("Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
        throw new Error("Invalid credentials");
    }

    return generateAuthPayload(user);
}

export const refreshAccessToken = async (refreshToken) => {
    if (!refreshToken) {
        throw new Error("Refresh token required");
    }

    let decoded;
    try {
        decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            throw new Error("Refresh token expired");
        }
        throw new Error("Invalid refresh token");
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
        throw new Error("User not found");
    }

    // Find the specific token in the array
    const tokenIndex = user.refreshTokens.indexOf(refreshToken);

    if (tokenIndex === -1) {
        throw new Error("Invalid refresh token");
    }

    const accessToken = generateAccessToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);

    // Replace the old token with the new one (Token Rotation)
    user.refreshTokens[tokenIndex] = newRefreshToken;
    await user.save();

    return {
        accessToken,
        refreshToken: newRefreshToken,
    };
};

export const logoutUser = async (userId, refreshTokenToRemove) => {
    // $pull is a MongoDB operator that removes a specific item from an array
    await User.findByIdAndUpdate(
        userId,
        {
            $pull: { refreshTokens: refreshTokenToRemove },
        }
    );

    return {
        message: "Logged out successfully",
    };
};

export const getCurrentUser = async (userId) => {
    // Exclude the refreshTokens array for security and payload size
    const user = await User.findById(userId).select("-password -refreshTokens");

    if (!user) {
        throw new Error("User not found");
    }

    return user;
};

export const sendOtpService = async (email) => {
    // 1. Check if user is already registered
    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
        throw new Error("User already exists. Please log in.");
    }

    // 2. Generate a 6-digit numeric OTP
    let otp = otpGenerator.generate(6, {
        upperCaseAlphabets: false,
        lowerCaseAlphabets: false,
        specialChars: false,
    });

    // 3. Ensure the OTP is strictly unique in the current database (edge case prevention)
    let result = await OTP.findOne({ otp: otp });

    while (result) {
        otp = otpGenerator.generate(6, {
            upperCaseAlphabets: false,
            lowerCaseAlphabets: false,
            specialChars: false,
        });
        result = await OTP.findOne({ otp: otp });
    }

    // 4. Save to Database (This automatically triggers your pre-save email hook)
    const otpPayload = {
        email: email.toLowerCase(),
        otp
    };

    const otpBody = await OTP.create(otpPayload);

    return otpBody;
};