import './testimonials.css';

const testimonialsData = [
    {
    id: 1,
    name: "Alvaro Rodríguez",
    comment: "An unparalleled culinary experience. The wine pairing was perfect, and the attention to detail left us speechless.",
    rating: 5,
    avatar: "https://i.pravatar.cc/150?u=elena"
    },
{
    id: 2,
    name: "Marco Valenti",
    comment: "The atmosphere is sophisticated yet welcoming. Definitely the best risotto I've had outside of Italy.",
    rating: 5,
    avatar: "https://i.pravatar.cc/150?u=marco"
    },
    {
    id: 3,
    name: "Sofía Méndez",
    comment: "Perfect for special occasions. The quality of the ingredients shines through in every bite. We'll be back soon!",
    rating: 4,
    avatar: "https://i.pravatar.cc/150?u=sofia"
    }
];

const Testimonials = () => {
    return (
    <section className="testimonials-section" id='testimonials'>
    <h2 className="testimonials-title">What our customers say</h2>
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