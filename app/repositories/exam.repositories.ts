import { ExamModel } from "../models/exam.model";
import { ExamInterface } from "../interface/exam.interface";
import mongoose from "mongoose";
import { AttendanceModel } from "../models/attendance.model";
import { EnrollmentModel } from "../models/enrollment.model";
import { sendStudentReportMail } from "../helper/SendStudentReportMail";

class ExamRepository {
  // Create Exam (Admin/Teacher)
  async createExam(data: ExamInterface) {
    try {
      const newExam = await ExamModel.create(data);
      return {
        success: true,
        statusCode: 201,
        message: "Exam created successfully",
        exam: newExam
      };
    } catch (error: any) {
      return { success: false, statusCode: 500, message: error.message };
    }
  }

  // Assign Marks to Students (Teacher)
  async assignMarks(
    examId: string,
    obtainedMarks: { studentId: string; marks: number }[]
  ) {
    try {
      const exam = await ExamModel.findById(examId);
      if (!exam) {
        return { success: false, statusCode: 404, message: "Exam not found" };
      }

      exam.obtainedMarks = obtainedMarks;
      await exam.save();

      return {
        success: true,
        statusCode: 201,
        message: "Marks assigned successfully",
        exam
      };
    } catch (error: any) {
      return { success: false, statusCode: 500, message: error.message };
    }
  }

