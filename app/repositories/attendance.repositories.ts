import mongoose from "mongoose";
import { AttendanceModel } from "../models/attendance.model";

class AttendanceRepositories {
  // 1️⃣ Mark attendance (teacher)
  async markAttendance(data: {
    batchId: string;
    date: Date;
    presentStudents: string[];
    absentStudents: string[];
  }) {
    try {
      // check if attendance already exists for that date and batch
      const existing = await AttendanceModel.findOne({
        batchId: data.batchId,
        date: data.date
      });

      if (existing) {
        return {
          success: false,
          statusCode: 400,
          message: "Attendance already marked for this date and batch"
        };
      }

      const attendance = await AttendanceModel.create(data);
      return {
        success: true,
        statusCode: 201,
        message: "Attendance marked successfully",
        attendance
      };
    } catch (error: any) {
      return { success: false, statusCode: 500, message: error.message };
    }
  }

  // 2️⃣ View attendance by student (for specific course or batch)
  async getAttendanceByStudent(studentId: string, batchId?: string) {
    try {
      const filter: any = {
        $or: [
          { presentStudents: new mongoose.Types.ObjectId(studentId) },
          { absentStudents: new mongoose.Types.ObjectId(studentId) }
        ]
      };
      if (batchId) filter.batchId = new mongoose.Types.ObjectId(batchId);

      const records = await AttendanceModel.aggregate([
        { $match: filter },
        {
          $addFields: {
            status: {
              $cond: [
                {
                  $in: [
                    new mongoose.Types.ObjectId(studentId),
                    "$presentStudents"
                  ]
                },
                "Present",
                "Absent"
              ]
            }
          }
        },
        {
          $project: {
            batchId: 1,
            date: 1,
            status: 1
          }
        }
      ]);

      return {
        success: true,
        statusCode: 200,
        message: "Attendance fetched successfully for student",
        records
      };
    } catch (error: any) {
      return { success: false, statusCode: 500, message: error.message };
    }
  }

  // 3️⃣ View attendance by batch (for teacher)
  async getAttendanceByBatch(batchId: string) {
    try {
      const records = await AttendanceModel.aggregate([
        { $match: { batchId: new mongoose.Types.ObjectId(batchId) } },
        {
          $lookup: {
            from: "users",
            localField: "presentStudents",
            foreignField: "_id",
            as: "presentStudentsDetails"
          }
        },
        {
          $lookup: {
            from: "users",
            localField: "absentStudents",
            foreignField: "_id",
            as: "absentStudentsDetails"
          }
        },
        {
          $project: {
            date: 1,
            "presentStudentsDetails._id": 1,
            "presentStudentsDetails.name": 1,
            "presentStudentsDetails.email": 1,
            "absentStudentsDetails._id": 1,
            "absentStudentsDetails.name": 1,
            "absentStudentsDetails.email": 1
          }
        }
      ]);

      return {
        success: true,
        statusCode: 200,
        message: "Attendance fetched successfully for batch",
        records
      };
    } catch (error: any) {
      return { success: false, statusCode: 500, message: error.message };
    }
  }
}


const attendanceRepositories = new AttendanceRepositories();

export { attendanceRepositories };