import React, { useState } from 'react';
import Login from './components/Login';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import ExpenseSubmissionPage from './pages/ExpenseSubmissionPage';
import ReceiptUploadPage from './pages/ReceiptUploadPage';
import CorporateCardsPage from './pages/CorporateCardsPage';
import ExpensesPage from './pages/ExpensesPage';
import ReceiptsPage from './pages/ReceiptsPage';
import InvoicesPage from './pages/InvoicesPage';
import BudgetPage from './pages/BudgetPage';
import ReportsPage from './pages/ReportsPage';
import CategoryPage from './pages/CategoryPage';

const App: React.FC = () => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [userId] = useState<number>(1); // Mock user ID, in real app decode from token
  const [currentPage, setCurrentPage] = useState<string>('dashboard');

  const handleLogin = (newToken: string) => {
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard userId={userId} onNavigate={handleNavigate} />;
      case 'submit-expense':
        return <ExpenseSubmissionPage userId={userId} onBack={() => handleNavigate('dashboard')} />;
      case 'upload-receipt':
        return <ReceiptUploadPage userId={userId} onBack={() => handleNavigate('dashboard')} />;
      case 'corporate-cards':
        return <CorporateCardsPage userId={userId} onBack={() => handleNavigate('dashboard')} />;
      case 'my-expenses':
        return <ExpensesPage userId={userId} onBack={() => handleNavigate('dashboard')} />;
      case 'my-receipts':
        return <ReceiptsPage userId={userId} onBack={() => handleNavigate('dashboard')} />;
      case 'invoices':
        return <InvoicesPage onBack={() => handleNavigate('dashboard')} />;
      case 'budgets':
        return <BudgetPage />;
      case 'categories':
        return <CategoryPage />;
      case 'reports':
        return <ReportsPage />;
      default:
        return <Dashboard userId={userId} onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#EEEEEE]">
      {!token ? (
        <div className="flex items-center justify-center min-h-screen">
          <Login onLogin={handleLogin} />
        </div>
      ) : (
        <div className="flex">
          <Navigation currentPage={currentPage} onPageChange={handleNavigate} onLogout={handleLogout} />
          <div className="flex-1">
            {renderCurrentPage()}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
