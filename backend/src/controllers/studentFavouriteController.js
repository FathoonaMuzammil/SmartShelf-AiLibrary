const db = require('../config/db');

// ==========================================
// MY FAVOURITES (full list with book info)
// ==========================================

const getMyFavourites = async (req, res, next) => {
    try {
        const [rows] = await db.execute(
            `SELECT
                f.favourite_id,
                f.created_at AS saved_at,
                b.book_id,
                b.title,
                b.authors,
                b.isbn,
                b.description,
                b.cover_image_url,
                (SELECT COUNT(*)
                 FROM BookCopies c
                 WHERE c.book_id = b.book_id
                   AND c.status = 'available') AS available_copies
             FROM Favourites f
             JOIN Books b ON b.book_id = f.book_id
             WHERE f.user_id = ?
             ORDER BY f.created_at DESC, f.favourite_id DESC`,
            [req.user.userId]
        );

        return res.status(200).json({
            success: true,
            total: rows.length,
            favourites: rows
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// FAVOURITE BOOK IDS (for the heart button)
// ==========================================

const getMyFavouriteIds = async (req, res, next) => {
    try {
        const [rows] = await db.execute(
            'SELECT book_id FROM Favourites WHERE user_id = ?',
            [req.user.userId]
        );

        return res.status(200).json({
            success: true,
            book_ids: rows.map((row) => row.book_id)
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// ADD A FAVOURITE
// ==========================================

const addFavourite = async (req, res, next) => {
    try {
        const bookId = Number(req.params.bookId);

        if (!Number.isInteger(bookId) || bookId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid book ID.'
            });
        }

        const [books] = await db.execute(
            'SELECT book_id FROM Books WHERE book_id = ?',
            [bookId]
        );

        if (books.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Book not found.'
            });
        }

        // INSERT IGNORE: saving the same book twice does nothing
        await db.execute(
            'INSERT IGNORE INTO Favourites (user_id, book_id) VALUES (?, ?)',
            [req.user.userId, bookId]
        );

        return res.status(200).json({
            success: true,
            message: 'Book saved to your favourites.'
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// REMOVE A FAVOURITE
// ==========================================

const removeFavourite = async (req, res, next) => {
    try {
        const bookId = Number(req.params.bookId);

        if (!Number.isInteger(bookId) || bookId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid book ID.'
            });
        }

        await db.execute(
            'DELETE FROM Favourites WHERE user_id = ? AND book_id = ?',
            [req.user.userId, bookId]
        );

        return res.status(200).json({
            success: true,
            message: 'Book removed from your favourites.'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getMyFavourites,
    getMyFavouriteIds,
    addFavourite,
    removeFavourite
};