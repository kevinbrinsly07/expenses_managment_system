import React, { useState } from 'react';
import { authService } from '../services/api';
import { AxiosError } from 'axios';

interface LoginProps {
  onLogin: (token: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState('EMPLOYEE');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isRegister) {
        await authService.register(firstName, lastName, email, password, role);
        setSuccess('🎉 Registration successful! Please login.');
        setIsRegister(false);
        setFirstName('');
        setLastName('');
        setPassword('');
      } else {
        const response = await authService.login(email, password);
        const token = response.data.token;
        localStorage.setItem('token', token);
        onLogin(token);
      }
    } catch (err: unknown) {
      if (err instanceof AxiosError) {
        setError(err.response?.data || 'An error occurred');
      } else {
        setError('An error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setIsRegister(!isRegister);
    setError('');
    setSuccess('');
    setEmail('');
    setPassword('');
    setFirstName('');
    setLastName('');
  };

  return (
    <div className="login-container">
      <h2>{isRegister ? 'Create Account' : 'Welcome Back'}</h2>
      <form onSubmit={handleSubmit}>
        {isRegister && (
          <>
            <div className="form-grid">
              <div className="form-group">
                <label>First Name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Enter first name"
                  required
                />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Enter last name"
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="EMPLOYEE">👤 Employee</option>
                <option value="MANAGER">👔 Manager</option>
                <option value="ADMIN">⚡ Admin</option>
              </select>
            </div>
          </>
        )}
        <div className="form-group">
          <label>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />
        </div>
        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <span className="loading"></span> :
            (isRegister ? '📝 Create Account' : '🔐 Sign In')}
        </button>
      </form>
      <button onClick={resetForm} className="toggle-button">
        {isRegister ? 'Already have an account? Sign In' : 'Need an account? Create One'}
      </button>
    </div>
  );
};

export default Login;