import { CourseInterface } from "../interface/course.interface";
import { CourseModel } from "../models/course.model";

class CourseRepositories {
  //   for getting user profile
  async createCourse(data: CourseInterface) {
    try {
      const newCourse = new CourseModel(data);
      await newCourse.save();

      return {
        success: true,
        message: "Course created successfully",
        course: newCourse
      };
    } catch (error) {
      console.error("Error creating course:", error);
      return {
        success: false,
        message: "Internal server error while creating course"
      };
    }
  }

  // Edit course by ID
  async updateCourse(courseId: string, data: Partial<CourseInterface>) {
    try {
      const updatedCourse = await CourseModel.findByIdAndUpdate(
        courseId,
        data,
        { new: true }
      );
      if (!updatedCourse) {
        return { success: false, statusCode: 404, message: "Course not found" };
      }
      return {
        success: true,
        message: "Course updated successfully",
        course: updatedCourse
      };
    } catch (error) {
      console.error("Error updating course:", error);
      return {
        success: false,
        message: "Internal server error while updating course"
      };
    }
  }

  // for deleting existing course
  async deleteCourse(courseId: string) {
    try {
      const deletedCourse = await CourseModel.findByIdAndDelete(courseId);
      if (!deletedCourse) {
        return { success: false, statusCode: 404, message: "Course not found" };
      }
      return {
        success: true,
        message: "Course deleted successfully"
      };
    } catch (error) {
      console.error("Error deleting course:", error);
      return {
        success: false,
        message: "Internal server error while deleting course"
      };
    }
  }

  // fetch all courses
  async getAllCourses() {
    try {
      const courses = await CourseModel.find();
      return { success: true, courses };
    } catch (error) {
      console.error("Error fetching courses:", error);
      return {
        success: false,
        statusCode: 500,
        message: "Internal server error while fetching courses"
      };
    }
  }


  // Fetch all courses with total and batch-wise enrollment count
  async getCoursesWithBatchWiseEnrollment() {
    try {
      const courses = await CourseModel.aggregate([
        {
          $lookup: {
            from: "enrollments",
            localField: "_id",
            foreignField: "courseId",
            as: "enrollments"
          }
        },
        {
          $lookup: {
            from: "batches",
            localField: "_id",
            foreignField: "courseId",
            as: "batches"
          }
        },
        {
          $addFields: {
            totalEnrollments: { $size: "$enrollments" }
          }
        },
        {
          $project: {
            name: 1,
            description: 1,
            duration: 1,
            fees: 1,
            totalEnrollments: 1,
            batches: {
              $map: {
                input: "$batches",
                as: "batch",
                in: {
                  _id: "$$batch._id",
                  name: "$$batch.name",
                  totalEnrollments: {
                    $size: {
                      $filter: {
                        input: "$enrollments",
                        as: "enrollment",
                        cond: { $eq: ["$$enrollment.batchId", "$$batch._id"] }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      ]);

      return {
        success: true,
        statusCode: 200,
        message:
          "Courses with batch-wise enrollment details fetched successfully",
        data: courses
      };
    } catch (error: any) {
      return {
        success: false,
        statusCode: 500,
        message: error.message
      };
    }
  }
}

const courseRepositories = new CourseRepositories();

export { courseRepositories };
