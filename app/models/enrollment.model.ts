import { model, Schema, Types } from "mongoose";
import Joi from "joi";
import { BatchInterface } from "../interface/batch.interface";
import { EnrollmentInterface } from "../interface/enrollment.interface";

//validation schema
export const BatchSchemaValidate = Joi.object({
  studentId: Joi.string().required().messages({
    "string.base": "Student ID must be a string",
    "string.empty": "Student ID is required",
    "any.required": "Student ID is required"
  }),
  batchId: Joi.string().required().messages({
    "string.base": "Batch ID must be a string",
    "string.empty": "Batch ID is required",
    "any.required": "Batch ID is required"
  }),
  courseId: Joi.string().required().messages({
    "string.base": "Course ID must be a string",
    "string.empty": "Course ID is required",
    "any.required": "Course ID is required"
  }),
  enrolledAt: Joi.date().required().messages({
    "date.base": "Enrolled at must be a valid date",
    "any.required": "Enrolled at is required"
  })
});

const EnrollmentSchema = new Schema<EnrollmentInterface>({
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    enrolledAt: { type: Date, default: Date.now }
});

const EnrollmentModel = model<EnrollmentInterface>("Enrollment", EnrollmentSchema);

export { EnrollmentModel };
