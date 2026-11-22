import express from 'express'
import usersController from './users.controller.js'
import authMiddleware from '../auth/auth.js'
import authorize from '../../Middlewares/authorize.js'
import upload from '../../Config/upload.js'

const usersRouter = express.Router()

// Perfil propio: cualquier usuario autenticado
usersRouter.get('/me', authMiddleware, usersController.getMe)
usersRouter.patch('/:id/photo', authMiddleware, upload.single('photo'), usersController.uploadPhoto)
usersRouter.delete('/:id/photo', authMiddleware, usersController.removePhoto)

// Administración de cuentas: solo admin
usersRouter.get('/', authMiddleware, authorize('admin'), usersController.getAllUsers)
usersRouter.get('/roles', authMiddleware, authorize('admin'), usersController.getAllRoles)
usersRouter.post('/create-user', authMiddleware, authorize('admin'), usersController.createUser)
usersRouter.get('/:id', authMiddleware, authorize('admin'), usersController.getUserById)
usersRouter.get('/:id/reservations', authMiddleware, authorize('admin'), usersController.getUserReservations)
usersRouter.patch('/:id/toggle', authMiddleware, authorize('admin'), usersController.toggleUserStatus)
usersRouter.patch('/:id/role', authMiddleware, authorize('admin'), usersController.updateUserRole)

export default usersRouter
