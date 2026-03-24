import { Navigate } from 'react-router-dom'
import { isAdmin, isEmployee, getRol } from '../utils/auth'

export const PrivateRoute = ({ children }) => {
    const token = localStorage.getItem('token')
    return token ? children : <Navigate to="/auth" />
}

export const AdminRoute = ({ children }) => {
    const token = localStorage.getItem('token')
    if (!token) return <Navigate to="/auth" />
    if (!isAdmin()) return <Navigate to="/" />
    return children
}

export const StaffRoute = ({ children }) => {
    const token = localStorage.getItem('token')
    if (!token) return <Navigate to="/auth" />
    const rol = getRol()
    if (rol !== 1 && rol !== 2) return <Navigate to="/" />
    return children
}

export const EmployeeRoute = ({ children }) => {
    const token = localStorage.getItem('token')
    if (!token) return <Navigate to="/auth" />
    const rol = getRol()
    if (rol !== 2) return <Navigate to="/" />
    return children
}