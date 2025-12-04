import { Request, Response } from "express";
import { StatusCode } from "../../helper/StatusCode";
import { adminRepositories } from "../../repositories/admin.repositories";
import _ from "lodash";
import { sendMail } from "../../helper/SendMail";

class AdminController {
  async getAllStudentsList(req: Request, res: Response) {
    try {
      const studentsList = await adminRepositories.getAllStudents();
      if (_.isEmpty(studentsList)) {
        return res.status(StatusCode.NOT_FOUND).json({
          success: false,
          message: "No students found"
        });
      } else {
        return res.status(StatusCode.OK).json({
          success: true,
          message: "Students list fetched successfully",
          data: studentsList
        });
      }
    } catch (error) {
      console.log(error);
      return res.status(StatusCode.SERVER_ERROR).json({
        success: false,
        message: "Internal server error while fetching students list"
      });
    }
  }

  async createTeacherAccount(req: Request, res: Response) {
    try {
      const teacherData = req.body;
      const result = await adminRepositories.createTeacher(teacherData);

      // 2️⃣ If creation fails, return error response
      if (!result.success) {
        return res.status(result.statusCode).json({
          success: false,
          message: result.message
        });
      }

      // 3️⃣ If creation succeeds, send credentials email
      const loginLink = `${process.env.FRONTEND_HOST}/login`;
      const htmlContent = `
        <h2>Welcome, ${teacherData.name}!</h2>
        <p>Your teacher account has been created successfully.</p>
        <p><strong>Email:</strong> ${teacherData.email}</p>
        <p><strong>Password:</strong> ${teacherData.password}</p>
        <p>You can login using this <a href="${loginLink}">link</a>.</p>
        <p>Please change your password after first login.</p>
      `;

      await sendMail(
        teacherData.email,
        "Your Teacher Account Credentials",
        htmlContent
      );

      // 4️⃣ Return success response
      return res.status(result.statusCode).json({
        success: true,
        message: result.message,
        user: result.user
      });
    } catch (error) {
      console.log(error);
      return res.status(StatusCode.SERVER_ERROR).json({
        success: false,
        message: "Internal server error while creating teacher account"
      });
    }
  }

  async getAllTeacherList(req: Request, res: Response) {
    try {
      const teacherList = await adminRepositories.getAllTeachers();
      if (_.isEmpty(teacherList)) {
        return res.status(StatusCode.NOT_FOUND).json({
          success: false,
          message: "No teachers found"
        });
      } else {
        return res.status(StatusCode.OK).json({
          success: true,
          message: "teachers list fetched successfully",
          data: teacherList
        });
      }
    } catch (error) {
      console.log(error);
      return res.status(StatusCode.SERVER_ERROR).json({
        success: false,
        message: "Internal server error while fetching teachers list"
      });
    }
  }
}

export const adminController = new AdminController();
