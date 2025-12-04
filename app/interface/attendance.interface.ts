import { Types } from "mongoose";

export interface AttendanceInterface {
  batchId: string | Types.ObjectId;
  date: Date;
  presentStudents: string[] | Types.ObjectId[];
  absentStudents: string[] | Types.ObjectId[];
}
