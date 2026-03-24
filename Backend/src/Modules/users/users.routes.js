import express from 'express'
import usersController from './users.controller.js'
import authMiddleware from '../auth/auth.js'

const usersRouter = express.Router()

usersRouter.get('/', authMiddleware, usersController.getAllUsers)
usersRouter.post('/create-user', authMiddleware, usersController.createUser)
usersRouter.get('/roles', authMiddleware, usersController.getAllRoles)
usersRouter.get('/:id', authMiddleware, usersController.getUserById)
usersRouter.get('/:id/reservations', authMiddleware, usersController.getUserReservations)
usersRouter.patch('/:id/toggle', authMiddleware, usersController.toggleUserStatus)
usersRouter.patch('/:id/role', authMiddleware, usersController.updateUserRole)

export default usersRouter