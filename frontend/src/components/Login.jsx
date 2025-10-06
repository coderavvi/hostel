// Login.jsx - Authentication interface for Admin and Supervisor

import React, { useState } from 'react';
import { login } from '../services/api';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login(username, password);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      if (res.data.user.role === 'admin') {
        window.location.href = '/admin';
      } else if (res.data.user.role === 'supervisor') {
        window.location.href = '/supervisor';
      } else {
        setError('Unknown user role');
      }
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary to-blue-200">
      <div className="bg-white shadow-2xl rounded-2xl p-10 w-full max-w-md">
        <div className="flex justify-center mb-8">
          <img src="/abu.jpeg" alt="Logo" className="h-14 w-12" />
        </div>
        <h2 className="text-2xl font-bold text-center mb-6 text-primary tracking-tight">
          Hostel Staff Login
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block mb-1 font-semibold text-gray-700">
              Username
            </label>
            <input
              type="text"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none transition"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError('');
              }}
              required
              autoFocus
            />
          </div>
          <div>
            <label className="block mb-1 font-semibold text-gray-700">
              Password
            </label>
            <input
              type="password"
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none transition"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              required
            />
          </div>
          {error && (
            <div className="bg-danger/90 text-white rounded p-2 text-center text-sm font-medium">
              {error}
            </div>
          )}
          <button
            type="submit"
            className="w-full bg-primary text-white py-2 rounded-lg font-semibold shadow-lg transition hover:bg-blue-700 focus:ring-2 focus:ring-primary focus:outline-none disabled:opacity-50"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <div className="mt-6 text-center">
          <a href="/report" className="text-primary hover:underline text-sm">
            Student? Submit a maintenance report
          </a>
        </div>
      </div>
    </div>
  );
};

export default Login;
