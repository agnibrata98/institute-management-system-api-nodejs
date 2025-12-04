import express from "express";
import { verifyUserRoleToken } from "../../middleware/VerifyUserRoleToken";
import { attendanceController } from "../../controllers/api/attendance.controller";

const attendanceRouter = express.Router();

// 🧩 Routes
attendanceRouter.post(
  "/mark",
  verifyUserRoleToken(["teacher", "admin"]),
  attendanceController.markAttendance
);

attendanceRouter.get(
  "/student/:studentId",
  verifyUserRoleToken(["student", "teacher", "admin"]),
  attendanceController.getAttendanceByStudent
);

attendanceRouter.get(
  "/batch/:batchId",
  verifyUserRoleToken(["teacher", "admin"]),
  attendanceController.getAttendanceByBatch
);

export { attendanceRouter };
