import express from 'express';
import rateLimit from 'express-rate-limit';
import controller from './auth.controller.js';

const router = express.Router()

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 20,                  // 20 intentos por IP por ventana
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Demasiados intentos de autenticación, inténtalo de nuevo más tarde.' }
})

router.post("/register", authLimiter, controller.register)
router.post("/login", authLimiter, controller.login)

export default router;