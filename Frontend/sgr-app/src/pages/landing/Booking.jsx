import React, { useState, useEffect } from 'react';
import { GiCalendar, GiSandsOfTime, GiThreeFriends, GiPin } from 'react-icons/gi';
import './booking.css';

const BookingForm = () => {
    const [areas, setAreas] = useState([]);
    const [formData, setFormData] = useState({ fecha: '', hora: '', personas: '', area: '' });

    useEffect(() => {
        const loadFromDB = () => {
            const dbAreas = [
                { id: 1, nombre: 'Terraza' },
                { id: 2, nombre: 'Salón Principal' },
                { id: 3, nombre: 'Cava Privada' }
            ];
            setAreas(dbAreas);
        };
        loadFromDB();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log("Reserva enviada:", formData);
    };

    return (
        <section className="booking-section">
            <form className="booking-form-container" onSubmit={handleSubmit}>
                <h2 className="booking-title">Reserva tu mesa</h2>
            
                <div className="booking-fields-grid">
                    {/* Fecha */}
                    <div className="booking-input-group">
                        <label>Fecha de reserva</label>
                        <div className="input-wrapper">
                            <input type="date" name="fecha" required onChange={handleChange} />
                            <span className="display-text">{formData.fecha || "Selecciona"}</span>
                            <GiCalendar className="icon-gold" />
                        </div>
                    </div>
                    <div className="booking-input-group">
                        <label>Hora de reserva</label>
                        <div className="input-wrapper">
                            <input type="time" name="hora" required onChange={handleChange} />
                            <span className="display-text">{formData.hora || "Selecciona"}</span>
                            <GiSandsOfTime className="icon-gold" />
                        </div>
                    </div>
                    <div className="booking-input-group">
                        <label>Personas</label>
                        <div className="input-wrapper">
                            <input 
                                type="number" 
                                name="personas" 
                                min="1" 
                                placeholder=" "
                                required 
                                onChange={handleChange} 
                                value={formData.personas}
                                className="number-input"
                            />
                            <div className="custom-placeholder">
                                {!formData.personas ? (
                                    <div className="placeholder-bar" />
                                ) : (
                                    <span>{formData.personas} {formData.personas === "1" ? "Persona" : "Personas"}</span>
                                )}
                            </div>
                            <GiThreeFriends className="icon-gold" />
                        </div>
                    </div>
                    <div className="booking-input-group">
                        <label>Area</label>
                        <div className="input-wrapper">
                            <select name="area" required onChange={handleChange} value={formData.area}>
                                <option value="" hidden></option>
                                {areas.map(a => (
                                    <option key={a.id} value={a.nombre}>{a.nombre}</option>
                                ))}
                            </select>
                            <div className="custom-placeholder">
                                {!formData.area ? <div className="placeholder-bar" /> : <span>{formData.area}</span>}
                            </div>
                            <GiPin className="icon-gold" />
                        </div>
                    </div>
                </div>

                <button type="submit" className="booking-submit-btn">Ver disponibilidad</button>
            </form>
        </section>
    );
};

export default BookingForm;