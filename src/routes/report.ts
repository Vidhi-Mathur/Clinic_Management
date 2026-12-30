import { Router } from "express";
import { authorizationMiddleware, authorizeRole } from "../middleware/auth";
import { Role } from "../types/auth";
import { deleteByReportId, downloadByReportId, getAllReports, uploadPatientReport } from "../controllers/report";
import { upload } from "../config/upload";
import { deleteReportValidation, downloadReportValidation, uploadReportValidation } from "../validators/report";

const router = Router()

//List all patient's report
router.get('/', authorizationMiddleware, authorizeRole(Role.Patient, Role.Doctor), getAllReports)

//Upload one report
router.post('/', authorizationMiddleware, authorizeRole(Role.Patient), upload.single("report"), uploadReportValidation, uploadPatientReport)

//Both patient and authorized doctor
router.get('/:reportId', authorizationMiddleware, authorizeRole(Role.Patient, Role.Doctor), downloadReportValidation, downloadByReportId)

//Only patient
router.delete('/:reportId', authorizationMiddleware, authorizeRole(Role.Patient), deleteReportValidation, deleteByReportId)

export default router