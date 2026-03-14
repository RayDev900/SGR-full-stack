import React from 'react';
import './testimonials.css';

const testimonialsData = [
    {
    id: 1,
    name: "Elena Rodríguez",
    comment: "Una experiencia culinaria inigualable. El maridaje fue perfecto y la atención al detalle nos dejó sin palabras.",
    rating: 5,
    avatar: "https://i.pravatar.cc/150?u=elena"
    },
{
    id: 2,
    name: "Marco Valenti",
    comment: "El ambiente es sofisticado pero acogedor. Definitivamente el mejor risotto que he probado fuera de Italia.",
    rating: 5,
    avatar: "https://i.pravatar.cc/150?u=marco"
    },
    {
    id: 3,
    name: "Sofía Méndez",
    comment: "Ideal para celebraciones especiales. La calidad de los ingredientes se nota en cada bocado. ¡Volveremos pronto!",
    rating: 4,
    avatar: "https://i.pravatar.cc/150?u=sofia"
    }
];

const Testimonials = () => {
    return (
    <section className="testimonials-section">
    <h2 className="testimonials-title">Lo que dicen nuestros clientes</h2>
        <div className="testimonials-grid">
        {testimonialsData.map((testimonial) => (
            <div key={testimonial.id} className="testimonial-card">
            <div className="avatar-container">
                <img src={testimonial.avatar} alt={testimonial.name} className="testimonial-avatar" />
            </div>
            
            <div className="testimonial-stars">
                {"★".repeat(testimonial.rating)}{"☆".repeat(5 - testimonial.rating)}
            </div>

            <p className="testimonial-comment">"{testimonial.comment}"</p>
            
            <h3 className="testimonial-name">{testimonial.name}</h3>
            </div>
        ))}
        </div>
    </section>
    );
};

export default Testimonials;