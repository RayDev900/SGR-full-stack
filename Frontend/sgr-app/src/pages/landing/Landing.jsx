import Navbar from '../../components/Navbar'
import Hero from './Hero'
import Services from './Services'
import Areas from './Areas'
import Testimonials from './Testimonials'
import Booking from './Booking'
import Footer from './Footer'
import Modal from '../../components/WelcomeModal'

const Landing = () => {
    return (
        <>
            <Modal/>
            <Navbar />
            <Hero />
            <Services />
            <Areas />
            <Booking />
            <Testimonials />
            <Footer />
        </>
    )
}

export default Landing
