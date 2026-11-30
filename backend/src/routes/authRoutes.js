const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const authenticateToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

// Student registration
router.post('/register', authController.register);

// User login
router.post('/login', authController.login);

// Create staff accounts (Librarian and Admin)
router.post(
    '/staff',
    authenticateToken,
    authorizeRoles('librarian', 'admin'),
    authController.createStaffAccount
);

// View all registered users (Librarian and Admin)
router.get(
    '/users',
    authenticateToken,
    authorizeRoles('librarian', 'admin'),
    authController.getAllUsers
);

// Activate or deactivate user accounts (Librarian and Admin)
router.patch(
    '/users/:userId/status',
    authenticateToken,
    authorizeRoles('librarian', 'admin'),
    authController.updateUserStatus
);

module.exports = router;