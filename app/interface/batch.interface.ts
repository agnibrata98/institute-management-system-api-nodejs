import { Types } from "mongoose";

export interface BatchInterface {
  name: string;
  courseId: string | Types.ObjectId;
  teacherId: string | Types.ObjectId;
  startDate: Date;
  endDate: Date;
}
