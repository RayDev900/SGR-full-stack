import pool from "../Config/db.js";


const authorize = (permissions) => {
    const requiredPermissions = Array.isArray(permissions)
    ? permissions
    : [permissions];
    return async (req, res, next) => {
        try{
            const user = req.user;
            if(!user){
                return res.status(401).json({
                    mensaje : "no autenticado"
                })
            }
        const rolResult = await pool.query('SELECT * FROM roles WHERE id = $1', [user.id]);
        const rolID = rolResult.rows[0]?.id_rol;
        if(!rolID){
            return res.status(403).json({mensaje : "rol no encontrado"})
        }
        const permissionsResult = await pool.query(`
        SELECT 1 FROM role_permissions rp JOIN permissions p ON rp.permission_id = p.id WHERE rp.role_id = $1 AND p.name = $2`, [rolID, requiredPermissions])
        if(permissionsResult.rowCount === 0){
            return res.status(403).json({
                mensaje : "no autorizado"
            })
        }
        next()
        }
        catch(error){
            console.error("Error en autorización:", error);
            return res.status(500).json({
                mensaje : "error en el servidor"
            })
        }
    }
}

export default authorize