import { body } from "express-validator";
import { handleValidationErrors } from "./common";
import { Role } from "../types/auth";

export const signupValidation = [
    body("name").trim().notEmpty().withMessage("Name is required").bail().isString().withMessage("Name must be a string"),

    body("email").trim().notEmpty().withMessage("Email is required").bail().isEmail().withMessage("Invalid Email").normalizeEmail(),

    body("password").notEmpty().withMessage("Password is required").bail().isLength({ min: 8 }).withMessage("Password must be at least 8 characters long"),

    body("role").notEmpty().withMessage("Role is required").bail().isIn(Object.values(Role)).withMessage("Invalid role"),

    body("specialization").if(body("role").equals(Role.Doctor)).trim().notEmpty().withMessage("Specialization is required").bail().isLength({ max: 100 }).withMessage("Specialization cannot exceed 100 characters"),

    handleValidationErrors
];

export const loginValidation = [
    body("email").trim().notEmpty().withMessage("Email is required").bail().isEmail().withMessage("Invalid Email").normalizeEmail(),
    
    body("password").notEmpty().withMessage("Password is required"),

    handleValidationErrors
];