import { model, Schema, Types } from "mongoose";
import Joi from "joi";
import { AttendanceInterface } from "../interface/attendance.interface";
import { ExamInterface } from "../interface/exam.interface";

//validation schema
export const ExamSchemaValidate = Joi.object({
  name: Joi.string().required().min(3).messages({
    "string.base": "Exam name must be a string",
    "string.empty": "Exam name is required",
    "string.min": "Exam name must be at least 3 characters",
    "any.required": "Exam name is required"
  }),
  batchId: Joi.string().required().messages({
    "string.base": "Batch ID must be a string",
    "string.empty": "Batch ID is required",
    "any.required": "Batch ID is required"
  }),
  date: Joi.date().required().messages({
    "date.base": "Exam date must be a valid date",
    "any.required": "Exam date is required"
  }),
  duration: Joi.string().required().messages({
    "string.base": "Duration must be a string",
    "string.empty": "Duration is required",
    "any.required": "Duration is required"
  }),
  totalMarks: Joi.number().required().messages({
    "number.base": "Total marks must be a number",
    "any.required": "Total marks are required"
  }),
  obtainedMarks: Joi.array()
    .items(
      Joi.object({
        studentId: Joi.string().required().messages({
          "string.base": "Student ID must be a string",
          "string.empty": "Student ID is required",
          "any.required": "Student ID is required"
        }),
        marks: Joi.number().required().messages({
          "number.base": "Marks must be a number",
          "any.required": "Marks are required"
        })
      })
    )
    .messages({
      "array.base": "Marks must be an array of student marks objects"
    })
});

const ExamSchema = new Schema<ExamInterface>(
  {
    name: { type: String, required: true },
    batchId: { type: Schema.Types.ObjectId, ref: "Batch", required: true },
    date: { type: Date, required: true },
    duration: { type: String, required: true },
    totalMarks: { type: Number, required: true },
    obtainedMarks: [
      {
        studentId: { type: Schema.Types.ObjectId, ref: "User" },
        marks: { type: Number }
      }
    ]
  },
  { timestamps: true }
);

const ExamModel = model<ExamInterface>("Exam", ExamSchema);

export { ExamModel };
