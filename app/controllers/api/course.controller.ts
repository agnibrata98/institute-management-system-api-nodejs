import { Request, Response } from "express";
import { StatusCode } from "../../helper/StatusCode";
import { userRepositories } from "../../repositories/user.repositories";
import { courseRepositories } from "../../repositories/course.repositories";
import _ from "lodash";

class CourseController {
  //   for creating new course
  async createNewCourse(req: Request, res: Response): Promise<any> {
    try {
      const courseData = req.body;
      const result = await courseRepositories.createCourse(courseData);

      if (_.isObject(result)) {
        return res.status(StatusCode.CREATED).json(result);
      } else {
        return res.status(StatusCode.BAD_REQUEST).json({
          message: "Failed to create new course",
          success: false
        });
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
      return res.status(StatusCode.SERVER_ERROR).json({
        success: false,
        message: "Internal server error while fetching profile"
      });
    }
  }

  // Update course
  async updateCourse(req: Request, res: Response) {
    try {
      const { courseId } = req.params;
      const courseData = req.body;
      const result = await courseRepositories.updateCourse(
        courseId,
        courseData
      );

      return res.status(StatusCode.OK).json(result);
    } catch (error) {
      console.error(error);
      return res
        .status(StatusCode.SERVER_ERROR)
        .json({ success: false, message: "Internal server error" });
    }
  }

  // Delete course
  async deleteCourse(req: Request, res: Response) {
    try {
      const { courseId } = req.params;
      const result = await courseRepositories.deleteCourse(courseId);

      return res.status(StatusCode.OK).json(result);
    } catch (error) {
      console.error(error);
      return res
        .status(StatusCode.SERVER_ERROR)
        .json({ success: false, message: "Internal server error" });
    }
  }

  // Optional: list all courses
  async getAllCourses(req: Request, res: Response) {
    try {
      const result = await courseRepositories.getAllCourses();

      if (_.isEmpty(result)) {
        return res.status(StatusCode.NOT_FOUND).json({
          message: "No courses found",
          success: false
        });
      } else {
        return res.status(StatusCode.OK).json(result);
      }
    } catch (error) {
      console.error(error);
      return res
        .status(StatusCode.SERVER_ERROR)
        .json({ success: false, message: "Internal server error" });
    }
  }

  // Fetch all courses with total + batch-wise enrollments
  async getCoursesWithBatchWiseEnrollment(req: Request, res: Response) {
    try {
      const result = await courseRepositories.getCoursesWithBatchWiseEnrollment();
      return res.status(result.statusCode).json(result);
    } catch (error: any) {
      return res.status(StatusCode.SERVER_ERROR).json({
        success: false,
        message: "Server error",
        error: error.message
      });
    }
  }
}

export const courseController = new CourseController();
