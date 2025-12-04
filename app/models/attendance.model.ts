import { model, Schema, Types } from "mongoose";
import Joi from "joi";
import { AttendanceInterface } from "../interface/attendance.interface";

//validation schema
export const AttendanceSchemaValidate = Joi.object({
  batchId: Joi.string().required().messages({
    "string.base": "Batch ID must be a string",
    "string.empty": "Batch ID is required",
    "any.required": "Batch ID is required"
  }),
  date: Joi.date().required().messages({
    "date.base": "Date must be a valid date",
    "any.required": "Date is required"
  }),
  presentStudents: Joi.array().items(Joi.string()).messages({
    "array.base": "Present students must be an array of student IDs",
    "string.base": "Each student ID must be a string"
  }),
  absentStudents: Joi.array().items(Joi.string()).messages({
    "array.base": "Absent students must be an array of student IDs",
    "string.base": "Each student ID must be a string"
  })
});

const AttendanceSchema = new Schema<AttendanceInterface>({
  batchId: { type: Schema.Types.ObjectId, ref: "Batch", required: true },
  date: { type: Date, required: true },
  presentStudents: [{ type: Schema.Types.ObjectId, ref: "User" }],
  absentStudents: [{ type: Schema.Types.ObjectId, ref: "User" }]
});

const AttendanceModel = model<AttendanceInterface>(
  "Attendance",
  AttendanceSchema
);

export { AttendanceModel };
