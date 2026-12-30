import "dotenv/config"
import pool from "../config/db";
import { NextFunction, Request, Response } from "express";
import { AppError } from "../error";
import bcrypt from "bcryptjs";
import { Role, User } from "../types/auth";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import jwt, { JwtPayload } from "jsonwebtoken";

export const login = async(req: Request, res: Response, next: NextFunction) => {
    try {
        const { email, password } = req.body
        //Find existing user, if not, throw error
        let [rows] = await pool.execute<User[]>("SELECT userId, password, role FROM users WHERE email = ?", [email])
        let existingUser = rows[0]
        if(!existingUser){
            throw new AppError("No user found", 404)
        }
        //Compare password
        let validPassword = await bcrypt.compare(password, existingUser.password)
        if(!validPassword){
            throw new AppError("Incorrect password", 401)
        }
        //Generate token, consisting of id and role
        let token = generateToken({ userId: existingUser.userId, role: existingUser.role })
        //Return token
        return res.status(200).json({ token })
    }
    catch(err){
        next(err)
    }
}

export const signup = async(req: Request, res: Response, next: NextFunction) => {
    const { name, email, password, role, specialization } = req.body
    let connection;
    try {
        //Save user, if not existing
        let [rows] = await pool.execute<RowDataPacket[]>(`SELECT EXISTS (SELECT 1 FROM users WHERE email = ?) AS userExists`, [email])
        let existingUser = rows[0].userExists
        if(existingUser){
            throw new AppError("User already exists, try login instead", 409)
        }
        //Hash password
        let hashedPassword = await bcrypt.hash(password, 12)
        connection = await pool.getConnection()
        await connection.beginTransaction()
        const [user] = await connection.execute<ResultSetHeader>("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)", [name, email, hashedPassword, role])
        if(role === Role.Doctor){
            await connection.execute<ResultSetHeader>("INSERT INTO doctors (doctorId, specialization) VALUES (?, ?)", [user.insertId, specialization])
        }
        else if(role === Role.Patient){
            await connection.execute<ResultSetHeader>("INSERT INTO patients (patientId) VALUES (?)", [user.insertId])
        }
        else {
            throw new AppError("Invalid role", 400);
        }
        await connection.commit();
        //Generate token, consisting of id and role
        let token = generateToken({ userId: user.insertId, role })
        //Return token
        return res.status(201).json({ token });
    }
    catch(err){
        if(connection) await connection.rollback();
        next(err)
    }
    finally{
        connection?.release()
    }
}

const generateToken = (payload: JwtPayload) => {
    if(!process.env.SECRET_KEY){
        throw new Error("SECRET_KEY is not configured");
    }

    return jwt.sign(payload, process.env.SECRET_KEY, { expiresIn: "1d" });
};