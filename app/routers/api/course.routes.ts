import express from 'express';
import { verifyUserRoleToken } from '../../middleware/VerifyUserRoleToken';
import { adminController } from '../../controllers/api/admin.controller';
import { courseController } from '../../controllers/api/course.controller';


const courseRouter=express.Router()

// get method [get] for getting all courses list
courseRouter.get('/get-all-courses', verifyUserRoleToken(["admin"]) ,courseController.getAllCourses);

// create method [post] for new course
courseRouter.post('/create-course', verifyUserRoleToken(["admin"]), courseController.createNewCourse);

// put method for updating existing course
courseRouter.put("/:courseId", verifyUserRoleToken(["admin"]), courseController.updateCourse);

// for deleting existing course
courseRouter.delete("/:courseId", verifyUserRoleToken(["admin"]), courseController.deleteCourse);

// Fetch all courses with batch-wise enrollments (Admin only)
courseRouter.get("/courses-with-batch-enrollments", verifyUserRoleToken(["admin"]), courseController.getCoursesWithBatchWiseEnrollment);

export {courseRouter};