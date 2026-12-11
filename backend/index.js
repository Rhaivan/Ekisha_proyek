const express = require ('express');
const cors = require ('cors');
const helmet = require ('helmet');
const cookieParser = require ('cookie-parser');
const rateLimit = require ('express-rate-limit');
const pool = require ('./src/config/db,js');
require('dotenv').config()

const app = express()
const PORT = process.env.PORT || 3018;  

// middleware keamanan & parsing
app.use(helmet())
app.use(cors({origin: 'http://localhost:5173', credentials: true}))
app.use(express.json())
app.use(cookieParser())

// rate limiter
const limiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 menit
    max: 5, // maksimal request per IP adress 5
})

//cek koneksi database
app.get('/api/health', async (req, res) => {
    try{
        const result = await pool.query('SELECT NOW()');
        res.json({ status: 'OK', time: result.rows[0].now })
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
})

app.listen(PORT, () => {
    console.log(`Server berjalan di port ${PORT}`)
})