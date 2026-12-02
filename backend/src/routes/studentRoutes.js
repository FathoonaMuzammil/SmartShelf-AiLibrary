const express = require('express');
const router = express.Router();

const studentController = require('../controllers/studentController');
const reservationController = require('../controllers/studentReservationController');
const borrowingController = require('../controllers/studentBorrowingController');
const feedbackController = require('../controllers/feedbackController');
const dashboardController = require('../controllers/dashboardController');
const favouriteController = require('../controllers/studentFavouriteController');
const authenticateToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

// All student routes require a logged-in student
router.use(authenticateToken, authorizeRoles('student'));

// Subjects and topics for the filters
router.get('/filters', studentController.getFilters);

// Search and list books
router.get('/books', studentController.getBooks);

// Single book details
router.get('/books/:bookId', studentController.getBookById);

// Reservations
router.post('/reservations', reservationController.createReservation);
router.get('/reservations', reservationController.getMyReservations);
router.patch(
    '/reservations/:reservationId/cancel',
    reservationController.cancelReservation
);

// Borrowings (current loans and history)
router.get('/borrowings', borrowingController.getMyBorrowings);
router.patch(
    '/borrowings/:borrowingId/renew',
    borrowingController.renewBorrowing
);

// Ratings and reviews
router.get('/books/:bookId/feedback', feedbackController.getBookFeedback);
router.put(
    '/books/:bookId/topics/:topicId/feedback',
    feedbackController.saveFeedback
);

// Favourites
router.get('/favourites', favouriteController.getMyFavourites);
router.get('/favourites/ids', favouriteController.getMyFavouriteIds);
router.post('/favourites/:bookId', favouriteController.addFavourite);
router.delete('/favourites/:bookId', favouriteController.removeFavourite);

// Dashboard and notifications
router.get('/dashboard', dashboardController.getDashboard);
router.patch(
    '/notifications/read-all',
    dashboardController.markAllNotificationsRead
);

module.exports = router;
