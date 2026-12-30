import { Router } from "express";
import { authorizationMiddleware, authorizeRole } from "../middleware/auth";
import { Role } from "../types/auth";
import { getMyProfile, updateMyProfile } from "../controllers/patient";
import { updatePatientProfileValidation } from "../validators/patient";

const router = Router()

//Patient views own profile
router.get('/me', authorizationMiddleware, authorizeRole(Role.Patient), getMyProfile);

//Patient updates own profile
router.patch('/me', authorizationMiddleware, authorizeRole(Role.Patient), updatePatientProfileValidation, updateMyProfile);

export default router