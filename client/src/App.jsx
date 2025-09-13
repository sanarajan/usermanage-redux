import { useState } from 'react'
import './App.css';
import { BrowserRouter as Router,Routes,Route } from 'react-router-dom';
import Login from './User/Login/Login'
import Signup from './User/Signup/Signup'
import Home from './User/Home/Home';
import Adminlogin from './Admin/Adminlogin/Adminlogin';
import Adminhome from './Admin/Adminhome/Adminhome'
import { Provider } from 'react-redux';
import appStore from './utils/appStore';
import HomePage from "./Admin/Home/Home"
import "bootstrap/dist/css/bootstrap.min.css";

function App() {
 return(
  
    <Provider store={appStore}>
     <Router>
      <Routes>
      
      <Route path="/" exact element={<Login />} />
      <Route path="/Home" exact element={<Home />} />
      <Route path="/signup" element={<Signup/>} />
      <Route path="/login" element={<Login/>} />
      <Route path="/admin" element={<Adminlogin/>} />
      <Route path="/adminhome" element={<Adminhome/>} />
      <Route path="/myhome" element={<HomePage/>} />

      </Routes>
     </Router>
     </Provider>
 )
}

export default App
