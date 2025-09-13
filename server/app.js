const express = require('express');
const dotenv = require('dotenv');
const authRoute = require('./routes/authRoute');
const adminRoute = require('./routes/adminRoute'); //
const connectDB = require('./config/db');
const cors =require('cors');
const cookieParser =require('cookie-parser')
dotenv.config();
connectDB();
const app = express();
app.use(cors({
    origin: 'http://localhost:5173', 
    credentials: true,  // Allow cookies (like JWT tokens) to be sent
  }));
  app.use(cookieParser());

// Middleware to parse JSON
app.use(express.json()); // Add this line to parse JSON bodies

// Use the auth route
app.use('/auth', authRoute);
app.use('/admin', adminRoute);

app.get('/', (req, res) => {
    res.send('Hello World');
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});
