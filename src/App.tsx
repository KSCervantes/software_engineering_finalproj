
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Homepage from './HomePage';
import CheckoutPage from './CheckoutPage';
import LoginForm from './LoginForm';
import BookingsLogin from './bookings/BookingsLogin';
import Dashboard from './Dashboard';
import SignupForm from './bookings/SignupForm';
import RoomReservation from './bookings/RoomReservation';
import OrderSignup from './OrderSignupForm';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/login" element={<LoginForm />} />
        <Route path="/bookings/BookingsLogin" element={<BookingsLogin />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/signup" element={<SignupForm />} />
        <Route path="/bookings/signup" element={<SignupForm />} />
        <Route path="/bookings/RoomReservation" element={<RoomReservation />} />
        <Route path="/OrderSignupForm" element={<OrderSignup />} />
      </Routes>
    </Router>
  );
}

export default App;
