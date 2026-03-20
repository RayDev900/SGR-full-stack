import express from 'express'
import authMiddleware from '../auth/auth.js'
import areasController from './areas.controller.js'

const areasRouter = express.Router()

areasRouter.get('/', authMiddleware, areasController.getAllAreas)
areasRouter.post('/', authMiddleware, areasController.createArea)
areasRouter.put('/:id', authMiddleware, areasController.updateArea)
areasRouter.patch('/:id/toggle', authMiddleware, areasController.toggleArea)
areasRouter.delete('/:id', authMiddleware, areasController.deleteArea)

export default areasRouter