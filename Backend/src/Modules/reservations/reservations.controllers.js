import reservationsModel from './reservations.model.js';

const checkAvailability = async (req, res) => {
    try{
        const { area_id, fecha, hora_inicio, hora_fin } = req.body;
        if(!area_id || !fecha || !hora_inicio || !hora_fin){
            return res.status(400).json({ message: 'Missing required data' });
        }
        if(hora_fin <= hora_inicio){
            return res.status(400).json({ message: 'the end time must be after the start time' });
        }

        const available = await reservationsModel.checkAvailability(area_id, fecha, hora_inicio, hora_fin);
        if(!available){
            return res.status(200).json({ message: 'The area is not available at the specified time' });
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
        const { area_id, nombre_cliente, contacto_cliente, fecha, hora_inicio, hora_fin} =
        req.body;
        if(!area_id || !nombre_cliente || !contacto_cliente || !fecha || !hora_inicio || !hora_fin){
            return res.status(400).json({ message: 'Missing required data' });
        }

        const reservation = await reservationsModel.createReservation({
            user_id: req.user.id,
            area_id,
            nombre_cliente,
            contacto_cliente,
            fecha,
            hora_inicio,
            hora_fin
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