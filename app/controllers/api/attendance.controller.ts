import { Request, Response } from "express";
import { AttendanceSchemaValidate } from "../../models/attendance.model";
import { attendanceRepositories } from "../../repositories/attendance.repositories";
import { StatusCode } from "../../helper/StatusCode";

class AttendanceController {
    // 1️⃣ Mark attendance (Teacher)
  async markAttendance(req: Request, res: Response) {
    try {
      const { error } = AttendanceSchemaValidate.validate(req.body);
      if (error)
        return res.status(StatusCode.BAD_REQUEST).json({ success: false, message: error.message });

      const result = await attendanceRepositories.markAttendance(req.body);
      return res.status(result.statusCode).json(result);
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // 2️⃣ View attendance by student
  async getAttendanceByStudent(req: Request, res: Response) {
    try {
      const { studentId } = req.params;
      const { batchId } = req.query;

      const result = await attendanceRepositories.getAttendanceByStudent(
        studentId,
        batchId as string
      );
      return res.status(result.statusCode).json(result);
    } catch (error: any) {
      return res.status(StatusCode.SERVER_ERROR).json({ success: false, message: error.message });
    }
  }

  // 3️⃣ View attendance by batch
  async getAttendanceByBatch(req: Request, res: Response) {
    try {
      const { batchId } = req.params;
      const result = await attendanceRepositories.getAttendanceByBatch(batchId);
      return res.status(result.statusCode).json(result);
    } catch (error: any) {
      return res.status(StatusCode.SERVER_ERROR).json({ success: false, message: error.message });
    }
  }
}

export const attendanceController = new AttendanceController();