import mongoose from "mongoose";
import { BatchInterface } from "../interface/batch.interface";
import { BatchModel } from "../models/batch.model";
import { CourseModel } from "../models/course.model";
import { EnrollmentModel } from "../models/enrollment.model";
import { ExamModel } from "../models/exam.model";
import { UserModel } from "../models/user.model";
import { AttendanceModel } from "../models/attendance.model";

class BatchRepositories {
  // Create a new batch (Admin / Teacher)
  async createBatch(data: BatchInterface) {
    const { name, courseId, teacherId, startDate, endDate } = data;

    const course = await CourseModel.findById(courseId);
    if (!course) {
      return { success: false, statusCode: 404, message: "Course not found" };
    }

    const teacher = await UserModel.findById(teacherId);
    if (!teacher || teacher.role !== "teacher") {
      return { success: false, statusCode: 400, message: "Invalid teacher" };
    }

    const batch = new BatchModel({
      name,
      courseId,
      teacherId,
      startDate,
      endDate
    });
    await batch.save();

    return {
      success: true,
      statusCode: 201,
      message: "Batch created successfully",
      batch
    };
  }

  //  Update batch details
  async updateBatch(batchId: string, updateData: Partial<BatchInterface>) {
    const updatedBatch = await BatchModel.findByIdAndUpdate(
      batchId,
      updateData,
      { new: true }
    );
    if (!updatedBatch) {
      return { success: false, statusCode: 404, message: "Batch not found" };
    }

    return {
      success: true,
      statusCode: 200,
      message: "Batch updated successfully",
      batch: updatedBatch
    };
  }

  // Delete batch (Admin only)
  async deleteBatch(batchId: string) {
    const deleted = await BatchModel.findByIdAndDelete(batchId);
    if (!deleted) {
      return { success: false, statusCode: 404, message: "Batch not found" };
    }

    return {
      success: true,
      statusCode: 200,
      message: "Batch deleted successfully"
    };
  }

  // Assign students to batch under a course
  async assignStudentsToBatch(batchId: string, studentIds: string[]) {
    // Validate batch exists
    const batch = await BatchModel.findById(batchId);
    if (!batch) {
      return { success: false, statusCode: 404, message: "Batch not found" };
    }

    // Validate course exists
    const course = await CourseModel.findById(batch.courseId);
    if (!course) {
      return {
        success: false,
        statusCode: 404,
        message: "Course not found for this batch"
      };
    }

    // Validate students exist
    const validStudents = await UserModel.find({
      _id: { $in: studentIds },
      role: "student"
    });

    if (!validStudents.length) {
      return {
        success: false,
        statusCode: 400,
        message: "No valid students found"
      };
    }

    // Enroll students to course + batch
    const enrollments = [];
    for (const student of validStudents) {
      // Check if student already enrolled in this course + batch
      const exists = await EnrollmentModel.findOne({
        studentId: student._id,
        courseId: batch.courseId,
        batchId: batch._id
      });

      if (!exists) {
        enrollments.push({
          studentId: student._id,
          courseId: batch.courseId,
          batchId: batch._id,
          enrolledAt: new Date()
        });
      }
    }

    if (enrollments.length > 0) {
      await EnrollmentModel.insertMany(enrollments);
    }

    return {
      success: true,
      statusCode: 200,
      message: `${enrollments.length} student(s) successfully assigned to batch`,
      enrolledCount: enrollments.length,
      batchId,
      courseId: batch.courseId
    };
  }

  // Get all batches with course, teacher & students info
  async getAllBatches(courseId: string) {
    try {
      const batches = await BatchModel.aggregate([
        // Match batches for a specific course
        { $match: { courseId: new (require("mongoose").Types.ObjectId)(courseId) } },

        // Lookup course info
        {
          $lookup: {
            from: "courses",
            localField: "courseId",
            foreignField: "_id",
            as: "course",
          },
        },
        { $unwind: "$course" },

        // Lookup teacher info
        {
          $lookup: {
            from: "users",
            localField: "teacherId",
            foreignField: "_id",
            as: "teacher",
            pipeline: [
              { $project: { _id: 1, name: 1, email: 1 } }
            ]
          },
        },
        { $unwind: "$teacher" },

        // Lookup enrolled students (assuming enrollment stored in "enrollments" collection)
        {
          $lookup: {
            from: "enrollments",
            localField: "_id",
            foreignField: "batchId",
            as: "enrolledStudents",
          },
        },

        // Lookup each enrolled student's user info
        {
          $lookup: {
            from: "users",
            localField: "enrolledStudents.studentId",
            foreignField: "_id",
            as: "students",
            pipeline: [
              { $project: { _id: 1, name: 1, email: 1 } }
            ]
          },
        },

        // Project the response
        {
          $project: {
            _id: 1,
            name: 1,
            startDate: 1,
            endDate: 1,
            teacher: 1,
            totalStudents: { $size: "$students" },
            students: 1,
            course: { _id: "$course._id", name: "$course.name" }
          },
        },
      ]);

      if (!batches.length) {
        return {
          success: false,
          statusCode: 404,
          message: "No batches found for this course",
        };
      }

      return {
        success: true,
        statusCode: 200,
        message: "Batches fetched successfully",
        course: {
          _id: batches[0].course._id,
          name: batches[0].course.name,
        },
        batches: batches.map((b) => ({
          _id: b._id,
          name: b.name,
          startDate: b.startDate,
          endDate: b.endDate,
          teacher: b.teacher,
          totalStudents: b.totalStudents,
          students: b.students, // includes _id, name, email
        })),
      };
    } catch (err: any) {
      return {
        success: false,
        statusCode: 500,
        message: err.message,
      };
    }
  }

