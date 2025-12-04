import { model, Schema, Types } from "mongoose";
import Joi from "joi";
import { CourseInterface } from "../interface/course.interface";

//validation schema
export const CourseSchemaValidate = Joi.object({
  name: Joi.string().required().min(3),
  description: Joi.string().required().min(10),
  duration: Joi.string().required(),
  fees: Joi.string().required(),
});

const CourseSchema = new Schema<CourseInterface>({
    name: { type: String, required: true },
    description: { type: String, required: true },
    duration: { type: String, required: true },
    fees: { type: Number, required: true }
}, { timestamps: true });

const CourseModel = model<CourseInterface>("Course", CourseSchema);

export { CourseModel };
