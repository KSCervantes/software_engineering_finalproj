import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import { getAuth, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import app from './firebaseConfig';

interface SignupFormProps {}

const SignupForm: React.FC<SignupFormProps> = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
    contactNumber: '',
  });
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setAgreeTerms(checked);
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (!agreeTerms) {
      setError('You must agree to the Terms of Service and Privacy Policy.');
      return;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    const auth = getAuth(app);
    try {
      await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      await Swal.fire({
        icon: 'success',
        title: 'Account Created!',
        text: 'Your account has been created successfully. You will be redirected to the login page.',
        timer: 6000, // 6 seconds
        timerProgressBar: true,
        showConfirmButton: false,
        allowOutsideClick: false,
        allowEscapeKey: false,
      });
      navigate('/login'); // Redirect to login after SweetAlert
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Error creating account');
      }
    }
  };

  const handleGoogleSignIn = async () => {
    const auth = getAuth(app);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      navigate('/dashboard');
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Error with Google Sign-In');
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-2xl shadow-lg max-w-lg w-full mt-10">
        <div className="flex justify-center mb-4">
          <img src="HM LOGO.jpg" alt="Logo" className="h-24 w-24 rounded-full border-4 border-white shadow" />
        </div>
        <h2 className="text-3xl font-bold text-center text-gray-800">Sign Up</h2>
        <p className="text-center text-gray-600 mb-6">Join our community</p>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="flex gap-4">
            <div className="w-1/2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">First Name</label>
              <input
                type="text"
                name="firstName"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                value={formData.firstName}
                onChange={handleInputChange}
                required
                placeholder="Enter your first name"
              />
            </div>
            <div className="w-1/2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Last Name</label>
              <input
                type="text"
                name="lastName"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                value={formData.lastName}
                onChange={handleInputChange}
                required
                placeholder="Enter your last name"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address</label>
            <input
              type="email"
              name="email"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              value={formData.email}
              onChange={handleInputChange}
              required
              placeholder="Enter your email"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Phone Number</label>
            <input
              type="tel"
              name="contactNumber"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              value={formData.contactNumber}
              onChange={handleInputChange}
              required
              placeholder="Enter your phone number"
            />
            <span className="text-xs text-gray-500">Include country code if outside Philippines</span>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Username</label>
            <input
              type="text"
              name="username"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              value={formData.username}
              onChange={handleInputChange}
              required
              placeholder="Choose a username"
            />
          </div>
          <div className="mt-4">
            <h3 className="font-bold text-md mb-2">Set Your Password</h3>
            <div className="flex gap-4">
              <div className="w-1/2">
                <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  name="password"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  placeholder="Create a password"
                />
              </div>
              <div className="w-1/2">
                <label className="block text-sm font-semibold text-gray-700 mb-1">Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  required
                  placeholder="Confirm your password"
                />
              </div>
            </div>
            <span className="text-xs text-gray-500 block mt-1">Your password must be at least 8 characters long.</span>
          </div>
          <div className="flex items-center mt-2">
            <input
              type="checkbox"
              id="terms"
              name="terms"
              checked={agreeTerms}
              onChange={handleInputChange}
              className="mr-2"
              required
            />
            <label htmlFor="terms" className="text-sm text-gray-700">I agree to the Terms of Service and Privacy Policy.</label>
          </div>
          {error && <div className="text-red-600 text-sm text-center mt-2">{error}</div>}
          <button
            type="submit"
            className={`w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-all duration-300 shadow-lg mt-2 ${!agreeTerms ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={!agreeTerms}
          >
            Create Account
          </button>
        </form>
        <div className="flex items-center my-4">
          <div className="flex-grow border-t border-gray-300"></div>
          <span className="mx-2 text-gray-400 text-sm">or</span>
          <div className="flex-grow border-t border-gray-300"></div>
        </div>
        <button
          type="button"
          className="w-full flex items-center justify-center gap-2 bg-white border border-gray-300 text-gray-700 py-2 px-6 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-200 shadow"
          onClick={handleGoogleSignIn}
        >
          <svg width="20" height="20" viewBox="0 0 48 48" className="mr-2">
            <g>
              <path fill="#4285F4" d="M43.6 20.5h-1.9V20H24v8h11.3c-1.6 4.3-5.7 7.5-10.3 7.5-6.1 0-11-4.9-11-11s4.9-11 11-11c2.6 0 5 .9 6.9 2.4l6.6-6.6C34.1 6.5 29.3 4.5 24 4.5 13.5 4.5 5 13 5 23.5S13.5 42.5 24 42.5c9.9 0 18-8.1 18-18 0-1.2-.1-2.1-.4-3z"/>
              <path fill="#34A853" d="M6.3 14.7l6.6 4.8C14.5 16.1 18.9 13 24 13c2.6 0 5 .9 6.9 2.4l6.6-6.6C34.1 6.5 29.3 4.5 24 4.5c-7.2 0-13.3 4.1-16.3 10.2z"/>
              <path fill="#FBBC05" d="M24 42.5c5.3 0 10.1-1.8 13.8-4.9l-6.4-5.2c-2 1.4-4.5 2.2-7.4 2.2-4.6 0-8.7-3.2-10.3-7.5l-6.6 5.1C10.7 38.4 16.8 42.5 24 42.5z"/>
              <path fill="#EA4335" d="M43.6 20.5h-1.9V20H24v8h11.3c-1.1 3-3.5 5.4-6.3 6.7l6.4 5.2c3.7-3.4 6-8.4 6-14.4 0-1.2-.1-2.1-.4-3z"/>
            </g>
          </svg>
          Sign up with Google
        </button>
        <div className="flex justify-center mt-4 text-sm">
          <button
            type="button"
            className="text-blue-600 hover:underline"
            onClick={() => navigate('/login')}
          >
            Already have an account? Log in
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignupForm;