import { NextFunction, Request, Response } from "express";
import pool from "../config/db";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import { AppError } from "../error";
import { Role, Status } from "../types/auth";
import { sendAppointmentNotification } from "../services/notification";

export const requestMyAppointment = async(req: Request, res: Response, next: NextFunction) => {
    try {
        const patientId = req.user!.userId;
        const { doctorId, date, reason } = req.body;

        //Verify that the doctor exists
        const [doctor] = await pool.execute<RowDataPacket[]>("SELECT doctorId FROM doctors WHERE doctorId = ?", [doctorId]);

        if(doctor.length === 0){
            throw new AppError("Doctor not found", 404);
        }

        //Create appointment
        const [result] = await pool.execute<ResultSetHeader>(`INSERT INTO appointments (patientId, doctorId, appointmentDate, reason, status) VALUES (?, ?, ?, ?, 'REQUESTED')`, [patientId, doctorId, date, reason]);

        let appointmentId =  result.insertId

        sendAppointmentNotification(appointmentId, Status.Requested)

        return res.status(201).json({ message: "Appointment requested successfully", appointmentId });
    }
    catch(err){
        next(err);
    }
}

export const getMyAppointment = async(req: Request, res: Response, next: NextFunction) => {
    try {
        const { userId, role } = req.user!
        let appointments;
        if(role === Role.Patient){
            [appointments] = await pool.execute<RowDataPacket[]>(
                `SELECT a.*, u.name AS doctorName, d.specialization
                FROM appointments a
                JOIN doctors d ON a.doctorId = d.doctorId
                JOIN users u ON d.doctorId = u.userId
                WHERE a.patientId = ?
                ORDER BY a.appointmentDate DESC`,
            [userId])
        }
        else {
            [appointments] = await pool.execute<RowDataPacket[]>(
                `SELECT a.*, u.name AS patientName
                FROM appointments a
                JOIN patients p ON a.patientId = p.patientId
                JOIN users u ON p.patientId = u.userId
                WHERE a.doctorId = ?
                ORDER BY a.appointmentDate DESC`,
            [userId]);
        }
        return res.status(200).json({ appointments });
    }
    catch(err){
        next(err);
    }
}

export const updateStatusByAppointmentId = async(req: Request, res: Response, next: NextFunction) => {
    try {
        const doctorId = req.user!.userId;
        const { appointmentId } = req.params;
        const { status } = req.body;
        if (status !== Status.Accepted && status !== Status.Rejected){
            throw new AppError("Doctor can only accept or reject a requested appointment", 400);
        }

        //Update
        const [result] = await pool.execute<ResultSetHeader>(
            `UPDATE appointments
            SET status = ?
            WHERE appointmentId = ?
            AND doctorId = ?
            AND status = 'REQUESTED'`,
        [status, appointmentId, doctorId]);
        if(result.affectedRows === 0){
            throw new AppError("Appointment not found, not assigned to you, or already processed", 409);
        }

        sendAppointmentNotification(Number(appointmentId), status);

        return res.status(200).json({ message: `Appointment ${status.toLowerCase()} successfully`});
    }
    catch(err){
        next(err);
    }
}

export const createNotesByAppointmentId = async(req: Request, res: Response, next: NextFunction) => {
    let connection;
    try {
        const doctorId = req.user!.userId;
        const { appointmentId } = req.params;
        const { content } = req.body;
        connection = await pool.getConnection();
        await connection.beginTransaction();

        //Lock appointment while checking its status
        const [appointments] = await connection.execute<RowDataPacket[]>(
            `SELECT appointmentId, patientId, status
            FROM appointments
            WHERE appointmentId = ? AND doctorId = ?
            FOR UPDATE`,
        [appointmentId, doctorId]);

        if(appointments.length === 0){
            throw new AppError("Appointment not found or unauthorized", 404);
        }

        const appointment = appointments[0];
        if(appointment.status !== Status.Accepted){
            throw new AppError("Notes can only be added to accepted appointments", 409);
        }

        //Insert doctor note
        await connection.execute<ResultSetHeader>(`INSERT INTO notes (appointmentId, doctorId, content) VALUES (?, ?, ?)`,
        [appointmentId, doctorId, content]);

        //Complete appointment only after note insertion
        await connection.execute<ResultSetHeader>(
            `UPDATE appointments
            SET status = 'COMPLETED'
            WHERE appointmentId = ? AND doctorId = ?`,
        [appointmentId, doctorId]);

        await connection.commit();

        return res.status(201).json({ message: "Doctor note added and appointment completed successfully"});
    }
    catch(err){
        if(connection) await connection.rollback();
        next(err);
    }
    finally{
        connection?.release();
    }
}

export const getNotesByAppointmentId = async(req: Request, res: Response, next: NextFunction) => {
    try {
        const { userId, role } = req.user!
        const { appointmentId } = req.params;
        let notes;
        if(role === Role.Patient){
            [notes] = await pool.execute<RowDataPacket[]>(`
                SELECT n.noteId, n.appointmentId, n.content, n.createdAt, u.name AS doctorName
                FROM notes n
                JOIN appointments a ON n.appointmentId = a.appointmentId
                JOIN users u ON n.doctorId = u.userId
                WHERE n.appointmentId = ? AND a.patientId = ?`
            , [appointmentId, userId])
        }
        else {
            [notes] = await pool.execute<RowDataPacket[]>(`
                SELECT n.noteId, n.appointmentId, n.content, n.createdAt, u.name AS doctorName
                FROM notes n
                JOIN appointments a ON n.appointmentId = a.appointmentId
                JOIN users u ON n.doctorId = u.userId
                WHERE n.appointmentId = ? AND a.doctorId = ?`
            , [appointmentId, userId])
        }
        if(notes.length === 0){
            throw new AppError("Notes not found or you are not authorized to access them", 404);
        }
        return res.status(200).json({ notes });
    }
    catch(err){
        next(err);
    }
}