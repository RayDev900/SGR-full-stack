import express from 'express';
import reservationsControllers from './reservations.controllers.js';
import authMiddleware from '../auth/auth.js';

const reservationsRouter = express.Router()

reservationsRouter.post('/check-availability', authMiddleware, reservationsControllers.checkAvailability);
reservationsRouter.post('/create', authMiddleware, reservationsControllers.createReservation);
reservationsRouter.get('/occupied-slots', authMiddleware, reservationsControllers.getOccupiedSlots);
reservationsRouter.get('/my-reservations', authMiddleware, reservationsControllers.getMyReservations);
reservationsRouter.get('/:id', authMiddleware, reservationsControllers.getReservationById);
reservationsRouter.delete('/:id/cancel', authMiddleware, reservationsControllers.cancelReservation);
reservationsRouter.get('/', authMiddleware, reservationsControllers.getAllReservations);

export default reservationsRouter;