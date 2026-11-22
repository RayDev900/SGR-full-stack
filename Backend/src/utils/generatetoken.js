import jwt from "jsonwebtoken"

const generateToken = (id, id_rol ) => {
    const payload = {
        id : id,
        id_rol: id_rol
    }
    const token = jwt.sign(payload, process.env.JWT_SECRET_KEY, { expiresIn: process.env.JWT_EXPIRES || "2h" })
    return token   
}

export default generateToken