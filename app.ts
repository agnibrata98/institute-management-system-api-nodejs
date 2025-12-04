import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import { db } from './app/config/db';


const app = express();
const port = process.env.PORT || 8000;


app.use(express.json());

import { authRouter } from './app/routers/api/auth.routes';
app.use('/api/auth', authRouter);

import { userRouter } from './app/routers/api/user.routes';
app.use('/api/user', userRouter);

import { adminRouter } from './app/routers/api/admin.routes';
app.use('/api/admin', adminRouter);

import { courseRouter } from './app/routers/api/course.routes';
app.use('/api/course', courseRouter);

import { batchRouter } from './app/routers/api/batch.routes';
app.use('/api/batch', batchRouter);

import { examRouter } from './app/routers/api/exam.routes';
app.use('/api/exam', examRouter);

import { attendanceRouter } from './app/routers/api/attendance.routes';
app.use('/api/attendance', attendanceRouter);

db.then(() => {
    app.listen(port, () => console.log(`Server is listening on port http://localhost:${port}`))
});