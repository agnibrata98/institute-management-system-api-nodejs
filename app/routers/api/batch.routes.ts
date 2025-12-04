import express from 'express';
import { verifyUserRoleToken } from '../../middleware/VerifyUserRoleToken';
import { courseController } from '../../controllers/api/course.controller';
import { batchController } from '../../controllers/api/batch.controller';


const batchRouter=express.Router()

// get method [get] for getting all batches list
batchRouter.get('/get-all-batches', verifyUserRoleToken(["admin"]) ,batchController.getAllBatches);

// create method [post] for new batch
batchRouter.post('/create-batch', verifyUserRoleToken(["admin", "teacher"]), batchController.createBatch);

// put method for updating existing batch
batchRouter.put("/:batchId", verifyUserRoleToken(["admin", "teacher"]), batchController.updateBatch);

// for deleting existing batch
batchRouter.delete("/:batchId", verifyUserRoleToken(["admin"]), batchController.deleteBatch);

// Assign Students (Admin only)
batchRouter.post("/assign/:batchId", verifyUserRoleToken(["admin"]), batchController.assignStudents);

// GET: Batch Performance Report (for Admin/Teacher)
batchRouter.get("/batch-performance/:batchId", verifyUserRoleToken(["admin", "teacher"]), batchController.getBatchPerformanceReport);

export {batchRouter};