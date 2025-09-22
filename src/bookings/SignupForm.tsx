import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import app from '../firebaseConfig';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';

const SignupForm: React.FC = () => {
  const navigate = useNavigate();
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirm, setSignupConfirm] = useState('');
  const [signupError, setSignupError] = useState('');
  const [signupSuccess, setSignupSuccess] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupSuccess('');
    setSignupError('');
    if (!signupEmail || !signupPassword || !signupConfirm) {
      setSignupError('Please fill in all fields');
      return;
    }
    if (signupPassword !== signupConfirm) {
      setSignupError('Passwords do not match');
      return;
    }
    const auth = getAuth(app);
    try {
      await createUserWithEmailAndPassword(auth, signupEmail, signupPassword);
      setSignupSuccess('Account created! You can now log in.');
      setSignupEmail('');
      setSignupPassword('');
      setSignupConfirm('');
      setTimeout(() => {
        navigate('/bookings/BookingsLogin');
      }, 1500);
    } catch (error: any) {
      setSignupError(error.message || 'Signup failed.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full mt-16">
        <div className="flex justify-center mb-6">
          <img src="/vite.svg" alt="Logo" className="h-16 w-16" />
        </div>
        <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">Sign Up</h2>
        <form className="space-y-4" onSubmit={handleSignup}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              value={signupEmail}
              onChange={e => setSignupEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              value={signupPassword}
              onChange={e => setSignupPassword(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
            <input
              type="password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              value={signupConfirm}
              onChange={e => setSignupConfirm(e.target.value)}
              required
            />
          </div>
          {signupError && <div className="text-red-600 text-sm text-center">{signupError}</div>}
          {signupSuccess && <div className="text-green-600 text-sm text-center">{signupSuccess}</div>}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-green-700 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-lg mt-4"
          >
            Sign Up
          </button>
        </form>
        <div className="flex justify-between mt-4 text-sm">
          <button
            type="button"
            className="text-blue-600 hover:underline"
            onClick={() => navigate('/bookings/BookingsLogin')}
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignupForm;
