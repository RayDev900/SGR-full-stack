import { useRef } from 'react' // 1. Importamos useRef
import { MdArrowBackIos, MdArrowForwardIos } from 'react-icons/md'
import AreasCard from '../../components/AreasCard'
import salon from '../../assets/salon_principal.jpg'
import vip from '../../assets/area vip.jpg'
import terraza from '../../assets/terraza-area.jpg'
import bar from '../../assets/bar-area.jpg'
import privado from '../../assets/salonPV-area.jpg'
import eventos from '../../assets/eventos-area.jpg'
import './areas.css'

const areas = [
    { id: 1, name: "Main hall", description: "Lorem ipsum dolor sit amet...", image: salon },
    { id: 2, name: "VIP area", description: "Lorem ipsum dolor sit amet...", image: vip },
    { id: 3, name: "outdoor terrace", description: "Lorem ipsum dolor sit amet...", image: terraza },
    { id: 4, name: "Bar/Lounge", description: "Lorem ipsum dolor sit amet...", image: bar },
    { id: 5, name: "Private room", description: "Lorem ipsum dolor sit amet...", image: privado },
    { id: 6, name: "Restaurant event hall", description: "Lorem ipsum dolor sit amet...", image: eventos }
]

function Areas() {
    const sliderRef = useRef(null);

    const scroll = (direction) => {
        if (sliderRef.current) {
            const { current } = sliderRef;
            const scrollAmount = 350; 
            
            if (direction === 'left') {
                current.scrollLeft -= scrollAmount;
            } else {
                current.scrollLeft += scrollAmount;
            }
        }
    };

    return (
        <section className="section-areas" id='areas'>
            <div className="area-header">
                <h2>Our Areas</h2>
            </div>
            <div className="area-slider">
                <button className="arrow left" onClick={() => scroll('left')}>
                    <MdArrowBackIos size={30} />
                </button>
                
                <div className="area-cards" ref={sliderRef}>
                    {areas.map(area => (
                        <AreasCard key={area.id} area={area} />
                    ))}
                </div>

                <button className="arrow right" onClick={() => scroll('right')}>
                    <MdArrowForwardIos size={30} />
                </button>
            </div>
        </section>
    )
}

export default Areas