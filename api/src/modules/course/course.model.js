import mongoose from "mongoose";
import { User } from "../user/user.model.js";
import { Section } from "./section.model.js";
import { Tag } from "./tag.model.js";
import { RatingAndReview } from "./rating.model.js";

const courseSchema = new mongoose.Sechema(
    {
        courseName: {
            type: String,
            required: true,
            trim: true
        },
        courseDescription: {
            type: String,
            required: true,
            trim: true
        },
        instructor: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        whatYouWillLearn: {
            type: String
        },
        courseContent: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Section',
            },
        ],
        ratingAndReviews: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'RatingAndReview',
            },
        ],
        price: {
            type: Number,
            required: true
        },
        thumbnail: {
            type: String
        }, // Will hold the Cloudinary URL
        tags: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Tag',
            },
        ],
        studentsEnrolled: [
            {
                type: mongoose.Schema.Types.ObjectId,
                required: true,
                ref: 'User',
            },
        ],
    },
    {
        timestamps: true
    }
);

export const Course = mongoose.model('Course', courseSchema);