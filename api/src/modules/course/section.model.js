import mongoose from "mongoose";
import { SubSection } from "./subSection.model.js";

const sectionSchema = new mongoose.Schema(
    {
        sectionName: {
            type: String,
            required: true
        },
        subSection: [
            {
                type: mongoose.Schema.Types.ObjectId,
                required: true,
                ref: 'SubSection',
            },
        ],
    }
);

export const Section = mongoose.model('Section', sectionSchema);