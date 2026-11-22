import express from 'express'
import reservationsControllers from './reservations.controllers.js'
import authMiddleware from '../auth/auth.js'
import authorize from '../../Middlewares/authorize.js'

const reservationsRouter = express.Router()
const staff = authorize('admin', 'employee')

// Público: el formulario de la landing necesita las áreas activas
reservationsRouter.get('/areas', reservationsControllers.getAllAreas)

// Rutas estáticas antes que /:id
reservationsRouter.post('/check-availability', authMiddleware, reservationsControllers.checkAvailability)
reservationsRouter.post('/create', authMiddleware, reservationsControllers.createReservation)
reservationsRouter.get('/occupied-slots', authMiddleware, reservationsControllers.getOccupiedSlots)
reservationsRouter.get('/available-slots', authMiddleware, reservationsControllers.getAvailableSlots)
reservationsRouter.get('/my-reservations', authMiddleware, reservationsControllers.getMyReservations)
reservationsRouter.get('/all-reservations', authMiddleware, staff, reservationsControllers.getAllReservations)
reservationsRouter.get('/', authMiddleware, staff, reservationsControllers.getAllReservations)

// Rutas por id
reservationsRouter.get('/:id', authMiddleware, staff, reservationsControllers.getReservationById)
reservationsRouter.patch('/:id/status', authMiddleware, staff, reservationsControllers.updateReservationStatus)
reservationsRouter.delete('/:id/cancel', authMiddleware, reservationsControllers.cancelReservation)

export default reservationsRouter
