const decodeToken = (token) => {
    try {
        const base64 = token.split('.')[1]
        return JSON.parse(atob(base64))
    } catch {
        return null
    }
}

export const isAdmin = () => {
    const token = localStorage.getItem('token')
    if (!token) return false
    const decoded = decodeToken(token)
    return decoded?.id_rol === 1
}

export const isEmployee = () => {
    const token = localStorage.getItem('token')
    if (!token) return false
    const decoded = decodeToken(token)
    return decoded?.id_rol === 2
}

export const getRol = () => {
    const token = localStorage.getItem('token')
    if (!token) return null
    const decoded = decodeToken(token)
    return decoded?.id_rol
}

export const getUserId = () => {
    const token = localStorage.getItem('token')
    if (!token) return null
    const decoded = decodeToken(token)
    return decoded?.id
}

export const getUserName = () => {
    const token = localStorage.getItem('token')
    if (!token) return null
    const decoded = decodeToken(token)
    return decoded?.user_name || null
}