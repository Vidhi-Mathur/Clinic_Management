import { NextFunction, Request, Response } from "express";
import pool from "../config/db";
import { RowDataPacket } from "mysql2";
import { AppError } from "../error";

export const findDoctorBySpecialization = async(req: Request, res: Response, next: NextFunction) => {
    try {
        const { specialization } = req.query
        let doctors;
        if(!specialization){
            [doctors] = await pool.execute<RowDataPacket[]>(`SELECT * FROM doctors`);
        }
        else {
            const specializations = String(specialization).split(',').map(s => s.trim()).filter(Boolean)
            const placeholders = specializations.map(() => '?').join(',');
            [doctors] = await pool.execute<RowDataPacket[]>(`SELECT * FROM doctors WHERE specialization IN (${placeholders})`, specializations);
        }
        return res.status(200).json({ doctors })
    }
    catch(err){
        next(err)
    }
}

export const getProfileByPatientId = async(req: Request, res: Response, next: NextFunction) => {
    try {
        let { patientId } = req.params
        const doctorId = req.user!.userId;
        //Verify status = ACCEPTED, COMPLETED exists between this doctor and patient.
        const [rows] = await pool.execute<RowDataPacket[]>(`SELECT EXISTS (SELECT 1 FROM appointments WHERE doctorId = ? AND patientId = ? AND status IN ('ACCEPTED', 'COMPLETED') ) AS isAuthorized`, [doctorId, patientId]);
        let appointmentExists = rows[0].isAuthorized
        if(!appointmentExists) {
            throw new AppError("Not authorized to view this patient", 403);
        }
        //Fetch the patient's profile = dob, blood group and allergies.
        let [patient] = await pool.execute<RowDataPacket[]>("SELECT * from patients WHERE patientId = ?", [patientId])
        if(patient.length === 0) {
            throw new AppError("Patient not found", 404);
        }
        return res.status(200).json({ patient })
    }
    catch(err){
        next(err)
    }
}


export const updateProfileByPatientId = async(req: Request, res: Response, next: NextFunction) => {
    try {
        const { patientId } = req.params;
        const { dob, bloodGroup, allergies } = req.body;
        const doctorId = req.user!.userId;
        //Verify status = ACCEPTED, COMPLETED exists between this doctor and patient.
        const [rows] = await pool.execute<RowDataPacket[]>(`SELECT EXISTS (SELECT 1 FROM appointments WHERE doctorId = ? AND patientId = ? AND status IN ('ACCEPTED', 'COMPLETED') ) AS isAuthorized`, [doctorId, patientId]);
        let appointmentExists = rows[0].isAuthorized
        if(!appointmentExists) {
            throw new AppError("Not authorized to update this patient", 403);
        }
        //Patient exists
        const [patient] = await pool.execute<RowDataPacket[]>("SELECT patientId FROM patients WHERE patientId = ?", [patientId]);
        if(patient.length === 0) {
            throw new AppError("Patient not found", 404);
        }
        //Update
        const updates: string[] = [];
        const values: any[] = [];
        if(dob !== undefined){
            updates.push("dob = ?");
            values.push(dob);
        }
        if(bloodGroup !== undefined){
            updates.push("bloodGroup = ?");
            values.push(bloodGroup);
        }
        if(allergies !== undefined){
            updates.push("allergies = ?");
            values.push(allergies);
        }
        if(updates.length === 0) {
            throw new AppError("No fields provided for update", 400);
        }
        values.push(patientId);
        await pool.execute(`UPDATE patients SET ${updates.join(", ")} WHERE patientId = ?`, values);
        return res.status(200).json({ message: "Patient profile updated successfully" })
    }
    catch(err){
        next(err)
    }
}