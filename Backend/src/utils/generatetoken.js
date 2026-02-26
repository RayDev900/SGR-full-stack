import jwt from "jsonwebtoken"

const generateToken = (req, res, next) => {
    const payload = {
        id : user.id,
        id_rol: user.rol_id
    }
    const token = jwt.sign(payload,  process.env.JWT_SECRET_KEY, {expiresIn: process.env.JWT_EXPIRES})
    return token
    next()    
}

export default generateToken