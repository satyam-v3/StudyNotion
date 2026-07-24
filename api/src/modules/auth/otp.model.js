import mongoose from 'mongoose';
import { mailSender } from '../../utils/mailSender.js';
import { otpTemplate } from './templates/otpVerificationTemplate.js';

const otpSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
    },
    otp: {
        type: String,
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 300, // Document will automatically be deleted after 5 minutes (300 seconds)
    },
});

const sendVerificationEmail = async (email, otp) => {
    try {
        const mailResponse = await mailSender(
            email,
            'Verification Email from StudyNotion',
            otpTemplate(otp)
        );
        console.log('Email sent successfully: ', mailResponse.messageId);
    } catch (error) {
        console.error('Error occurred while sending verification email: ', error);
        throw error;
    }
};

// Mongoose Pre-save Hook: Runs right before the document is saved to MongoDB
otpSchema.pre('save', async function () {
    // Only send an email when a new document is created
    if (this.isNew) {
        try {
            await sendVerificationEmail(this.email, this.otp);
        } catch (error) {
            console.error("Error occurred while sending OTP email: ", error);
            throw error;
        }
    }
});

export const OTP = mongoose.model('OTP', otpSchema);