const BASE_URL = `${import.meta.env.VITE_API_URL}/areas`;


const getToken = () => localStorage.getItem('token');

export const getAllAreas = () =>
    fetch(`${BASE_URL}/`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    });

export const createArea = (data) =>
    fetch(`${BASE_URL}/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(data)
    });

export const updateArea = (id, data) =>
    fetch(`${BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(data)
    });

export const toggleArea = (id) =>
    fetch(`${BASE_URL}/${id}/toggle`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${getToken()}` }
    });

export const deleteArea = (id) =>
    fetch(`${BASE_URL}/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}` }
    });