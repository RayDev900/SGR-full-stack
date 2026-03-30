import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaEnvelope, FaLock, FaTimes } from 'react-icons/fa';
import { registerUser, loginUser } from "../../api/authApi";
import { checkAvailability } from "../../api/reservationsApi"; // ← NUEVO
import plate1 from "../../assets/plate1.png"
import plate2 from "../../assets/plate2.png"
import "./auth.css"
import ModalAccess from "./ModalAccess";

function Auth() {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(false)
    const [formData, setFormData] = useState({
        user_name: "",
        email: "",
        password: ""
    })

    const handleChange = (e) => {
        setFormData({...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            const response = isLogin 
                ? await loginUser(formData) 
                : await registerUser(formData)

            const data = await response.json()

            if (response.ok) {
                localStorage.setItem('token', data.token)
                alert(isLogin ? "Welcome back" : "Registration successful")

                // ← NUEVO: recuperar datos de reserva si existen
                const reservaTemp = sessionStorage.getItem('reservaTemp')
                if (reservaTemp) {
                    const datosReserva = JSON.parse(reservaTemp)
                    sessionStorage.removeItem('reservaTemp')
                    try {
                        const res = await checkAvailability(datosReserva)
                        navigate('/reservation', {
                            state: { ...datosReserva, disponible: res.ok }
                        })
                    } catch {
                        navigate('/reservation', {
                            state: { ...datosReserva, disponible: false }
                        })
                    }
                    return
                }

                // Redirección normal por rol
                const decoded = JSON.parse(atob(data.token.split('.')[1]))
                if (decoded.id_rol === 1) navigate('/admin')
                else if (decoded.id_rol === 2) navigate('/employee')
                else navigate('/')

            } else {
                alert(data.message || "Error in the operation")
            }

        } catch (error) {
            console.error("Error in the operation", error)
        }
    }        

    return<>
    <ModalAccess/>
        <div className="auth-screen">
            <div className="auth-wrapper">  
                <img src={plate1} alt="Plate 1" className="decor-img steak" />
                <img src={plate2} alt="Plate 2" className="decor-img pizza"/>
                <div className="auth-card">
                <button className="close-btn" onClick={() => navigate('/')}>
                    <FaTimes />
                </button>

                <h2 className="auth-title">{isLogin ? 'Login' : 'Register'}</h2>
                <p className="auth-subtitle">...</p>

                <form className="auth-form" onSubmit={handleSubmit}>
                    {isLogin ? (
                        <div className="auth-input-group">
                            <FaUser className="auth-icon" />
                            <input 
                                type="text" 
                                name="user_name" 
                                placeholder="Username" 
                                onChange={handleChange}
                                required 
                            />
                        </div>
                    ) : (
                        <>
                            <div className="auth-input-group">
                                <FaUser className="auth-icon" />
                                <input 
                                    type="text" 
                                    name="user_name" 
                                    placeholder="Username" 
                                    onChange={handleChange}
                                    required 
                                />
                            </div>
                            <div className="auth-input-group">
                                <FaEnvelope className="auth-icon" />
                                <input 
                                    type="email" 
                                    name="email" 
                                    placeholder="ej:Example@gmail.com" 
                                    onChange={handleChange}
                                    required 
                                />
                            </div>
                        </>
                    )}

                    <div className="auth-input-group">
                        <FaLock className="auth-icon" />
                        <input 
                            type="password" 
                            name="password" 
                            placeholder="...................." 
                            onChange={handleChange}
                            required 
                        />
                    </div>

                    <div className="auth-switch">
                        <span>{isLogin ? 'Do you have an account?' : 'Do you not have an account?'}</span>
                        <button type="button" onClick={() => setIsLogin(!isLogin)}>
                            {isLogin ? 'Register' : 'Login'}
                        </button>
                    </div>

                    <div className="auth-buttons">
                        <button type="submit" className="btn-primary">
                            {isLogin ? 'Login' : 'Register'}
                        </button>
                        {!isLogin && (
                            <button 
                                type="button" 
                                className="btn-secondary"
                                onClick={() => setIsLogin(true)}
                            >
                                Login
                            </button>
                        )}
                    </div>
                </form>
                </div>
            </div>
        </div>
    );</>
}

export default Auth