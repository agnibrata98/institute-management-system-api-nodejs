import { model, Schema, Types } from "mongoose";
import Joi from "joi";
import { BatchInterface } from "../interface/batch.interface";

//validation schema
export const BatchSchemaValidate = Joi.object({
  name: Joi.string().required().min(3).messages({
    "string.base": "Batch name must be a string",
    "string.empty": "Batch name is required",
    "string.min": "Batch name must be at least 3 characters"
  }),
  courseId: Joi.string().required().messages({
    "string.base": "Course ID must be a string",
    "string.empty": "Course ID is required"
  }),
  teacherId: Joi.string().required().messages({
    "string.base": "Teacher ID must be a string",
    "string.empty": "Teacher ID is required"
  }),
  startDate: Joi.date().required().messages({
    "date.base": "Start date must be a valid date",
    "any.required": "Start date is required"
  }),
  endDate: Joi.date().required().greater(Joi.ref("startDate")).messages({
    "date.base": "End date must be a valid date",
    "date.greater": "End date must be after start date",
    "any.required": "End date is required"
  })
});

const BatchSchema = new Schema<BatchInterface>(
  {
    name: { type: String, required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    teacherId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true }
  },
  { timestamps: true }
);

const BatchModel = model<BatchInterface>("Batch", BatchSchema);

export { BatchModel };
