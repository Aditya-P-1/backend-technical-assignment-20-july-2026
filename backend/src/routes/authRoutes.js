'use strict';

const express = require('express');
const authController = require('../controllers/authController');
const validate = require('../middleware/validate');
const { loginSchema } = require('../validators/schemas');

const router = express.Router();

// POST /auth/login
router.post('/login', validate(loginSchema, 'body'), authController.login);

module.exports = router;
