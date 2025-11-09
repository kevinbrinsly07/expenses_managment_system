import React, { useState } from 'react';
import { LogOut } from 'lucide-react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [userId] = useState<number>(1); // Mock user ID, in real app decode from token

  const handleLogin = (newToken: string) => {
    setToken(newToken);
  };  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  return (
    <div className="max-w-7xl mx-auto p-8 min-h-screen">
      {!token ? (
        <Login onLogin={handleLogin} />
      ) : (
        <div>
          <button onClick={handleLogout} className="absolute top-8 right-8 px-4 py-2 bg-red-500 text-white border-none rounded font-semibold cursor-pointer transition-all duration-200 hover:bg-red-600 hover:-translate-y-0.5">
            <LogOut size={16} /> Logout
          </button>
          <Dashboard userId={userId} />
        </div>
      )}
    </div>
  );
};

export default App;
