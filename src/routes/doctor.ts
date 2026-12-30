import { Router } from "express";
import { getProfileByPatientId, updateProfileByPatientId, findDoctorBySpecialization } from "../controllers/doctor";
import { authorizationMiddleware, authorizeRole } from "../middleware/auth";
import { Role } from "../types/auth";
import { findDoctorValidation, getPatientProfileValidation, updatePatientProfileValidation } from "../validators/doctor";

const router = Router()

//If specializations present, else all doctors. Can be limited.
router.get('/', findDoctorValidation, findDoctorBySpecialization)

//Doctor views an authorized patient's profile
router.get('/:patientId', authorizationMiddleware, authorizeRole(Role.Doctor), getPatientProfileValidation, getProfileByPatientId);

//Doctor updates an authorized patient's profile
router.patch('/:patientId', authorizationMiddleware, authorizeRole(Role.Doctor), updatePatientProfileValidation, updateProfileByPatientId);
export default router