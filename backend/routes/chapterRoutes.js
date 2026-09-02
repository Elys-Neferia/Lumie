const express = require('express');
const db = require('../config/db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Đọc nội dung 1 chương (+ tự tìm ID chương trước & chương sau) - Công khai
router.get('/:id', async (req, res) => {
    const chapterId = req.params.id;
    try {
        const [rows] = await db.query(
            `SELECT c.*, v.title AS volume_title, v.volume_number, n.id AS novel_id, n.title AS novel_title
             FROM chapters c
             JOIN volumes v ON c.volume_id = v.id
             JOIN novels n ON v.novel_id = n.id
             WHERE c.id = ?`,
            [chapterId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Không tìm thấy chương.' });
        }

        const chapter = rows[0];
        // Tăng lượt xem cho bộ truyện
        await db.query(
            'UPDATE novels SET views = COALESCE(views, 0) + 1 WHERE id = ?',
            [chapter.novel_id]
        );

        const [allChapters] = await db.query(
            `SELECT c.id
             FROM chapters c
             JOIN volumes v ON c.volume_id = v.id
             WHERE v.novel_id = ?
             ORDER BY v.volume_number ASC, c.chapter_number ASC`,
            [chapter.novel_id]
        );

        const currentIndex = allChapters.findIndex(item => item.id === Number(chapterId));
        const prevChapterId = currentIndex > 0 ? allChapters[currentIndex - 1].id : null;
        const nextChapterId = currentIndex < allChapters.length - 1 ? allChapters[currentIndex + 1].id : null;

        res.json({
            ...chapter,
            prevChapterId,
            nextChapterId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi tải chương.' });
    }
});

// Đăng chương mới - Chỉ chủ sở hữu truyện
router.post('/', authMiddleware, async (req, res) => {
    const { volume_id, title, chapter_number, content } = req.body;

    if (!volume_id || chapter_number === undefined || !content) {
        return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin chương.' });
    }

    try {
        const [vols] = await db.query(
            `SELECT v.novel_id, n.user_id
             FROM volumes v
             JOIN novels n ON v.novel_id = n.id
             WHERE v.id = ?`,
            [volume_id]
        );

        if (vols.length === 0) return res.status(404).json({ message: 'Không tìm thấy tập này.' });
        if (vols[0].user_id !== req.user.id) {
            return res.status(403).json({ message: 'Bạn không có quyền đăng chương vào truyện này.' });
        }

        const [result] = await db.query(
            'INSERT INTO chapters (volume_id, title, chapter_number, content) VALUES (?, ?, ?, ?)',
            [volume_id, title ? title.trim() : '', chapter_number, content]
        );

        await db.query('UPDATE novels SET updated_at = CURRENT_TIMESTAMP WHERE id = ?', [vols[0].novel_id]);

        res.status(201).json({
            message: 'Đăng chương thành công!',
            chapterId: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi đăng chương.' });
    }
});

// Sửa chương - Chỉ chủ sở hữu
router.put('/:id', authMiddleware, async (req, res) => {
    const chapterId = req.params.id;
    const { title, chapter_number, content } = req.body;

    try {
        const [rows] = await db.query(
            `SELECT n.user_id
             FROM chapters c
             JOIN volumes v ON c.volume_id = v.id
             JOIN novels n ON v.novel_id = n.id
             WHERE c.id = ?`,
            [chapterId]
        );

        if (rows.length === 0) return res.status(404).json({ message: 'Không tìm thấy chương.' });
        if (rows[0].user_id !== req.user.id) {
            return res.status(403).json({ message: 'Bạn không có quyền sửa chương này.' });
        }

        await db.query(
            'UPDATE chapters SET title = ?, chapter_number = ?, content = ? WHERE id = ?',
            [title ? title.trim() : '', chapter_number, content, chapterId]
        );

        res.json({ message: 'Cập nhật chương thành công!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi sửa chương.' });
    }
});

router.delete('/:id', authMiddleware, async (req, res) => {
    const chapterId = req.params.id;

    try {
        const [rows] = await db.query(
            `SELECT n.user_id
             FROM chapters c
             JOIN volumes v ON c.volume_id = v.id
             JOIN novels n ON v.novel_id = n.id
             WHERE c.id = ?`,
            [chapterId]
        );

        if (rows.length === 0) return res.status(404).json({ message: 'Không tìm thấy chương.' });
        if (rows[0].user_id !== req.user.id) {
            return res.status(403).json({ message: 'Bạn không có quyền xóa chương này.' });
        }

        await db.query('DELETE FROM chapters WHERE id = ?', [chapterId]);
        res.json({ message: 'Đã xóa chương.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lỗi server khi xóa chương.' });
    }
});

module.exports = router;