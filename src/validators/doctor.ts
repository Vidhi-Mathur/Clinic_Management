import { body, param, query } from "express-validator";
import { handleValidationErrors } from "./common";

export const findDoctorValidation = [
    query("specialization").optional().isString().withMessage("Specialization must be a string").bail()
    .customSanitizer(value =>
        value.split(",").map((s: string) => s.trim()).filter(Boolean)
    ).custom(value => value.length > 0).withMessage("Provide at least one valid specialization"),
    handleValidationErrors
];

export const getPatientProfileValidation = [
    param("patientId").isInt({ min: 1 }).withMessage("Invalid patient ID"),
    handleValidationErrors
];

export const updatePatientProfileValidation = [
    param("patientId") .isInt({ min: 1 }).withMessage("Invalid patient ID"),
    body("dob").optional().isISO8601({ strict: true }).withMessage("DOB must be a valid date (YYYY-MM-DD)"),
    body("bloodGroup").optional().trim().isIn(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]).withMessage("Invalid blood group"),
    body("allergies").optional().isString().withMessage("Allergies must be a string"),
    handleValidationErrors
];