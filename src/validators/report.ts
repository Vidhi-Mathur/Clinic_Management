import { body, param } from "express-validator";
import { handleValidationErrors } from "./common";

export const uploadReportValidation = [
    body("title").trim().notEmpty().withMessage("Report title is required").bail().isLength({ max: 255 }).withMessage("Title cannot exceed 255 characters"),

    handleValidationErrors
];

export const downloadReportValidation = [
    param("reportId").isInt({ min: 1 }).withMessage("Invalid report ID"),

    handleValidationErrors
];


export const deleteReportValidation = [
    param("reportId").isInt({ min: 1 }).withMessage("Invalid report ID"),

    handleValidationErrors
];