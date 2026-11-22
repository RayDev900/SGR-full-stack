import express from 'express'
import statsController from './stats.controller.js'
import authMiddleware from '../auth/auth.js'
import authorize from '../../Middlewares/authorize.js'

const statsRouter = express.Router()

statsRouter.get('/dashboard', authMiddleware, authorize('admin'), statsController.getDashboardStats)
statsRouter.get('/reservations-by-day', authMiddleware, authorize('admin'), statsController.getReservationsByDay)
statsRouter.get('/areas-demand', authMiddleware, authorize('admin'), statsController.getAreasDemand)
statsRouter.get('/cancellation-rate', authMiddleware, authorize('admin'), statsController.getCancellationRate)

export default statsRouter
