import { Router } from "express";
import { login, signup } from "../controllers/auth";
import { loginValidation, signupValidation } from "../validators/auth";

const router = Router()

router.post('/signup', signupValidation, signup)
router.post('/login', loginValidation, login)

export default router