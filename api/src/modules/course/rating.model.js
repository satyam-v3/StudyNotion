import mongoose from 'mongoose';
import { User } from '../user/user.model.js';

const ratingAndReviewSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        rating: {
            type: Number,
            required: true
        },
        review: {
            type: String,
            required: true,
            trim: true
        },
    }
);

export const RatingAndReview = mongoose.model('RatingAndReview', ratingAndReviewSchema);