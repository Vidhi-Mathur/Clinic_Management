import { NextFunction, Request, Response } from "express";
import { RowDataPacket } from "mysql2";
import pool from "../config/db";
import { AppError } from "../error";

export const getMyProfile = async(req: Request, res: Response, next: NextFunction) => {
    try {
        const patientId = req.user!.userId;
        //Fetch the patient profile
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

export const updateMyProfile = async(req: Request, res: Response, next: NextFunction) => {
    try {
        const patientId = req.user!.userId;
        const { dob, bloodGroup, allergies } = req.body;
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