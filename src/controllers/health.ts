import { Request, Response } from "express";
import pool from "../config/db";

export const healthCheck = async (req: Request, res: Response) => {
    try {
        await pool.query("SELECT 1");
        return res.status(200).json({ status: "OK", message: "Server and database are running" });
    }
    catch(err){
        return res.status(503).json({ status: "ERROR", message: "Database connection failed"});
    }
};