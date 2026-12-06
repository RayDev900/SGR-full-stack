// Decodifica el payload del JWT (base64url -> base64, con padding).
const decodeToken = (token) => {
    try {
        const base64 = token.split('.')[1]
            .replace(/-/g, '+')
            .replace(/_/g, '/')
        const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
        return JSON.parse(atob(padded))
    } catch {
        return null
    }
}

const readToken = () => {
    const token = localStorage.getItem('token')
    if (!token) return null
    const decoded = decodeToken(token)
    // Un token sin exp o expirado no cuenta como sesion valida.
    if (!decoded?.exp || decoded.exp * 1000 <= Date.now()) return null
    return decoded
}

export const isTokenValid = () => Boolean(readToken())

export const isAdmin = () => readToken()?.id_rol === 1

export const isEmployee = () => readToken()?.id_rol === 2

export const getRol = () => readToken()?.id_rol ?? null

export const getUserId = () => readToken()?.id ?? null

export const getUserName = () => readToken()?.user_name ?? null
