import express from 'express'
import statsController from './stats.controller.js'
import authMiddleware from '../auth/auth.js'

const statsRouter = express.Router()

statsRouter.get('/dashboard', authMiddleware, statsController.getDashboardStats)
statsRouter.get('/reservations-by-day', authMiddleware, statsController.getReservationsByDay)
statsRouter.get('/areas-demand', authMiddleware, statsController.getAreasDemand)
statsRouter.get('/cancellation-rate', authMiddleware, statsController.getCancellationRate)

export default statsRouter