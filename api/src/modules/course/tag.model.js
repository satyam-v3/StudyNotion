import mongoose from "mongoose";
import { Course } from "./course.model.js";

const tagSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            trim: true
        },
        course: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Course',
            },
        ],
    }
);

export const Tag = mongoose.model('Tag', tagSchema);