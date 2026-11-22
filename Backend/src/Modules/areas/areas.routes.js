import express from 'express'
import authMiddleware from '../auth/auth.js'
import authorize from '../../Middlewares/authorize.js'
import areasController from './areas.controller.js'

const areasRouter = express.Router()

areasRouter.get('/', authMiddleware, authorize('admin'), areasController.getAllAreas)
areasRouter.post('/', authMiddleware, authorize('admin'), areasController.createArea)
areasRouter.put('/:id', authMiddleware, authorize('admin'), areasController.updateArea)
areasRouter.patch('/:id/toggle', authMiddleware, authorize('admin'), areasController.toggleArea)
areasRouter.delete('/:id', authMiddleware, authorize('admin'), areasController.deleteArea)

export default areasRouter
