const bcrypt = require('bcryptjs');
const User = require('../models/user');
const  createSecretToken  = require('../Utils/SecretToken'); // Using require instead of import
const jwt = require("jsonwebtoken");
exports.register = async (req, res) => {
    const { name, email, password, image } = req.body;

    try {
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ error: 'User already exists' });
        }

        user = new User({ name, email, password, image });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
        await user.save();
        return res.status(201).json({ msg: 'User registered successfully',user });
    } catch (err) {
       
        res.status(500).json({ error: err.message });
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        const verify = await bcrypt.compare(password, user.password);
        if (!verify) {
            return res.status(400).json({ error: 'Invalid password' });
        }

        const token = createSecretToken(user._id);
      
        res.cookie('token', token, {
            withCredentials: true,
            httpOnly: true,
            secure:true
            //  sameSite: 'Strict'
        });
       
        res.status(201).json({ message: 'User logged in successfully',token:token, success: true });
    } catch (err) {
        console.error(err.message);
        return res.status(500).json({ error: err.message });
    }
};

exports.getUserInfo = async (req, res) => {
    try {
      
        const token = req.cookies.token; // Assuming verifyToken attaches user info to req.user
       const data = jwt.verify(token, process.env.JWT_SECRET); 
        const user = await User.findById(data.id); // Exclude password field
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.status(200).json({ msg: "success", user });
    } catch (err) {
        return res
        .status(403)
        .json({ message: "Invalid or expired token. Please login again." });
    }
    
};


exports.editUser = async (req, res) => {
    
    const { image } = req.body;
  
    try {
      const token = req.cookies.token;   
      const data = jwt.verify(token, process.env.JWT_SECRET); 
      console.log(data.id)
      const user = await User.findById(data.id); 
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      user.image = image;
      await user.save();
        const userData={
            "name":user.name,
            "email":user.email,
            "image":user.image
        }
      return res.status(200).json({ msg: 'User image updated successfully' ,userData});
    } catch (err) {
      console.error("Error in editUser:", err.message);
      res.status(500).json({ error: err.message });
    }
  };
 
  
