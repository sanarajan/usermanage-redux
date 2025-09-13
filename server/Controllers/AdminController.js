const bcrypt = require('bcryptjs');
const User = require('../models/user');
const  createSecretToken  = require('../Utils/SecretToken'); // Using require instead of import
const jwt = require("jsonwebtoken");
exports.login = async (req, res) => {
  console.log("first reach")

    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email, "admin": true });
        if (!user) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        const verify = await bcrypt.compare(password, user.password);
        if (!verify) {
            return res.status(400).json({ error: 'Invalid password' });
        }

        const token = createSecretToken(user._id);
console.log("last reach")
        res.cookie('admintoken', token, {
          withCredentials: true,
            httpOnly: true,
            secure:true,
            //  sameSite: 'Strict'
          
        });
       
        res.status(201).json({ message: 'User logged in successfully',success: true,user });
    } catch (err) {
        console.error(err.message);
        return res.status(500).json({ error: err.message });
    }
};

exports.users = async (req, res) => {
    try {
      
        const token = req.cookies.admintoken; // Assuming verifyToken attaches user info to req.user
       const data = jwt.verify(token, process.env.JWT_SECRET); 
       const user = await User.find({ $or: [{ admin: false }, { admin: "false" }] });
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

exports.updateUser = async (req, res) => {

    const { name,email,image,id } = req.body;
    try {
      const token = req.cookies.admintoken;   
      const data = jwt.verify(token, process.env.JWT_SECRET); 
      const user = await User.findById(id); 
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      if (user.email !== email) {
        const existingUser = await User.findOne({ email });
        
  
        if (existingUser && existingUser._id.toString() !== user._id.toString()) {
          return res.status(400).json({ error: 'Email is already in use' });
        }
      }
      user.image = image;
      user.name = name;
      user.email = email;
      await user.save();
        // const userData={
        //     "name":user.name,
        //     "email":user.email,
        //     "image":user.image
        // }
      return res.status(200).json({ msg: 'User image updated successfully' ,user});
    } catch (error) {
        let errorMessage = "";

        if (error.code === 11000 && error.keyPattern.email) {
          // Duplicate key error for username
          errorMessage = "Username already exists";
        } else {
          console.error("Error during user registration:", error);
          errorMessage = "Internal server error";
        }
      res.status(500).json({ error:errorMessage});
    }
  };
  exports.deleteUser=async(req,res)=>{
    //console.log(req.params)
    try {
      const userId=req.params.id
       const deleteduser=await User.findByIdAndDelete(userId);
       console.log(deleteduser+" delet or not")

      if(deleteduser){

        return res.status(201).json({message:"succesfully deleted user", success: true})
      }else{
        res.status(404).json({ 
          success: false, 
          message: 'User not found' 
        });
      }

    } catch (error) {
      console.error('Error deleting user:', error);
      res.status(500).json({ 
        success: false, 
        message: 'An error occurred while deleting the user', 
        error: error.message 
      });
    }
  }

  
  exports.createUser = async (req, res) => {console.log("register");
      const { name, email, password, image } = req.body;
  
      try {
          let user = await User.findOne({ email });
          if (user) {
              return res.status(400).json({ error: 'User already exists' });
          }

      
            const existingUser = await User.findOne({ email });
            
      
            if (existingUser ) {
              return res.status(400).json({ error: 'Email is already in use' });
            }
        
  
          user = new User({ name, email, password, image });
  
          const salt = await bcrypt.genSalt(10);
          user.password = await bcrypt.hash(password, salt);
          await user.save();
          console.log(user+"  last")
          return res.status(201).json({ msg: 'User registered successfully',user });
      } catch (err) {
        if (err.code === 11000) { 
            return res.status(400).json({ error: 'Email is already in use' });
        }
          res.status(500).json({ error: err.message });
      }
  };