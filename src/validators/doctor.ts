import { body, param, query } from "express-validator";
import { handleValidationErrors } from "./common";
import { bloodGroups } from "../constants/data";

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
    param("patientId").isInt({ min: 1 }).withMessage("Invalid patient ID"),body().custom((_, { req }) => {
        const { dob, bloodGroup, allergies } = req.body;
        if(dob === undefined && bloodGroup === undefined && allergies === undefined) {
            throw new Error("At least one field is required for update");
        }
        return true;
    }),

    body("dob").optional({ nullable: true }).isISO8601({ strict: true }).withMessage("DOB must be a valid date (YYYY-MM-DD)").bail().custom(value => {
        if(new Date(value) > new Date()) {
            throw new Error("DOB cannot be in the future");
        }
        return true;
    }),

    body("bloodGroup").optional({ nullable: true }).trim().isIn(bloodGroups).withMessage("Invalid blood group"),

    body("allergies").optional({ nullable: true }).isString().withMessage("Allergies must be a string").bail().isLength({ max: 2000 }).withMessage("Allergies cannot exceed 2000 characters"),

    handleValidationErrors
];