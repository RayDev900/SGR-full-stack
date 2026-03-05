import bcrypt from 'bcrypt';
import generateToken from "../../utils/generatetoken.js"
import pool from "../../Config/db.js"

const login = async (req, res) => {
    try{
        const { user_name, password } = req.body;
        const result = await pool.query('SELECT * FROM users WHERE user_name = $1', [user_name]);
        const user = result.rows[0];
        if(!user){
            return res.status(401).json({ message: 'Invalid user name or password' });
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if(!isPasswordValid){
            return res.status(401).json({ message: 'Invalid user name or password' });
        }
        const token = generateToken(user.id, user.rol_id);
        res.json({ token });
    }
    catch(error){
        console.error(error);
        res.status(500).json({ message: 'Error logging in' });
    }
}

const register = async (req, res) => {
    try{
        const { user_name, email, password } = req.body;
        if (!user_name || !email || !password) {
            return res.status(400).json({ mensaje: "Faltan datos" });
        }

        const exist = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if(exist.rowCount > 0){
            return res.status(400).json({ message: 'User already exists' });
        }

        const roles = await pool.query('SELECT id FROM "roles" WHERE rol_name = $1', ['user']);
        if(roles.rowCount === 0){
            return res.status(500).json({ message: 'Default role not found' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await pool.query('INSERT INTO users (user_name, email, password, rol_id) VALUES ($1, $2, $3, $4) RETURNING id', [user_name, email, hashedPassword, roles.rows[0].id]);
        const userId = result.rows[0].id;
        const token = generateToken(userId);
        res.status(201).json({ token })
    }
    catch(error){
    console.error("REGISTER ERROR 👉", error);
    res.status(500).json({ message: error.message });
    }
}

export default {login , register}