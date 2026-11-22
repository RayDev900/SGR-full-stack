import bcrypt from 'bcrypt'
import generateToken from '../../utils/generatetoken.js'
import pool from '../../Config/db.js'

const login = async (req, res) => {
    try {
        const { user_name, password } = req.body || {}
        if (!user_name || !password) {
            return res.status(400).json({ message: 'Username and password are required' })
        }

        const result = await pool.query('SELECT * FROM users WHERE user_name = $1', [user_name])
        const user = result.rows[0]
        if (!user || !user.activo) {
            return res.status(401).json({ message: 'Invalid user name or password' })
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid user name or password' })
        }

        const token = generateToken(user.id, user.rol_id)
        res.json({ token })
    } catch (error) {
        console.error('LOGIN ERROR:', error)
        res.status(500).json({ message: 'Error logging in' })
    }
}

const register = async (req, res) => {
    try {
        const { user_name, email, password } = req.body || {}
        if (!user_name || !email || !password) {
            return res.status(400).json({ message: 'Faltan datos' })
        }
        if (password.length < 8) {
            return res.status(400).json({ message: 'Password must be at least 8 characters' })
        }

        const exist = await pool.query(
            'SELECT 1 FROM users WHERE email = $1 OR user_name = $2',
            [email, user_name]
        )
        if (exist.rowCount > 0) {
            return res.status(400).json({ message: 'User already exists' })
        }

        const roles = await pool.query('SELECT id FROM roles WHERE rol_name = $1', ['user'])
        if (roles.rowCount === 0) {
            return res.status(500).json({ message: 'Default role not found' })
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        const result = await pool.query(
            'INSERT INTO users (user_name, email, password, rol_id) VALUES ($1, $2, $3, $4) RETURNING id, rol_id',
            [user_name, email, hashedPassword, roles.rows[0].id]
        )
        const { id, rol_id } = result.rows[0]
        res.status(201).json({ token: generateToken(id, rol_id) })
    } catch (error) {
        console.error('REGISTER ERROR:', error)
        res.status(500).json({ message: 'Error registering user' })
    }
}

export default { login, register }
