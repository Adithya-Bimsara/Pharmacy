
import './App.css'
import Footer from './Components/Footer'
import Navbar from './Components/Navbar'
import Home from './Pages/Home'
import Contact from './Pages/Contact'
import About from './Pages/About'
import Medicine from './Pages/Medicine'
import Login from './Pages/Login'
import Register from './Pages/Register'
import PatientDashboard from './Pages/PatientDashboard'
import AdminDashboard from './Pages/AdminDashboard'
import AdminDashUser from './Pages/AdminDashUser'
import Inventory from './Pages/Inventory'
import Feedback from './Pages/Feedback'
import AdminDashEmployee from './Pages/AdminDashEmployee'
import EmployeeDashboard from './Pages/EmployeeDashboard'
import Product from './Pages/Product'
import Reservation from './Pages/Reservation' 
import UserReservation from './Pages/UserResevation' 
import AdminReport from './Pages/adminReport'
import Cart from './Pages/Cart'
import Profile from './Pages/Profile' 
import {Link} from 'react-router-dom'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';


function App() {

  return (
    <>
      <Router>
        <Navbar/>
        <Routes>
          <Route path="/Home" element ={<Home/>}/> 
          <Route path="/Contact" element ={<Contact/>}/> 
          <Route path="/About" element ={<About/>}/> 
          <Route path="/Medicine" element ={<Medicine/>}/>
          <Route path="/Login" element ={<Login/>}/> 
          <Route path="/Register" element ={<Register/>}/>   
          <Route path="/Patient" element ={<PatientDashboard/>}/> 
          <Route path="/Admin" element ={<AdminDashboard/>}/> 
          <Route path="/AdminUser" element ={<AdminDashUser/>}/> 
          <Route path="/AdminEmployee" element ={<AdminDashEmployee/>}/> 
          <Route path="/Employee" element ={<EmployeeDashboard/>}/> 
          <Route path="/Cart" element ={<Cart/>}/> 
          <Route path="/Product" element ={<Product/>}/> 
          <Route path="/Reservation" element ={<Reservation/>}/> 
          <Route path="/UserReservation" element ={<UserReservation/>}/>
          <Route path="/Inventory" element ={<Inventory/>}/> 
          <Route path="/Feedback" element ={<Feedback/>}/> 
          <Route path="/Profile" element ={<Profile/>}/> 
          <Route path="/report" element ={<AdminReport/>}/> 
        </Routes>
         <Footer/>
      </Router>
     
    </>
    )
}

export default App
