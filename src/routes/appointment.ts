import { Router } from "express";
import { createNotesByAppointmentId, getMyAppointment, getNotesByAppointmentId, requestMyAppointment, updateStatusByAppointmentId } from "../controllers/appointment";
import { authorizationMiddleware, authorizeRole } from "../middleware/auth";
import { Role } from "../types/auth";
import { createAppointmentNotesValidation, getAppointmentNotesValidation, requestAppointmentValidation, updateAppointmentStatusValidation } from "../validators/appointment";

const router = Router()

//Allows patient to request an appointment, date + reason
router.post('/', authorizationMiddleware, authorizeRole(Role.Patient),requestAppointmentValidation,  requestMyAppointment)

//List all appointements (both doctor and patient)
router.get('/', authorizationMiddleware, authorizeRole(Role.Doctor, Role.Patient), getMyAppointment)

//Only doctor can do so
router.patch('/:appointmentId', authorizationMiddleware, authorizeRole(Role.Doctor), updateAppointmentStatusValidation, updateStatusByAppointmentId)

//Only authorized doctor can add notes. Appointment = COMPLETED after added
router.post('/:appointmentId/notes', authorizationMiddleware, authorizeRole(Role.Doctor), createAppointmentNotesValidation ,createNotesByAppointmentId)

//Accessed by authorized patient/ doctor. 
router.get('/:appointmentId/notes', authorizationMiddleware, authorizeRole(Role.Doctor, Role.Patient), getAppointmentNotesValidation, getNotesByAppointmentId)

export default router