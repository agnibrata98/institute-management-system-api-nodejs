import { Request, Response } from "express";
import { examRepository } from "../../repositories/exam.repositories";
import { StatusCode } from "../../helper/StatusCode";

class ExamController {
  // Create Exam
  async createExam(req: Request, res: Response) {
    try {
      const result = await examRepository.createExam(req.body);
      return res.status(result.statusCode).json(result);
    } catch (err: any) {
      return res
        .status(StatusCode.SERVER_ERROR)
        .json({ success: false, message: err.message });
    }
  }

  // Assign Marks
  async assignMarks(req: Request, res: Response) {
    try {
      const { examId } = req.params;
      const { obtainedMarks } = req.body;

      const result = await examRepository.assignMarks(examId, obtainedMarks);
      return res.status(result.statusCode).json(result);
    } catch (err: any) {
      return res
        .status(StatusCode.SERVER_ERROR)
        .json({ success: false, message: err.message });
    }
  }

  // Get Exam Results
  async getExamResults(req: Request, res: Response) {
    try {
      const { studentId, batchId } = req.query;
      const result = await examRepository.getExamResults({
        studentId: studentId as string,
        batchId: batchId as string
      });
      return res.status(result.statusCode).json(result);
    } catch (err: any) {
      return res
        .status(StatusCode.SERVER_ERROR)
        .json({ success: false, message: err.message });
    }
  }

  // Update Exam Details
  async updateExam(req: Request, res: Response) {
    try {
      const { examId } = req.params;
      const result = await examRepository.updateExam(examId, req.body);
      return res.status(result.statusCode).json(result);
    } catch (err: any) {
      return res
        .status(StatusCode.SERVER_ERROR)
        .json({ success: false, message: err.message });
    }
  }

  // Get student performance report
  async getStudentPerformance(req: Request, res: Response) {
    try {
      const { studentId } = req.params;

      if (!studentId) {
        return res.status(400).json({
          success: false,
          message: "Student ID is required"
        });
      }

      const result = await examRepository.getStudentPerformance(studentId);
      return res.status(result.statusCode).json(result);
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        message: "Server error",
        error: error.message
      });
    }
  }

  async sendStudentReport(req: Request, res: Response): Promise<void> {
    try {
      const { studentId } = req.params;
      const result = await examRepository.sendStudentReport(studentId);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

export const examController = new ExamController();
