import express from "express";
import { examController } from "../../controllers/api/exam.controller";
import { verifyUserRoleToken } from "../../middleware/VerifyUserRoleToken";

const examRouter = express.Router();

// Create Exam - Admin / Teacher
examRouter.post(
  "/create",
  verifyUserRoleToken(["admin", "teacher"]),
  examController.createExam
);

// Assign Marks - Teacher
examRouter.put(
  "/assign-marks/:examId",
  verifyUserRoleToken(["teacher"]),
  examController.assignMarks
);

// Get Exam Results - Student / Teacher
examRouter.get(
  "/results",
  verifyUserRoleToken(["student", "teacher"]),
  examController.getExamResults
);

// Update Exam - Teacher
examRouter.put(
  "/update/:examId",
  verifyUserRoleToken(["teacher"]),
  examController.updateExam
);

// Fetch student performance report (accessible by student or admin)
examRouter.get("/performance/:studentId", verifyUserRoleToken(["admin"]), examController.getStudentPerformance);

// Admin or teacher can send student report via email
examRouter.post("/send-student-report/:studentId", verifyUserRoleToken(["admin", "teacher"]), examController.sendStudentReport);

export { examRouter };
