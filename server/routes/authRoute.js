const express = require('express');
const { register, login,getUserInfo,editUser } = require('../Controllers/AuthController'); // Using require instead of import
const {verifyToken} = require('../Middleware/auth.js');
const Router = express.Router();

// Register route
Router.post('/register', register);

// Login route
Router.post('/login', login);
Router.get('/profile', verifyToken,getUserInfo);
Router.post('/editUser', verifyToken,editUser);


module.exports = Router; // Export using module.exports
