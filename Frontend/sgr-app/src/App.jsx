import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Landing from './pages/landing/Landing'
import Auth from './pages/auth/Auth'
import Reservation from './pages/user/Reservation'
import Profile from './pages/user/Profile'
import Dashboard from './pages/admin/Dashboard'
import AdminReservations from './pages/admin/Reservations'
import Areas from './pages/admin/Areas'
import './index.css'

function App() {

  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/reservation" element={<Reservation />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={<Dashboard />} />
        <Route path="/admin/reservations" element={<AdminReservations />} />
        <Route path="/admin/areas" element={<Areas />} />
        <Route path="/admin/users" element={<Dashboard />} />
      </Routes>
    </>

  )
}

export default App
