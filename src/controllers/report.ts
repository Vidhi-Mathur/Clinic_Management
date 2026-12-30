import { NextFunction, Request, Response } from "express";
import { AppError } from "../error";
import { unlink } from "fs/promises";
import pool from "../config/db";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import { Role } from "../types/auth";

export const getAllReports = async(req: Request, res: Response, next: NextFunction) => {
    try {
        const { userId, role } = req.user!
        let reports;
        if (role === Role.Patient) {
            [reports] = await pool.execute<RowDataPacket[]>(
                `SELECT reportId, title, originalName, mimeType, fileSize, createdAt
                 FROM reports
                 WHERE patientId = ?
                 ORDER BY createdAt DESC`,
            [userId]);
        }
        else {
            [reports] = await pool.execute<RowDataPacket[]>(
                `SELECT r.reportId, r.patientId, r.title, r.originalName,
                        r.mimeType, r.fileSize, r.createdAt
                FROM reports r
                WHERE EXISTS (
                    SELECT 1
                    FROM appointments a
                    WHERE a.patientId = r.patientId
                      AND a.doctorId = ?
                      AND a.status IN ('ACCEPTED', 'COMPLETED')
                )
                ORDER BY r.createdAt DESC`,
            [userId]);
        }
        return res.status(200).json({ reports });
    } 
    catch(err){
        next(err);
    }
}

export const uploadPatientReport = async(req: Request, res: Response, next: NextFunction) => {
    try {
        const patientId = req.user!.userId;
        const { title } = req.body;
        const file = req.file;

        if(!file){
            throw new AppError("Please upload a report", 400);
        }

        if(!title?.trim()){
            await unlink(file.path);
            throw new AppError("Report title is required", 400);
        }

        const [result] = await pool.execute<ResultSetHeader>(
            `INSERT INTO reports
             (patientId, title, originalName, fileName, filePath, mimeType, fileSize)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [patientId, title.trim(), file.originalname, file.filename, file.path, file.mimetype, file.size])

        return res.status(201).json({ message: "Report uploaded successfully", reportId: result.insertId });
    }
    catch(err){
        if(req.file){
            await unlink(req.file.path).catch(() => {});
        }
        next(err);
    }
}

export const downloadByReportId = async(req: Request, res: Response, next: NextFunction) => {
    try {
        const { userId, role } = req.user!
        const { reportId } = req.params;
        let reports;
        if(role === Role.Patient){
            [reports] = await pool.execute<RowDataPacket[]>(`SELECT * FROM reports WHERE reportId = ? AND patientId = ?`, [reportId, userId])
        }
        else{
            [reports] = await pool.execute<RowDataPacket[]>(`
                SELECT r.*
                FROM reports r
                WHERE r.reportId = ?
                AND EXISTS (
                    SELECT 1
                    FROM appointments a
                    WHERE a.patientId = r.patientId
                    AND a.doctorId = ?
                    AND a.status IN ('ACCEPTED', 'COMPLETED')
                )`,
            [reportId, userId]);
        }
        if(reports.length === 0){
            throw new AppError("Report not found or you are not authorized to access it", 404);
        }

        const report = reports[0];

        return res.download(report.filePath, report.originalName, (err) => {
            if(err && !res.headersSent) next(err);
        });
    }
    catch(err){
        next(err);
    }
}

export const deleteByReportId = async(req: Request, res: Response, next: NextFunction) => {
     try {
        const patientId = req.user!.userId;
        const { reportId } = req.params;
        const [reports] = await pool.execute<RowDataPacket[]>(`SELECT reportId, filePath FROM reports WHERE reportId = ? AND patientId = ?`, [reportId, patientId]);

        if(reports.length === 0){
            throw new AppError("Report not found", 404);
        }

        const report = reports[0];

        //Remove the physical file first
        await unlink(report.filePath);

        //Remove its database record
        await pool.execute<ResultSetHeader>(`DELETE FROM reports WHERE reportId = ? AND patientId = ?`, [reportId, patientId]);

        return res.status(200).json({ message: "Report and stored file deleted successfully" });
    }
    catch(err){
        next(err);
    }
}