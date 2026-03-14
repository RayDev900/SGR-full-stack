import { PiWineBold } from 'react-icons/pi' 
import { GiCook } from 'react-icons/gi'         
import { MdTableRestaurant } from 'react-icons/md'  
import { GiCupcake } from 'react-icons/gi'  // Dessert Ceremony
import mainFood from '../../assets/main-food.jpg'
import pasta from '../../assets/pasta.png'
import wine from '../../assets/wine.jpg' 
import './services.css'   


function Services() {
    return (
        <section className="services-section">
            <h2 className='section-title'>Our Services</h2>
            <div className="services-content">
                <div className='services-images'>
                    <div className='img-main'>
                        <img src={mainFood} alt="Main food" />
                    </div>
                    <div className='small-img small-img-top'>
                        <img src={pasta} alt="Pasta" />
                    </div>
                    <div className='small-img small-img-bottom'>
                        <img src={wine} alt="Wine" />
                    </div>
                </div>
                <div className="card-services-grid">
                    <div className="card-services">
                        <div className='card-services-header'>
                            <span><PiWineBold size={40} color="#E5C98B" /></span>
                            <h3>Maridaje</h3>
                        </div>
                        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec vel sapien eget nunc bibendum.</p>
                    </div>
                    <div className="card-services">
                        <div className='card-services-header'>
                            <span><GiCook size={40} color="#E5C98B"/></span>
                            <h3>Show cooking</h3>
                        </div>
                        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec vel sapien eget nunc bibendum.</p>
                    </div>
                    <div className="card-services">
                        <div className='card-services-header'>
                            <span><MdTableRestaurant size={40} color="#E5C98B"/></span>
                            <h3>Chef's table</h3>
                        </div>
                        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec vel sapien eget nunc bibendum.</p>
                    </div>
                    <div className="card-services">
                        <div className='card-services-header'>
                            <span><GiCupcake size={40} color="#E5C98B" /></span>
                            <h3>Dessert ceremony</h3>
                        </div>
                        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec vel sapien eget nunc bibendum.</p>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default Services