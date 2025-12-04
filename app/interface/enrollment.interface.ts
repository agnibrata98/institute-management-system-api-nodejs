import { Types } from "mongoose";

export interface EnrollmentInterface {
  studentId: string | Types.ObjectId;
  batchId: string | Types.ObjectId;
  courseId: string | Types.ObjectId;
  enrolledAt: Date;
}
