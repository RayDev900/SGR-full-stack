const API_URL = import.meta.env.VITE_API_URL;
const BASE_URL = `${API_URL}/users`;

const getToken = () => localStorage.getItem('token');

export const getMyProfile = () =>
    fetch(`${BASE_URL}/me`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    });

export const updateUserPhoto = (id, file) => {
    const formData = new FormData()
    formData.append('photo', file)
    return fetch(`${BASE_URL}/${id}/photo`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${getToken()}` },
        body: formData
    });
};

export const deleteUserPhoto = (id) =>
    fetch(`${BASE_URL}/${id}/photo`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}` }
    });

export const getAllUsers = () =>
    fetch(`${BASE_URL}/`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    });

export const getAllRoles = () =>
    fetch(`${BASE_URL}/roles`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    });

export const createUser = (data) =>
    fetch(`${BASE_URL}/create-user`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(data)
    });

export const toggleUserStatus = (id) =>
    fetch(`${BASE_URL}/${id}/toggle`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${getToken()}` }
    });

export const updateUserRole = (id, rol_id) =>
    fetch(`${BASE_URL}/${id}/role`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify({ rol_id })
    });

export const getUserReservations = (id) =>
    fetch(`${BASE_URL}/${id}/reservations`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
    });