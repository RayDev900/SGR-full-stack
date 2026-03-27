const BASE_URL = 'http://localhost:4000/reservations'
const getToken = () => localStorage.getItem('token')

export const getAreas = () =>
    fetch(`${BASE_URL}/areas`)

export const checkAvailability = (formData) =>
    fetch(`${BASE_URL}/check-availability`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(formData)
    })

export const createReservation = (formData) =>
    fetch(`${BASE_URL}/create`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(formData)
    })


export const updateReservationStatus = (id, status) =>
    fetch(`${BASE_URL}/${id}/status`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify({ status })
    })

export const getAvailableSlots = (area_id, fecha) =>
    fetch(`${BASE_URL}/available-slots?area_id=${area_id}&fecha=${fecha}`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    })

export const getMyReservations = () =>
    fetch(`${BASE_URL}/my-reservations`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    })

export const cancelReservation = (id) =>
    fetch(`${BASE_URL}/${id}/cancel`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}` }
    })

export const getDashboardStats = () =>
    fetch(`http://localhost:4000/stats/dashboard`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    })

export const getAllReservations = () =>
    fetch(`${BASE_URL}/`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    })

export const getReservationsByDay = (filter) =>
    fetch(`http://localhost:4000/stats/reservations-by-day?filter=${filter}`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    })

export const getAreasDemand = () =>
    fetch(`http://localhost:4000/stats/areas-demand`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    })

export const getCancellationRate = () =>
    fetch(`http://localhost:4000/stats/cancellation-rate`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    })