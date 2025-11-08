const express = require('express');
const mysql = require('mysql2'); 
const cors = require('cors');
const app = express();
const port = 3001;

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'nusantara_flix'
}).promise(); // Mengaktifkan promise untuk penggunaan async/await

app.use(cors()); 
app.use(express.json());
app.use(express.static(__dirname)); // Untuk mengakses file static (HTML, CSS, JS)

// Root path handler
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

// =======================================================
// === 1. READ (GET) =====================================
// =======================================================

// GET /api/films: Mengambil SEMUA film
app.get('/api/films', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM films');
        res.status(200).json(rows); // 'rows' berisi data dari tabel
    } catch (error) {
        res.status(500).json({ message: 'Kesalahan Server' });
    }
});

// GET /api/films/:id_media: Mengambil film berdasarkan ID
app.get('/api/films/:id_media', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM films WHERE id_media = ?', [req.params.id_media]);
        if (rows.length > 0) {
            res.status(200).json(rows[0]);
        } else {
            res.status(404).json({ message: 'Film tidak ditemukan' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Kesalahan Server' });
    }
});

// =======================================================
// === 2. CREATE (POST) ==================================
// =======================================================

// POST /api/films: Membuat film baru
app.post('/api/films', async (req, res) => {
    const { judul, tahun_rilis } = req.body;
    if (!judul || !tahun_rilis) {
        return res.status(400).json({ message: 'judul dan tahun_rilis harus diisi' });
    }
    try {
        const sql = 'INSERT INTO films (judul, tahun_rilis, genre) VALUES (?, ?)';
        const [result] = await db.query(sql, [judul, tahun_rilis]);
        const newfilmId_media = result.insertId;
        const newfilm = { id: newfilmId_media, judul, tahun_rilis };
        res.status(201).json(newfilm);
    } catch (error) {
        res.status(500).json({ message: 'Kesalahan Server' });
    }
});

// =======================================================
// === 3. UPDATE (PUT) ===================================
// =======================================================

// PUT /api/films/:id_media: Memperbarui seluruh film
app.put('/api/films/:id_media', async (req, res) => {
    const id_media = req.params.id_media;
    const { judul, tahun_rilis } = req.body;
    if (!judul || !tahun_rilis) {
        return res.status(400).json({ message: 'Data tidak lengkap' });
    }
    try {
        const sql = 'UPDATE films SET judul = ?, tahun_rilis = ? WHERE id_media = ?';
        const [result] = await db.query(sql, [judul, tahun_rilis, id_media]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'film tidak ditemukan untuk diperbarui' });
        }
        const updatedfilm = { id_media: parseInt(id_media), judul, tahun_rilis, genre };
        res.status(200).json(updatedfilm);
    } catch (error) {
        res.status(500).json({ message: 'Kesalahan Server' });
    }
});

// =======================================================
// === 4. DELETE (DELETE) ================================
// =======================================================

// DELETE /api/films/:id_media: Menghapus film
app.delete('/api/films/:id_media', async (req, res) => {
    const id_media = req.params.id_media;
    try {
        const [result] = await db.query('DELETE FROM films WHERE id_media = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'film tidak ditemukan untuk dihapus' });
        }
        res.status(204).send(); // No Content
    } catch (error) {
        res.status(500).json({ message: 'Kesalahan Server' });
    }
});

// =======================================================
// === SERVER ============================================
// =======================================================

app.listen(port, () => {
    console.log(`Server berjalan di http://localhost:${port}`);
});
