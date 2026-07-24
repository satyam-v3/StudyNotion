import mongoose from "mongoose";
import { Profile } from "./profile.model.js";
import { Course } from "../course/course.model.js";
import { CourseProgress } from "./courseProgress.model.js";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        password: {
            type: String,
            required: true,
        },
        accountType: {
            type: String,
            enum: ['Admin', 'Student', 'Instructor'],
            required: true,
        },
        refreshTokens: [
            {
                type: String,
            }
        ],
        active: {
            type: Boolean,
            default: true,
        },
        approved: {
            type: Boolean,
            default: true
        },
        additionalDetails: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'Profile',
        },
        courses: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Course',
            },
        ],
        courseProgress: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'CourseProgress',
            },
        ],
        resetPasswordToken: {
            type: String,
        },
        resetPasswordExpires: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

export const User = mongoose.model('User', userSchema);