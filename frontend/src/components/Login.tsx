import React, { useState } from 'react';
import { CheckCircle, PenTool, Lock } from 'lucide-react';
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
        setSuccess('Registration successful! Please login.');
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
    <div className="bg-[#EEEEEE] max-w-md mx-auto mt-16 p-10 rounded-xl shadow-2xl border border-[#393E46]">
      <h2 className="text-center text-2xl font-bold mb-8 bg-linear-to-r from-[#00ADB5] to-[#393E46] bg-clip-text text-transparent">{isRegister ? 'Create Account' : 'Welcome Back'}</h2>
      <form onSubmit={handleSubmit}>
        {isRegister && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="mb-6">
                <label className="block font-semibold text-[#222831] mb-2 text-sm">First Name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Enter first name"
                  required
                  className="w-full px-4 py-3 border-2 border-[#393E46] rounded-lg text-base transition-all duration-200 bg-[#EEEEEE] focus:outline-none focus:border-[#00ADB5] focus:ring-4 focus:ring-[#00ADB5]/10"
                />
              </div>
              <div className="mb-6">
                <label className="block font-semibold text-[#222831] mb-2 text-sm">Last Name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Enter last name"
                  required
                  className="w-full px-4 py-3 border-2 border-[#393E46] rounded-lg text-base transition-all duration-200 bg-[#EEEEEE] focus:outline-none focus:border-[#00ADB5] focus:ring-4 focus:ring-[#00ADB5]/10"
                />
              </div>
            </div>
            <div className="mb-6">
              <label className="block font-semibold text-[#222831] mb-2 text-sm">Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full px-4 py-3 border-2 border-[#393E46] rounded-lg text-base transition-all duration-200 bg-[#EEEEEE] focus:outline-none focus:border-[#00ADB5] focus:ring-4 focus:ring-[#00ADB5]/10">
                <option value="EMPLOYEE">Employee</option>
                <option value="MANAGER">Manager</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          </>
        )}
        <div className="mb-6">
          <label className="block font-semibold text-[#222831] mb-2 text-sm">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            className="w-full px-4 py-3 border-2 border-[#393E46] rounded-lg text-base transition-all duration-200 bg-[#EEEEEE] focus:outline-none focus:border-[#00ADB5] focus:ring-4 focus:ring-[#00ADB5]/10"
          />
        </div>
        <div className="mb-6">
          <label className="block font-semibold text-[#222831] mb-2 text-sm">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            className="w-full px-4 py-3 border-2 border-[#393E46] rounded-lg text-base transition-all duration-200 bg-[#EEEEEE] focus:outline-none focus:border-[#00ADB5] focus:ring-4 focus:ring-[#00ADB5]/10"
          />
        </div>
        {error && <div className="text-red-500 text-center font-medium mt-4 p-2 bg-red-50 border border-red-200 rounded-lg">{error}</div>}
        {success && <div className="text-[#00ADB5] text-center font-medium mt-4 p-2 bg-[#00ADB5]/10 border border-[#00ADB5]/20 rounded-lg flex items-center justify-center"><CheckCircle size={16} className="mr-2" />{success}</div>}
        <button type="submit" className="w-full px-6 py-3 bg-linear-to-r from-[#00ADB5] to-[#393E46] text-[#EEEEEE] border-none rounded-lg text-base font-semibold cursor-pointer transition-all duration-200 mt-4 hover:-translate-y-0.5 hover:shadow-lg flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed" disabled={loading}>
          {loading ? <span className="inline-block w-5 h-5 border-3 border-[#EEEEEE] rounded-full border-t-[#00ADB5] animate-spin"></span> :
            (isRegister ? <><PenTool size={16} className="mr-2" />Create Account</> : <><Lock size={16} className="mr-2" />Sign In</>)}
        </button>
      </form>
      <button onClick={resetForm} className="w-full px-6 py-3 bg-[#393E46] text-[#EEEEEE] border-2 border-[#393E46] rounded-lg text-base font-semibold cursor-pointer transition-all duration-200 mt-4 hover:bg-[#222831] hover:border-[#222831]">
        {isRegister ? 'Already have an account? Sign In' : 'Need an account? Create One'}
      </button>
    </div>
  );
};

export default Login;