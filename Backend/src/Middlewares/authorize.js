// Control de acceso por rol usando el id_rol firmado en el JWT.
// Roles: 1 = admin, 2 = employee, 3 = user.

const ROLE_IDS = {
    admin: 1,
    employee: 2,
    user: 3,
}

const authorize = (...roles) => {
    const allowed = roles.map((role) =>
        typeof role === 'number' ? role : ROLE_IDS[role]
    ).filter(Boolean)

    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: 'No autenticado' })
        }
        if (!allowed.includes(req.user.id_rol)) {
            return res.status(403).json({ message: 'No autorizado' })
        }
        next()
    }
}

export { ROLE_IDS }
export default authorize
