import express from 'express'
import tablesController from './tables.controller.js'
import authMiddleware from '../auth/auth.js'
import authorize from '../../Middlewares/authorize.js'

const tablesRouter = express.Router()

tablesRouter.get('/:area_id', authMiddleware, authorize('admin'), tablesController.getTablesByArea)
tablesRouter.post('/', authMiddleware, authorize('admin'), tablesController.createTable)
tablesRouter.put('/:id', authMiddleware, authorize('admin'), tablesController.updateTable)
tablesRouter.patch('/:id/toggle', authMiddleware, authorize('admin'), tablesController.toggleTable)
tablesRouter.delete('/:id', authMiddleware, authorize('admin'), tablesController.deleteTable)

export default tablesRouter
