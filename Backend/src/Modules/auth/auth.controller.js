import bcrypt from 'bcrypt';
import generateToken from "../../utils/generatetoken.js"
import pool from "../../Config/db.js"

const login = async (req, res) => {
    try{
        const { email, password } = req.body;
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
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

    }
}

export default {login}