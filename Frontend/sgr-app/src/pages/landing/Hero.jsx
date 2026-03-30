import './hero.css'
import heroImg from '../../assets/hero-section-circle.webp'

function Hero(){
    const scrollToBooking = () => {
        document.getElementById('booking').scrollIntoView({ behavior: 'smooth' })
    }

    return(
        <section className="hero-section">
            <div className="hero-content">
                <h3>Welcome!</h3>
                <h2>The best restaurant around the world</h2>
                <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Exercitationem obcaecati accusamus architecto, ullam quae nemo beatae voluptates aspernatur omnis reiciendis, cupiditate repellat, magni ex dicta quidem temporibus laudantium fugiat! Rem!</p>
                <button className="btn1" onClick={scrollToBooking}>Book now</button>
            </div>
            <div className="circle-image">
                <img src={heroImg} alt="restaurant" />
            </div>
        </section>
    )
}

export default Hero