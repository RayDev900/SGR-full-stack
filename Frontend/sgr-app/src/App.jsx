import { Routes, Route } from 'react-router-dom'
import { PrivateRoute, AdminRoute, StaffRoute, EmployeeRoute } from './components/PrivateRoute'
import Landing from './pages/landing/Landing'
import Auth from './pages/auth/Auth'
import Reservation from './pages/user/Reservation'
import Profile from './pages/user/Profile'
import Dashboard from './pages/admin/Dashboard'
import AdminReservations from './pages/admin/Reservations'
import Areas from './pages/admin/Areas'
import Users from './pages/admin/Users'
import EmployeeDashboard from './pages/employee/EmployeeDashboard'
import ServerWakeBanner from './components/ServerWakeBanner.jsx'
import './index.css'

function App() {
  return (
    <>
      <ServerWakeBanner />
      <Routes>
        {/* Públicas */}
        <Route path="/"     element={<Landing />} />
        <Route path="/auth" element={<Auth />}    />

        {/* Usuario logueado */}
        <Route path="/reservation" element={<PrivateRoute><Reservation /></PrivateRoute>} />
        <Route path="/profile"     element={<PrivateRoute><Profile /></PrivateRoute>}     />

        <Route path="/employee" element={<EmployeeRoute><EmployeeDashboard /></EmployeeRoute>} />
        {/* Admin o Employee */}
        <Route path="/admin/reservations" element={<StaffRoute><AdminReservations /></StaffRoute>} />

        {/* Solo Admin */}
        <Route path="/admin"       element={<AdminRoute><Dashboard /></AdminRoute>}       />
        <Route path="/admin/areas" element={<AdminRoute><Areas /></AdminRoute>}           />
        <Route path="/admin/users" element={<AdminRoute><Users /></AdminRoute>}           />
      </Routes>
    </>
  )
}

export default App
