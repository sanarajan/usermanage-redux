const User =require("../models/user.js");
const dotenv =require("dotenv");
dotenv.config();
const jwt =require("jsonwebtoken");

exports.verifyToken = (req, res, next) => {
 // console.log("Cookies:", req.cookies); 
  const token = req.cookies.token;
   

  if (!token) {
    return res.status(401).json({ message: 'No token found. Please login.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);  

    console.log(decoded.id +" vrified")
    next();
  } catch (error) {
    console.error(error);
    return res.status(403).json({ message: 'Invalid or expired token. Please login again.' });
  }
};

exports.Adminverify =async(req, res, next) => {
  const token = req.cookies.admintoken;


  if (!token) {
    return res.status(401).json({ message: 'No token found. Please login.' });
  }

  try {

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("admin token verification start",decoded)

   const admin=await User.findById(decoded.id)
    if(!admin.admin){
      return res.status(403).json({msg:'you are not admin'})
      
    }
    
    next();
  } catch (error) {
    console.error(error);
    return res.status(403).json({ message: 'Invalid or expired token. Please login again.' });
  }
};