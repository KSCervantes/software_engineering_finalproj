
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuth, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, sendPasswordResetEmail } from 'firebase/auth';
import app from '../firebaseConfig';

const BookingsLogin: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Email/password login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const auth = getAuth(app);
    try {
  await signInWithEmailAndPassword(auth, email, password);
  navigate('/bookings/RoomReservation');
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
    }
  };

  // Google Sign-In
  const handleGoogleSignIn = async () => {
    setError('');
    const auth = getAuth(app);
    const provider = new GoogleAuthProvider();
    try {
  await signInWithPopup(auth, provider);
  navigate('/bookings/RoomReservation');
    } catch (err: any) {
      setError(err.message || 'Google Sign-In failed');
    }
  };

  // Forgot Password
  const handleForgotPassword = async () => {
    setError('');
    const auth = getAuth(app);
    if (!email) {
      setError('Please enter your email to reset password.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      setError('Password reset email sent!');
    } catch (err: any) {
      setError(err.message || 'Failed to send password reset email');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full mt-16">
        <div className="flex justify-center mb-6">
          <img src="/vite.svg" alt="Logo" className="h-16 w-16" />
        </div>
        <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">Login</h2>
        <form className="space-y-4" onSubmit={handleLogin}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="flex items-center justify-between text-sm mt-2">
            <label className="flex items-center">
              <input type="checkbox" className="mr-2" />
              Keep me signed in
            </label>
            <button
              type="button"
              className="text-blue-600 hover:underline"
              onClick={handleForgotPassword}
            >
              Forgot password?
            </button>
          </div>
          {error && <div className={`text-sm text-center ${error === 'Password reset email sent!' ? 'text-green-600' : 'text-red-600'}`}>{error}</div>}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 shadow-lg mt-4"
          >
            Login
          </button>
        </form>
        <div className="flex items-center my-6">
          <div className="flex-grow h-px bg-gray-300" />
          <span className="mx-2 text-gray-400 text-sm">or</span>
          <div className="flex-grow h-px bg-gray-300" />
        </div>
        <button
          type="button"
          className="w-full flex items-center justify-center gap-2 bg-white border border-gray-300 text-gray-700 py-2 px-6 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-200 mt-4 shadow"
          onClick={handleGoogleSignIn}
        >
          <svg width="20" height="20" viewBox="0 0 48 48" className="mr-2"><g><path fill="#4285F4" d="M43.6 20.5h-1.9V20H24v8h11.3c-1.6 4.3-5.7 7.5-10.3 7.5-6.1 0-11-4.9-11-11s4.9-11 11-11c2.6 0 5 .9 6.9 2.4l6.6-6.6C34.1 6.5 29.3 4.5 24 4.5 13.5 4.5 5 13 5 23.5S13.5 42.5 24 42.5c9.9 0 18-8.1 18-18 0-1.2-.1-2.1-.4-3z"/><path fill="#34A853" d="M6.3 14.7l6.6 4.8C14.5 16.1 18.9 13 24 13c2.6 0 5 .9 6.9 2.4l6.6-6.6C34.1 6.5 29.3 4.5 24 4.5c-7.2 0-13.3 4.1-16.3 10.2z"/><path fill="#FBBC05" d="M24 42.5c5.3 0 10.1-1.8 13.8-4.9l-6.4-5.2c-2 1.4-4.5 2.2-7.4 2.2-4.6 0-8.7-3.2-10.3-7.5l-6.6 5.1C10.7 38.4 16.8 42.5 24 42.5z"/><path fill="#EA4335" d="M43.6 20.5h-1.9V20H24v8h11.3c-1.1 3-3.5 5.4-6.3 6.7l6.4 5.2c3.7-3.4 6-8.4 6-14.4 0-1.2-.1-2.1-.4-3z"/></g></svg>
          Sign in with Google
        </button>
        <div className="flex justify-between mt-4 text-sm">
          <button
            type="button"
            className="text-blue-600 hover:underline"
            onClick={handleForgotPassword}
          >
            Forgot password?
          </button>
          <button
            type="button"
            className="text-blue-600 hover:underline"
            onClick={() => navigate('/signup')}
          >
            Sign up
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingsLogin;
