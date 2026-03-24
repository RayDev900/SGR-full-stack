import express from 'express';
import reservationsControllers from './reservations.controllers.js';
import authMiddleware from '../auth/auth.js';

const reservationsRouter = express.Router()

reservationsRouter.get('/areas', reservationsControllers.getAllAreas);
reservationsRouter.post('/check-availability', authMiddleware, reservationsControllers.checkAvailability);
reservationsRouter.get('all-reservations', authMiddleware, reservationsControllers.getAllReservations)
reservationsRouter.post('/create', authMiddleware, reservationsControllers.createReservation);
reservationsRouter.get('/occupied-slots', authMiddleware, reservationsControllers.getOccupiedSlots);
reservationsRouter.get('/available-slots', authMiddleware, reservationsControllers.getAvailableSlots);
reservationsRouter.get('/my-reservations', authMiddleware, reservationsControllers.getMyReservations);
reservationsRouter.get('/:id', authMiddleware, reservationsControllers.getReservationById);
reservationsRouter.delete('/:id/cancel', authMiddleware, reservationsControllers.cancelReservation);
reservationsRouter.patch('/:id/status', authMiddleware, reservationsControllers.updateReservationStatus)
reservationsRouter.get('/', authMiddleware, reservationsControllers.getAllReservations);



export default reservationsRouter;