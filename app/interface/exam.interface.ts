import { Types } from "mongoose";

export interface ExamInterface {
  name: string;
  batchId: string | Types.ObjectId;
  date: Date;
  duration: string;
  totalMarks: number;
  obtainedMarks: 
    {
      studentId: string | Types.ObjectId;
      marks: number;
    }[];
}
