import express from 'express'
import tablesController from './tables.controller.js'
import authMiddleware from '../auth/auth.js'

const tablesRouter = express.Router()

tablesRouter.get('/:area_id', authMiddleware, tablesController.getTablesByArea)
tablesRouter.post('/', authMiddleware, tablesController.createTable)
tablesRouter.put('/:id', authMiddleware, tablesController.updateTable)
tablesRouter.patch('/:id/toggle', authMiddleware, tablesController.toggleTable)
tablesRouter.delete('/:id', authMiddleware, tablesController.deleteTable)

export default tablesRouter