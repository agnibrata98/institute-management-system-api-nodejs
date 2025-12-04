import express from 'express';
import { verifyUserRoleToken } from '../../middleware/VerifyUserRoleToken';
import { adminController } from '../../controllers/api/admin.controller';


const adminRouter=express.Router()

// get method [get] for getting all students list
adminRouter.get('/get-all-students', verifyUserRoleToken(["admin"]) ,adminController.getAllStudentsList);

// create method [post] for new teacher account
adminRouter.post('/create-teacher', verifyUserRoleToken(["admin"]), adminController.createTeacherAccount);

// get method [get] for getting all teacher list
adminRouter.get('/get-all-teachers', verifyUserRoleToken(["admin"]) ,adminController.getAllTeacherList);

export {adminRouter};