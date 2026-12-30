import { Router } from "express";
import authRoutes from "./auth"
import doctorRoutes from "./doctor"
import patientRoutes from './patient'
import appointmentRoutes from './appointment'
import reportRoutes from './report'
import { healthCheck } from "../controllers/health";

const router = Router()

router.get('/', healthCheck)
router.use('/auth', authRoutes)
router.use('/doctor', doctorRoutes)
router.use('/patient', patientRoutes)
router.use('/appointment', appointmentRoutes)
router.use('/report', reportRoutes)

export default router