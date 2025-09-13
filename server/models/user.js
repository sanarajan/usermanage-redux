const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String, // Ensure the type is `String` (uppercase S), not `string`
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    image:{
        type:String,
        default:""
    },
   admin:{
    type:Boolean,
    default:false
   },
   createdAt: {
    type: Date,
    default: new Date(),
  },
});

module.exports = mongoose.model("User", userSchema);
