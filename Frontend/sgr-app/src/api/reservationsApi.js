const API_URL = import.meta.env.VITE_API_URL;
const BASE_URL = `${API_URL}/reservations`;

const getToken = () => localStorage.getItem('token');

export const getAreas = () =>
    fetch(`${BASE_URL}/areas`);

export const checkAvailability = (formData) =>
    fetch(`${BASE_URL}/check-availability`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(formData)
    });

export const createReservation = (formData) =>
    fetch(`${BASE_URL}/create`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(formData)
    });

export const updateReservationStatus = (id, status) =>
    fetch(`${BASE_URL}/${id}/status`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify({ status })
    });

export const getAvailableSlots = (area_id, fecha, cantidad_personas) => {
    const params = new URLSearchParams({ area_id, fecha })
    if (cantidad_personas) params.set('cantidad_personas', cantidad_personas)
    return fetch(`${BASE_URL}/available-slots?${params}`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    })
}

export const getMyReservations = () =>
    fetch(`${BASE_URL}/my-reservations`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    });

export const cancelReservation = (id) =>
    fetch(`${BASE_URL}/${id}/cancel`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}` }
    });

export const getDashboardStats = () =>
    fetch(`${API_URL}/stats/dashboard`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    });

export const getAllReservations = () =>
    fetch(`${BASE_URL}/`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    });

export const getReservationsByDay = (filter) =>
    fetch(`${API_URL}/stats/reservations-by-day?filter=${filter}`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    });


export const getAreasDemand = () =>
    fetch(`${API_URL}/stats/areas-demand`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    });

export const getCancellationRate = () =>
    fetch(`${API_URL}/stats/cancellation-rate`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    });