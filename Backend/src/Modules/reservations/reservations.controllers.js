import reservationsModel from './reservations.model.js';

const checkAvailability = async (req, res) => {
    try{
        const { area_id, fecha, cantidad_personas ,hora_inicio, hora_fin } = req.body;
        if(!area_id || !fecha || !cantidad_personas || !hora_inicio || !hora_fin){
            return res.status(400).json({ message: 'Missing required data' });
        }
        if(hora_fin <= hora_inicio){
            return res.status(400).json({ message: 'the end time must be after the start time' });
        }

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
        const { area_id, fecha } = req.query
        if (!area_id || !fecha) {
            return res.status(400).json({ message: 'Missing area_id or fecha' })
        }

        const slots = await reservationsModel.getAvailableSlots(area_id, fecha)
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
        res.status(500).json({ message: err.message });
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