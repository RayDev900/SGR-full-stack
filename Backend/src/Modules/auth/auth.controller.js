import bcrypt from 'bcrypt';
import generateToken from "../../utils/generatetoken.js"
import pool from "../../Config/db.js"

const login = async (req, res) => {
    try{
        const { email, password } = req.body;
        const result = await pool.query('SELECT * FROM Users WHERE email = $1', [email]);
        const user = result.rows[0];
        if(!user){
            return res.status(401).json({ message: 'Invalid email or password' });
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if(!isPasswordValid){
            return res.status(401).json({ message: 'Invalid email or password' });
        }
        const token = generateToken(user.id);
        res.json({ token });
    }
    catch(error){
        console.error(error);
        res.status(500).json({ message: 'Error logging in' });
    }
}

const register = async (req, res) => {
    try{
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ mensaje: "Faltan datos" });
        }

        const exist = await pool.query('SELECT * FROM Users WHERE email = $1', [email]);
        if(exist.rowCount > 0){
            return res.status(400).json({ message: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await pool.query('INSERT INTO Users (email, password, rol_id) VALUES ($1, $2, $3) RETURNING id', [email, hashedPassword, 1]);
        const userId = result.rows[0].id;
        const token = generateToken(userId);
        res.status(201).json({ token })
    }
    catch(error){
        res.status(500).json({ message: 'Error registering user' });
    }
}

export default {login , register}