import Navbar from './components/Navbar'
import Hero from './pages/landing/Hero'
import Services from './pages/landing/Services'
import Areas from './pages/landing/Areas'
import Testimonials from './pages/landing/Testimonials'
import Booking from './pages/landing/Booking'
import Footer from './pages/landing/Footer'
import './index.css'

function App() {

  return (
    <>
      <Navbar />
      <Hero/>
      <Services/>
      <Areas/>
      <Booking/>
      <Testimonials/>
      <Footer/>
    </>

  )
}

export default App
