import { UserInterface } from "../interface/user.interface";
import { UserModel } from "../models/user.model";
import bcrypt from "bcryptjs";

class AdminRepositories {
  //   for getting all stduents list
  async getAllStudents(): Promise<UserInterface[]> {
    try {
      const users = await UserModel.find({ role: "student" }).select(
        "-password"
      ); // Exclude password
      return users;
    } catch (error) {
      throw new Error(`Error fetching all users: ${error}`);
    }
  }

  //   for creating teacher account
  async createTeacher(teacherData: UserInterface) {
    const { name, email, phone, address, password } = teacherData;
    // Check existing user
    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return {
        success: false,
        statusCode: 409,
        message: "User already exists"
      };
    }
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    // Save new user
    const newUser = new UserModel({
      name,
      email,
      phone,
      address,
      password: hashedPassword,
      isVerified: true,
      role: "teacher"
    });

    await newUser.save();
    return {
      success: true,
      statusCode: 201,
      message: "Teacher created successfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      }
    };
  }

  // for getting all teachers
  async getAllTeachers(): Promise<UserInterface[]> {
    try {
      const teachers = await UserModel.find({ role: "teacher" }).select(
        "-password"
      ); // Exclude password
      return teachers;
    } catch (error) {
      throw new Error(`Error fetching all users: ${error}`);
    }
  }
}

const adminRepositories = new AdminRepositories();

export { adminRepositories };