  // 3️⃣ Fetch Exam Results (Student / Teacher)
  async getExamResults(query: { studentId?: string; batchId?: string }) {
    try {
      const matchStage: any = {};
      if (query.batchId)
        matchStage.batchId = new mongoose.Types.ObjectId(query.batchId);

      const exams = await ExamModel.aggregate([
        { $match: matchStage },
        // Lookup user details for each student in obtainedMarks
        {
          $lookup: {
            from: "users",
            localField: "obtainedMarks.studentId", // 👈 use correct field name
            foreignField: "_id",
            as: "studentDetails"
          }
        },
        {
          $addFields: {
            obtainedMarks: {
              $map: {
                input: "$obtainedMarks",
                as: "mark",
                in: {
                  studentId: "$$mark.studentId",
                  marks: "$$mark.marks",
                  student: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: "$studentDetails",
                          as: "stu",
                          cond: { $eq: ["$$stu._id", "$$mark.studentId"] }
                        }
                      },
                      0
                    ]
                  }
                }
              }
            }
          }
        },
        {
          $project: {
            name: 1,
            date: 1,
            duration: 1,
            totalMarks: 1,
            obtainedMarks: {
              studentId: 1,
              marks: 1,
              "student._id": 1,
              "student.name": 1,
              "student.email": 1
            }
          }
        }
      ]);

      if (query.studentId) {
        // filter for particular student
        const studentId = query.studentId.toString();
        exams.forEach(exam => {
          exam.obtainedMarks = exam.obtainedMarks.filter(
            (m: any) => m.student.toString() === studentId
          );
          exam.students = exam.students.filter(
            (s: any) => s._id.toString() === studentId
          );
        });
      }

      return {
        success: true,
        statusCode: 200,
        message: "Exam results fetched successfully",
        exams
      };
    } catch (error: any) {
      return { success: false, statusCode: 500, message: error.message };
    }
  }

  // Update Exam Details (Teacher)
  async updateExam(examId: string, updateData: Partial<ExamInterface>) {
    try {
      const updatedExam = await ExamModel.findByIdAndUpdate(
        examId,
        updateData,
        {
          new: true
        }
      );

      if (!updatedExam) {
        return { success: false, statusCode: 404, message: "Exam not found" };
      }

      return {
        success: true,
        statusCode: 200,
        message: "Exam updated successfully",
        exam: updatedExam
      };
    } catch (error: any) {
      return { success: false, statusCode: 500, message: error.message };
    }
  }


  /**
   * ✅ Fetch a student's overall performance:
   * - Attendance percentage
   * - Average marks in all exams
   */
  async getStudentPerformance(studentId: string) {
    try {
      const studentObjectId = new mongoose.Types.ObjectId(studentId);

      //  Fetch all attendance records for this student (present or absent)
      const totalAttendances = await AttendanceModel.countDocuments({
        $or: [
          { presentStudents: studentObjectId },
          { absentStudents: studentObjectId },
        ],
      });

      // Count number of days student was present
      const presentCount = await AttendanceModel.countDocuments({
        presentStudents: studentObjectId,
      });

      const attendancePercentage =
        totalAttendances > 0
          ? ((presentCount / totalAttendances) * 100).toFixed(2)
          : "0.00";

      // Fetch all exams where student has marks
      const exams = await ExamModel.aggregate([
        {
          $match: { "obtainedMarks.studentId": studentObjectId },
        },
        {
          $project: {
            name: 1,
            totalMarks: 1,
            obtainedMarks: {
              $filter: {
                input: "$obtainedMarks",
                as: "mark",
                cond: { $eq: ["$$mark.studentId", studentObjectId] },
              },
            },
          },
        },
      ]);

      // Calculate average marks
      let totalMarksObtained = 0;
      let examCount = 0;
      exams.forEach((exam) => {
        if (exam.obtainedMarks.length > 0) {
          totalMarksObtained += exam.obtainedMarks[0].marks;
          examCount++;
        }
      });

      const averageMarks =
        examCount > 0 ? (totalMarksObtained / examCount).toFixed(2) : "0.00";

      return {
        success: true,
        statusCode: 200,
        message: "Student performance fetched successfully",
        data: {
          studentId,
          attendancePercentage: `${attendancePercentage}%`,
          averageMarks: Number(averageMarks),
          totalExams: examCount,
          totalAttendanceDays: totalAttendances,
          presentDays: presentCount,
        },
      };
    } catch (error: any) {
      return {
        success: false,
        statusCode: 500,
        message: error.message,
      };
    }
  }


  async sendStudentReport(studentId: string): Promise<any> {
    try {
      const studentObjectId = new mongoose.Types.ObjectId(studentId);

      // Fetch student with batch & course details using aggregation
      const enrollmentData = await EnrollmentModel.aggregate([
        { $match: { studentId: studentObjectId } },
        {
          $lookup: {
            from: "batches",
            localField: "batchId",
            foreignField: "_id",
            as: "batchDetails",
          },
        },
        { $unwind: "$batchDetails" },
        {
          $lookup: {
            from: "users",
            localField: "studentId",
            foreignField: "_id",
            as: "studentDetails",
          },
        },
        { $unwind: "$studentDetails" },
        {
          $lookup: {
            from: "courses",
            localField: "batchDetails.courseId",
            foreignField: "_id",
            as: "courseDetails",
          },
        },
        { $unwind: "$courseDetails" },
        {
          $project: {
            _id: 0,
            batchId: "$batchId",
            studentId: "$studentId",
            batchName: "$batchDetails.name",
            courseName: "$courseDetails.name",
            studentName: "$studentDetails.name",
            studentEmail: "$studentDetails.email",
          },
        },
      ]);

      if (!enrollmentData.length) {
        throw new Error("Student not enrolled in any batch");
      }

      const enrollment = enrollmentData[0];
      const { batchId, studentEmail, studentName, batchName } = enrollment;

      // ✅ 2️⃣ Attendance Calculation
      const attendances = await AttendanceModel.aggregate([
        { $match: { batchId: batchId } },
        {
          $project: {
            presentStudents: 1,
            isPresent: {
              $in: [studentObjectId, "$presentStudents"],
            },
          },
        },
      ]);

      const totalSessions = attendances.length;
      const presentCount = attendances.filter((a) => a.isPresent).length;
      const attendancePercentage =
        totalSessions > 0 ? (presentCount / totalSessions) * 100 : 0;

      // Exam Performance
      const exams = await ExamModel.aggregate([
        { $match: { batchId: batchId } },
        {
          $project: {
            totalMarks: 1,
            obtainedMarks: {
              $filter: {
                input: "$obtainedMarks",
                as: "record",
                cond: { $eq: ["$$record.studentId", studentObjectId] },
              },
            },
          },
        },
      ]);

      let totalMarks = 0;
      let obtainedMarks = 0;

      exams.forEach((exam) => {
        if (exam.obtainedMarks.length > 0) {
          totalMarks += exam.totalMarks;
          obtainedMarks += exam.obtainedMarks[0].marks || 0;
        }
      });

      const examPercentage =
        totalMarks > 0 ? (obtainedMarks / totalMarks) * 100 : 0;

      // HTML Email content
      const htmlContent = `
        <div style="font-family: Arial, sans-serif; color: #333;">
          <h2>📘 Student Performance Report</h2>
          <p>Hello <b>${studentName}</b>,</p>
          <p>Here is your performance summary for batch <b>${batchName}</b>:</p>

          <table border="1" cellspacing="0" cellpadding="8" style="border-collapse: collapse; width: 100%; margin-top: 10px;">
            <tr style="background-color: #f0f0f0;">
              <th>Batch</th>
              <th>Total Sessions</th>
              <th>Attendance %</th>
              <th>Exam %</th>
            </tr>
            <tr>
              <td>${batchName}</td>
              <td>${totalSessions}</td>
              <td>${attendancePercentage.toFixed(2)}%</td>
              <td>${examPercentage.toFixed(2)}%</td>
            </tr>
          </table>

          <p style="margin-top: 20px;">Keep up the good work! 💪</p>
          <p>Best Regards,<br><b>Admin Team</b></p>
        </div>
      `;

      // Send Email
      await sendStudentReportMail(
        studentEmail,
        "Your Student Performance Report",
        htmlContent
      );

      return {
        success: true,
        message: `Performance report emailed to ${studentEmail}`,
      };
    } catch (error: any) {
      throw new Error(`Error sending report: ${error.message}`);
    }
  }
}

export const examRepository = new ExamRepository();
