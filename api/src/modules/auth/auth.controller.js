import crypto from "crypto";
import bcrypt from "bcrypt";
import { mailSender } from "../../utils/mailSender.js";
import { refreshAccessToken, logoutUser, registerUser, loginUser, getCurrentUser, sendOtpService } from "./auth.service.js";
import { User } from "../user/user.model.js";

export const register = async (req, res, next) => {
    try {

        const result = await registerUser(req.body);

        res.cookie(
            "refreshToken",
            result.refreshToken,
            {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                maxAge: 7 * 24 * 60 * 60 * 1000,
            }
        );

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: {
                accessToken: result.accessToken,
                user: result.user,
            },
        });

    } catch (error) {

        if (error.message === "Invalid OTP" || error.message.includes("required")) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        next(error);
    }
};

export const login = async (req, res, next) => {
    try {

        const { email, password } = req.body;

        const result = await loginUser(email, password);

        res.cookie(
            "refreshToken",
            result.refreshToken,
            {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                maxAge: 7 * 24 * 60 * 60 * 1000,
            }
        );

        res.status(200).json({
            success: true,
            data: {
                accessToken: result.accessToken,
                user: result.user,
            },
        });

    } catch (error) {
        next(error);
    }
};

export const refresh = async (req, res, next) => {
    try {

        const refreshToken = req.cookies.refreshToken;

        const data = await refreshAccessToken(refreshToken);

        res.cookie(
            "refreshToken",
            data.refreshToken,
            {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                maxAge: 7 * 24 * 60 * 60 * 1000,
            }
        );

        res.status(200).json({
            success: true,
            data: {
                accessToken: data.accessToken,
            },
        });

    } catch (error) {

        res.clearCookie("refreshToken");

        next(error);

    }
};

export const logout = async (req, res, next) => {
    try {
        // Read the token from the incoming cookie
        const refreshToken = req.cookies.refreshToken;

        // Pass both the userId (from your auth middleware) and the token to the service
        const data = await logoutUser(req.user.userId, refreshToken);

        // Clear the cookie in the user's browser
        res.clearCookie("refreshToken");

        res.status(200).json({
            success: true,
            data,
        });

    } catch (error) {
        next(error);
    }
};

export const currentUser = async (req, res, next) => {
    try {

        const user = await getCurrentUser(req.user.userId);

        res.status(200).json({
            success: true,
            data: user,
        });

    } catch (error) {

        next(error);
    }
};

export const sendOtp = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required to send OTP",
            });
        }

        await sendOtpService(email);

        // We do NOT send the OTP in the JSON response, only a success message
        res.status(200).json({
            success: true,
            message: "OTP sent successfully to your email",
        });

    } catch (error) {

        next(error);

    }
};

// Step 1: Generate Token and Send Email
export const resetPasswordToken = async (req, res) => {
    try {
        const { email } = req.body;

        // 1. Check if user exists
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "This email is not registered with us.",
            });
        }

        // 2. Generate a secure, random token
        const token = crypto.randomBytes(20).toString("hex");

        // 3. Save token and expiration (e.g., 5 minutes from now) to the user document
        user.resetPasswordToken = token;
        user.resetPasswordExpires = Date.now() + 5 * 60 * 1000;
        await user.save();

        // 4. Construct the frontend reset link
        // In production, fetch the base URL from process.env.CLIENT_URL
        const resetUrl = `process.env.CLIENT_URL/update-password/${token}`;

        // 5. Send the email (Uncomment when your mail utility is ready)
        await mailSender(email, "Study-Notion Password Reset", `Your password reset link: ${resetUrl}`);

        return res.status(200).json({
            success: true,
            message: "Password reset link generated successfully.",
            // IMPORTANT: We send the token in the response strictly for API-first testing in Postman. 
            // In production, remove `token` from this response so it only goes to their email.
            token,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Something went wrong while generating the reset token.",
            error: error.message,
        });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { password, token } = req.body;

        // 1. Find user by token AND ensure it hasn't expired
        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() } // $gt means "Greater Than" current time
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Reset token is invalid or has expired.",
            });
        }

        // 2. Hash the new password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3. Update password and wipe the temporary token fields
        user.password = hashedPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password has been reset successfully.",
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Something went wrong while resetting the password.",
            error: error.message,
        });
    }
};