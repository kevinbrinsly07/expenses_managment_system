import React, { useState } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import './App.css';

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
    <div className="App">
      {!token ? (
        <Login onLogin={handleLogin} />
      ) : (
        <div>
          <button onClick={handleLogout} className="logout-btn">
            🚪 Logout
          </button>
          <Dashboard userId={userId} />
        </div>
      )}
    </div>
  );
};

export default App;
