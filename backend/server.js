const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

require('./config/db');

const authRoutes = require('./routes/authRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const novelRoutes = require('./routes/novelRoutes');
const chapterRoutes = require('./routes/chapterRoutes');
const genreRoutes = require('./routes/genreRoutes');
const commentRoutes = require('./routes/commentRoutes');
const userLibraryRoutes = require('./routes/userLibraryRoutes');
const userRoutes = require('./routes/userRoutes');
const app = express();

// Tự động tạo thư mục uploads nếu chưa có
const uploadDirs = ['uploads/covers', 'uploads/illustrations', 'uploads/avatars', 'uploads/banners'];
uploadDirs.forEach(dir => {
    const fullPath = path.join(__dirname, dir);
    if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
    }
});

app.use(cors());
app.use(express.json({ limit: '10mb' })); // Hỗ trợ chương dài

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/novels', novelRoutes);
app.use('/api/chapters', chapterRoutes);
app.use('/api/genres', genreRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/library', userLibraryRoutes);
app.use('/api/users', userRoutes);
app.get('/', (req, res) => {
    res.send('Light Novel API đang chạy!');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
});