import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GiCalendar, GiSandsOfTime, GiThreeFriends, GiPin } from 'react-icons/gi';
import './booking.css';

const BookingForm = () => {
    const [areas, setAreas] = useState([]);
    const [formData, setFormData] = useState({ 
        fecha: '', 
        hora_inicio: '',  
        hora_fin: '',      
        cantidad_personas: '',  
        area_id: ''        
    });
    const navigate = useNavigate();

    useEffect(() => {
        const getAreas = async () => {
            try {
                const response = await fetch('http://localhost:4000/reservations/areas');
                const data = await response.json();
                setAreas(data.areas || []); 
            } catch (error) {
                console.error("Error cargando áreas:", error);
            }
        };
        getAreas();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/auth');
            return;
        }

        try {
            const response = await fetch('http://localhost:4000/reservations/check-availability', { 
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify(formData),
            });

            const result = await response.json();
            console.log("Respuesta check:", result) 
            if (response.ok) {
                navigate('/reservation', { 
                    state: { 
                        fecha: formData.fecha,
                        hora_inicio: formData.hora_inicio,
                        hora_fin: formData.hora_fin,
                        area_id: formData.area_id,
                        cantidad_personas: formData.cantidad_personas,
                        disponible: true
                    } 
                })
            } else {
                navigate('/reservation', { 
                state: { 
                    fecha: formData.fecha,
                    hora_inicio: formData.hora_inicio,
                    hora_fin: formData.hora_fin,
                    area_id: formData.area_id,
                    cantidad_personas: formData.cantidad_personas,
                    disponible: false
                } 
        })
}
        } catch (error) {
            console.error("Error al verificar disponibilidad:", error);
        }
    };

    return (
        <section className="booking-section">
            <form className="booking-form-container" onSubmit={handleSubmit}>
                <h2 className="booking-title">Reserva tu mesa</h2>
                <div className="booking-fields-grid">
                    <div className="booking-input-group">
                        <label>Fecha de reserva</label>
                        <div className="input-wrapper">
                            <input type="date" name="fecha" required value={formData.fecha} onChange={handleChange} />
                            <span className="display-text">{formData.fecha || "Selecciona"}</span>
                            <GiCalendar className="icon-gold" />
                        </div>
                    </div>
                    <div className="booking-input-group">
                        <label>Hora inicio</label>
                        <div className="input-wrapper">
                            <input type="time" name="hora_inicio" required value={formData.hora_inicio} onChange={handleChange} />
                            <span className="display-text">{formData.hora_inicio || "Selecciona"}</span>
                            <GiSandsOfTime className="icon-gold" />
                        </div>
                    </div>
                    <div className="booking-input-group">
                        <label>Hora fin</label>
                        <div className="input-wrapper">
                            <input type="time" name="hora_fin" required value={formData.hora_fin} onChange={handleChange} />
                            <span className="display-text">{formData.hora_fin || "Selecciona"}</span>
                            <GiSandsOfTime className="icon-gold" />
                        </div>
                    </div>

                    <div className="booking-input-group">
                        <label>Personas</label>
                        <div className="input-wrapper">
                            <input 
                                type="number" 
                                name="cantidad_personas"  
                                min="1" 
                                placeholder=" "
                                required 
                                onChange={handleChange} 
                                value={formData.cantidad_personas}
                                className="number-input"
                            />
                            <div className="custom-placeholder">
                                {!formData.cantidad_personas ? (
                                    <div className="placeholder-bar" />
                                ) : (
                                    <span>{formData.cantidad_personas} {formData.cantidad_personas === "1" ? "Persona" : "Personas"}</span>
                                )}
                            </div>
                            <GiThreeFriends className="icon-gold" />
                        </div>
                    </div>

                    <div className="booking-input-group">
                        <label>Area</label>
                        <div className="input-wrapper">
                            <select name="area_id" required onChange={handleChange} value={formData.area_id}> 
                                <option value="" hidden></option>
                                {areas.map((a) => (
                                    <option key={a.id} value={a.id}> 
                                        {a.area_name}
                                    </option>
                                ))}
                            </select>
                            <div className="custom-placeholder">
                                {!formData.area_id ? (
                                    <div className="placeholder-bar" />
                                ) : (
                                    <span>{areas.find(a => a.id == formData.area_id)?.area_name}</span>
                                )}
                            </div>
                            <GiPin className="icon-gold" />
                        </div>
                    </div>

                </div>
                <button type="submit" className="booking-submit-btn">
                    Ver disponibilidad
                </button>
            </form>
        </section>
    );
};

export default BookingForm;