  async getBatchPerformance(batchId: string) {
    try {
      const objectId = new mongoose.Types.ObjectId(batchId);

      // 1. Fetch batch details + join course + teacher
      const [batchDetails] = await BatchModel.aggregate([
        { $match: { _id: objectId } },
        {
          $lookup: {
            from: "courses",
            localField: "courseId",
            foreignField: "_id",
            as: "course"
          }
        },
        { $unwind: "$course" },
        {
          $lookup: {
            from: "users",
            localField: "teacherId",
            foreignField: "_id",
            as: "teacher"
          }
        },
        { $unwind: "$teacher" },
        {
          $project: {
            _id: 1,
            name: 1,
            "course.name": 1,
            "teacher.name": 1
          }
        }
      ]);

      if (!batchDetails) throw new Error("Batch not found");

      //  2. Get enrolled students
      const enrollments = await EnrollmentModel.aggregate([
        { $match: { batchId: objectId } },
        {
          $lookup: {
            from: "users",
            localField: "studentId",
            foreignField: "_id",
            as: "student"
          }
        },
        { $unwind: "$student" },
        {
          $project: {
            _id: 0,
            studentId: "$student._id",
            studentName: "$student.name"
          }
        }
      ]);

      const studentIds = enrollments.map((e: any) => e.studentId);
      if (studentIds.length === 0) {
        return {
          batchId,
          batchName: batchDetails.name,
          course: batchDetails.course.name,
          teacher: batchDetails.teacher.name,
          totalStudents: 0,
          averageExamPerformance: 0,
          attendanceReport: []
        };
      }

      // 3. Attendance aggregation
      const attendanceRecords = await AttendanceModel.aggregate([
        { $match: { batchId: objectId } },
        {
          $project: {
            presentStudents: 1,
            date: 1
          }
        }
      ]);

      const totalSessions = attendanceRecords.length;
      const studentAttendance: Record<string, number> = {};

      studentIds.forEach((id: any) => {
        let presentCount = 0;
        attendanceRecords.forEach((a: any) => {
          if (a.presentStudents.some((s: mongoose.Types.ObjectId) => s.equals(id))) {
            presentCount++;
          }
        });
        const percentage = totalSessions > 0 ? (presentCount / totalSessions) * 100 : 0;
        studentAttendance[id.toString()] = Number(percentage.toFixed(2));
      });

      // 4. Exam aggregation
      const examData = await ExamModel.aggregate([
        { $match: { batchId: objectId } },
        {
          $project: {
            totalMarks: 1,
            obtainedMarks: 1
          }
        }
      ]);

      let totalMarks = 0;
      let totalObtained = 0;
      const studentExamStats: Record<string, { totalObtained: number; totalPossible: number }> = {};

      examData.forEach(exam => {
        exam.obtainedMarks.forEach((record: any) => {
          if (studentIds.some(id => id.equals(record.studentId))) {
            const sid = record.studentId.toString();
            if (!studentExamStats[sid]) {
              studentExamStats[sid] = { totalObtained: 0, totalPossible: 0 };
            }
            studentExamStats[sid].totalObtained += record.marks || 0;
            studentExamStats[sid].totalPossible += exam.totalMarks;
          }
        });
        totalMarks += exam.totalMarks * exam.obtainedMarks.length;
        totalObtained += exam.obtainedMarks.reduce((sum: number, s: any) => sum + (s.marks || 0), 0);
      });

      const batchAverage = totalMarks > 0 ? (totalObtained / totalMarks) * 100 : 0;

      // 5. Final student-level report
      const attendanceReport = enrollments.map(e => {
        const sid = e.studentId.toString();
        const examData = studentExamStats[sid];
        const examPercentage = examData
          ? (examData.totalObtained / examData.totalPossible) * 100
          : 0;

        return {
          studentId: sid,
          studentName: e.studentName,
          attendancePercentage: studentAttendance[sid] || 0,
          examPerformance: Number(examPercentage.toFixed(2))
        };
      });

      return {
        batchId: batchDetails._id,
        batchName: batchDetails.name,
        course: batchDetails.course.name,
        teacher: batchDetails.teacher.name,
        totalStudents: studentIds.length,
        averageExamPerformance: Number(batchAverage.toFixed(2)),
        attendanceReport
      };
    } catch (error: any) {
      throw new Error(`Error fetching batch performance: ${error.message}`);
    }
  }
}

const batchRepositories = new BatchRepositories();

export { batchRepositories };
