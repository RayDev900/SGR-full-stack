const BASE_URL = 'http://localhost:4000/tables'
const getToken = () => localStorage.getItem('token')

export const getTablesByArea = (area_id) =>
    fetch(`${BASE_URL}/${area_id}`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    })

export const createTable = (data) =>
    fetch(`${BASE_URL}/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(data)
    })

export const updateTable = (id, data) =>
    fetch(`${BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(data)
    })

export const toggleTable = (id) =>
    fetch(`${BASE_URL}/${id}/toggle`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${getToken()}` }
    })

export const deleteTable = (id) =>
    fetch(`${BASE_URL}/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}` }
    })