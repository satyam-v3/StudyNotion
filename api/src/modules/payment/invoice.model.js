import mongoose from 'mongoose';
import { User } from '../user/user.model.js';
import { Course } from '../course/course.model.js';

const invoiceSchema = new mongoose.Schema(
    {
        users: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        courseName: {
            type: String,
            required: true
        },
        price: {
            type: String,
            required: true
        },
        address: {
            type: String
        },
        pincode: {
            type: String
        },
        courseID: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'Course',
        },
    },
    {
        timestamps: true
    }
);

export const Invoice = mongoose.model('Invoice', invoiceSchema);