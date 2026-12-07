import reservationsModel from './reservations.model.js';

const MIN_DURATION_MINUTES = 60

const todayISO = () => {
    const d = new Date()
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const toMinutes = (time) => {
    const [hours, minutes] = String(time).split(':').map(Number)
    return hours * 60 + minutes
}

// Devuelve un mensaje de error o null cuando el rango es valido.
const validateWindow = (fecha, hora_inicio, hora_fin) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || fecha < todayISO()) {
        return 'The date must be today or later'
    }
    const duration = toMinutes(hora_fin) - toMinutes(hora_inicio)
    if (!Number.isFinite(duration) || duration < MIN_DURATION_MINUTES) {
        return 'Minimum reservation duration is 1 hour'
    }
    if (duration > 24 * 60) return 'The duration must be less than 24 hours'
    return null
}

const checkAvailability = async (req, res) => {
    try{
        const { area_id, fecha, cantidad_personas ,hora_inicio, hora_fin } = req.body;
        if(!area_id || !fecha || !cantidad_personas || !hora_inicio || !hora_fin){
            return res.status(400).json({ message: 'Missing required data' });
        }
        const windowError = validateWindow(fecha, hora_inicio, hora_fin)
        if (windowError) return res.status(400).json({ message: windowError })

        const available = await reservationsModel.checkAvailability(area_id, fecha, cantidad_personas, hora_inicio, hora_fin);
        if(!available){
            return res.status(409).json({ message: 'The area is not available at the specified time' });
        }
        res.status(200).json({ message: 'The area is available at the specified time' });
        }
    catch(error){
        console.error(error);
        return res.status(500).json({ message: 'Error checking availability' });
    }
}

const createReservation = async (req, res) => {
    try{
        const { area_id, nombre_cliente, contacto_cliente, fecha, hora_inicio, hora_fin, cantidad_personas } =
        req.body;
        if(!area_id || !nombre_cliente || !contacto_cliente || !fecha || !hora_inicio || !hora_fin || !cantidad_personas){
            return res.status(400).json({ message: 'Missing required data' });
        }
        const windowError = validateWindow(fecha, hora_inicio, hora_fin)
        if (windowError) return res.status(400).json({ message: windowError })

        const reservation = await reservationsModel.createReservation({
            user_id: req.user.id,
            area_id,
            nombre_cliente,
            contacto_cliente,
            fecha,
            hora_inicio,
            hora_fin,
            cantidad_personas 
        });
        if(!reservation){
            return res.status(400).json({ message: 'Failed to create reservation' });
        }

        res.status(201).json({ message: 'Reservation created successfully', reservation });
    }
    catch(error){
        console.error(error);
        if (error.message === 'No available mesas for the selected criteria') {
            return res.status(409).json({ message: 'No table available for that time and area' })
        }
        return res.status(500).json({ message: 'Error creating reservation' });
    }
}

const getOccupiedSlots = async (req, res) => {
    try{
        const { area_id, fecha } = req.query;
        if(!area_id || !fecha){
            return res.status(400).json({ message: 'Missing required data' });
        }

        const occupiedSlots = await reservationsModel.getOccupiedSlots(area_id, fecha);
        res.status(200).json({ occupiedSlots });
    }
    catch(error){
        console.error(error);
        return res.status(500).json({ message: 'Error fetching occupied slots' });
    }
} 

const getAvailableSlots = async (req, res) => {
    try {
        const { area_id, fecha, cantidad_personas } = req.query
        if (!area_id || !fecha) {
            return res.status(400).json({ message: 'Missing area_id or fecha' })
        }

        const people = Math.max(1, Number(cantidad_personas) || 1)
        const slots = await reservationsModel.getAvailableSlots(area_id, fecha, people)
        res.status(200).json({ slots })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error getting available slots' })
    }
}

const getAllReservations = async (req, res) => {
    try{
        const allReservations = await reservationsModel.getAllReservations();
        res.status(200).json({ allReservations });
    }
    catch(error){
        console.log(error)
        return res.status(500).json({ message: 'Error fetching reservations' });
    }
}

const getMyReservations = async (req, res) => {
    try{
        const myReservations = await reservationsModel.getMyReservations(req.user.id);
        res.status(200).json({ myReservations });
    }
    catch(error){
        console.log(error)
        return res.status(500).json({ message: 'Error fetching my reservations' });
    }
}

const getReservationById = async (req, res) => {
    try{
        const { id } = req.params;
        if(!id){
            return res.status(400).json({ message: 'Missing reservation ID' });
        }
        const reservation = await reservationsModel.getReservationById(id);
        if(!reservation){
            return res.status(404).json({ message: 'Reservation not found' });
        }
        res.status(200).json({ reservation });
    }
    catch(error){
        console.log(error)
        return res.status(500).json({ message: 'Error fetching reservation' });
    }
}

const cancelReservation = async (req, res) => {
    try {
        const existing = await reservationsModel.getReservationById(req.params.id);
        if (!existing) {
            return res.status(404).json({ message: 'Reserva no encontrada' });
        }
        const isStaff = req.user.id_rol === 1 || req.user.id_rol === 2;
        if (!isStaff && existing.user_id !== req.user.id) {
            return res.status(403).json({ message: 'No autorizado' });
        }

        const reservation = await reservationsModel.cancelReservation(req.params.id);
        if (!reservation) {
            return res.status(404).json({ message: 'Reserva no encontrada' });
        }
        res.json({ message: 'Reserva cancelada exitosamente', reservation });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error al cancelar la reserva' });
    }
};

const getAllAreas = async (req, res) => {
    try {
        const areas = await reservationsModel.getAllAreas();
        res.status(200).json({ areas });
    } 
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching areas' });
    }
}

const updateReservationStatus = async (req, res) => {
    try {
        const { status } = req.body
        if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' })
        }
        const reservation = await reservationsModel.updateReservationStatus(req.params.id, status)
        if (!reservation) return res.status(404).json({ message: 'Reservation not found' })
        res.status(200).json({ message: 'Status updated', reservation })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Error updating status' })
    }
}

export default {
    checkAvailability,
    createReservation,
    getOccupiedSlots,
    getAvailableSlots,
    getAllReservations,
    getMyReservations,
    getReservationById,
    cancelReservation,
    getAllAreas,
    updateReservationStatus
}