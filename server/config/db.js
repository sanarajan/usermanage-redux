const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL, {
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 30000,
        });
        console.log('Database connected successfully');
    } catch (err) {
        console.error(`Database connection error: ${err.message}`);
        process.exit(1); 
    }
};

module.exports = connectDB;
