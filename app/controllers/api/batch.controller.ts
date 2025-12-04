import { Request, Response } from "express";
import { StatusCode } from "../../helper/StatusCode";
import { BatchSchemaValidate } from "../../models/batch.model";
import { batchRepositories } from "../../repositories/batch.repositories";

class BatchController {
  // Create Batch
  async createBatch(req: Request, res: Response) {
    try {
      const { error } = BatchSchemaValidate.validate(req.body);
      if (error) {
        return res
          .status(StatusCode.BAD_REQUEST)
          .json({ success: false, message: error.message });
      }

      const result = await batchRepositories.createBatch(req.body);
      return res.status(result.statusCode).json(result);
    } catch (err: any) {
      return res
        .status(StatusCode.SERVER_ERROR)
        .json({ success: false, message: err.message });
    }
  }

  // Update Batch
  async updateBatch(req: Request, res: Response) {
    try {
      const { batchId } = req.params;
      const result = await batchRepositories.updateBatch(batchId, req.body);
      return res.status(result.statusCode).json(result);
    } catch (err: any) {
      return res
        .status(StatusCode.SERVER_ERROR)
        .json({ success: false, message: err.message });
    }
  }

  // Delete Batch
  async deleteBatch(req: Request, res: Response) {
    try {
      const { batchId } = req.params;
      const result = await batchRepositories.deleteBatch(batchId);
      return res.status(result.statusCode).json(result);
    } catch (err: any) {
      return res
        .status(StatusCode.SERVER_ERROR)
        .json({ success: false, message: err.message });
    }
  }

  // Assign Students to Batch under Course
  async assignStudents(req: Request, res: Response) {
    try {
      const { batchId } = req.params;
      const { studentIds } = req.body;

      if (!studentIds || !Array.isArray(studentIds)) {
        return res
          .status(StatusCode.BAD_REQUEST)
          .json({ success: false, message: "studentIds must be an array" });
      }

      const result = await batchRepositories.assignStudentsToBatch(
        batchId,
        studentIds
      );
      return res.status(result.statusCode).json(result);
    } catch (err: any) {
      return res.status(StatusCode.SERVER_ERROR).json({
        success: false,
        message: err.message
      });
    }
  }

  // Get All Batches for a Course (with total students + teacher)
  async getAllBatches(req: Request, res: Response) {
    try {
      const { courseId } = req.query;

      if (!courseId) {
        return res
          .status(StatusCode.BAD_REQUEST)
          .json({ success: false, message: "courseId is required" });
      }

      const result = await batchRepositories.getAllBatches(courseId as string);
      return res.status(result.statusCode).json(result);
    } catch (err: any) {
      return res.status(StatusCode.SERVER_ERROR).json({
        success: false,
        message: err.message,
      });
    }
  }

  // Fetch Batch Performance Report (Admin/Teacher)
  async getBatchPerformanceReport(req: Request, res: Response): Promise<any> {
    try {
      const { batchId } = req.params;
      if (!batchId) {
        return res.status(400).json({ message: "Batch ID is required" });
      }

      const report = await batchRepositories.getBatchPerformance(batchId);

      return res.status(200).json({
        success: true,
        message: "Batch performance report fetched successfully",
        data: report
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        message: error.message || "Error fetching batch performance report"
      });
    }
  }
}

export const batchController = new BatchController();
