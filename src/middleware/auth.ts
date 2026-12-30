import "dotenv/config"
import { NextFunction, Request, Response } from "express"
import { AppError } from "../error"
import jwt from "jsonwebtoken"
import { Role } from "../types/auth"

//Auth
export const authorizationMiddleware = async(req: Request, res: Response, next: NextFunction) => {
    //Extract auth header
    let authHeader = req.headers.authorization
    if(!authHeader) throw new AppError("Unauthorized", 401)
    //Extract token from header, and split
    let [scheme, token] = authHeader.split(' ');
    if(!token || scheme != "Bearer") throw new AppError("Invalid authorization header", 401)
    try {
        let decodedToken = jwt.verify(token, `${process.env.SECRET_KEY}`)
        //id + role
        if(typeof decodedToken === "string"){
            throw new AppError("Invalid token", 401);
        }
        req.user = decodedToken;
        next()
    }
    catch(err){
        if(err instanceof AppError) throw err;
        if(err instanceof jwt.TokenExpiredError){
            throw new AppError("Token expired", 401);
        }
        throw new AppError("Invalid token", 401);
    }
}

//Role
export const authorizeRole = (...roles: Role[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if(!req.user) throw new AppError("Unauthorized", 401)
        if(!roles.includes(req.user.role)) throw new AppError("Forbidden: Insufficient permission", 403)
        next()
    } 
}