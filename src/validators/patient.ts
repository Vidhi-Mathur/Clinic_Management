import { body } from "express-validator";
import { handleValidationErrors } from "./common";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export const updatePatientProfileValidation = [
    //1 field min.
    body().custom((_, { req }) => {
        const { dob, bloodGroup, allergies } = req.body;
        if(dob === undefined && bloodGroup === undefined && allergies === undefined){
            throw new Error("At least one field is required for update");
        }
        return true;
    }),

    body("dob").optional({ nullable: true }).isISO8601({ strict: true }).withMessage("DOB must be a valid date (YYYY-MM-DD)").bail()
        .custom(value => {
            if(new Date(value) > new Date()) {
                throw new Error("DOB cannot be in the future");
            }
            return true;
        }),

    body("bloodGroup").optional({ nullable: true }).trim().isIn(bloodGroups).withMessage("Invalid blood group"),

    body("allergies").optional({ nullable: true }).isString().withMessage("Allergies must be a string").bail().isLength({ max: 2000 }).withMessage("Allergies cannot exceed 2000 characters"),

    handleValidationErrors
];