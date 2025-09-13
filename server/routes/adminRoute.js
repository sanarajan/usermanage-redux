const express = require('express');
const {Adminverify} =require('../Middleware/auth.js');
const { login,users,updateUser,deleteUser,createUser } = require('../Controllers/AdminController'); // Using require instead of import

const Router = express.Router();
Router.post('/login', login);
Router.get('/users',Adminverify, users);
Router.put('/updateUser',Adminverify, updateUser);
Router.delete('/deleteUser/:id',Adminverify, deleteUser);
Router.post('/createUser',Adminverify, createUser);



module.exports=Router