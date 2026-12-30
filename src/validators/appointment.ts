import { body, param } from "express-validator";
import { handleValidationErrors } from "./common";
import { Status } from "../types/auth";

export const requestAppointmentValidation = [
    body("doctorId").notEmpty().withMessage("Doctor ID is required").bail().isInt({ min: 1 }).withMessage("Invalid doctor ID"),

    body("date").notEmpty().withMessage("Appointment date is required").bail().isISO8601({ strict: false }).withMessage("Invalid appointment date").bail().custom(value => {
        if(new Date(value).getTime() <= Date.now()){
            throw new Error("Appointment date must be in the future");
        }
        return true;
    }),

    body("reason").trim().notEmpty().withMessage("Appointment reason is required").bail().isLength({ max: 1000 }).withMessage("Reason cannot exceed 1000 characters"),

    handleValidationErrors
];

export const updateAppointmentStatusValidation = [
    param("appointmentId").isInt({ min: 1 }).withMessage("Invalid appointment ID"),

    body("status").notEmpty().withMessage("Status is required").bail().isIn([Status.Accepted, Status.Rejected]).withMessage("Status must be ACCEPTED or REJECTED"),

    handleValidationErrors
];

export const createAppointmentNotesValidation = [
    param("appointmentId").isInt({ min: 1 }).withMessage("Invalid appointment ID"),

    body("content").trim().notEmpty().withMessage("Note content is required").bail().isLength({ max: 5000 }).withMessage("Note cannot exceed 5000 characters"),

    handleValidationErrors
];

export const getAppointmentNotesValidation = [
    param("appointmentId").isInt({ min: 1 }).withMessage("Invalid appointment ID"),

    handleValidationErrors
];