import { Navigate } from 'react-router-dom'
import { isTokenValid, isAdmin, getRol } from '../utils/auth'

export const PrivateRoute = ({ children }) => {
    return isTokenValid() ? children : <Navigate to="/auth" />
}

export const AdminRoute = ({ children }) => {
    if (!isTokenValid()) return <Navigate to="/auth" />
    if (!isAdmin()) return <Navigate to="/" />
    return children
}

export const StaffRoute = ({ children }) => {
    if (!isTokenValid()) return <Navigate to="/auth" />
    const rol = getRol()
    if (rol !== 1 && rol !== 2) return <Navigate to="/" />
    return children
}

export const EmployeeRoute = ({ children }) => {
    if (!isTokenValid()) return <Navigate to="/auth" />
    if (getRol() !== 2) return <Navigate to="/" />
    return children
}