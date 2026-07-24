import mongoose from 'mongoose';
import { Course } from '../course/course.model.js';
import { SubSection } from '../course/subSection.model.js';

const courseProgressSchema = new mongoose.Schema({
    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
    },
    completedVideos: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'SubSection',
        },
    ],
});

export const CourseProgress = mongoose.model('CourseProgress', courseProgressSchema);