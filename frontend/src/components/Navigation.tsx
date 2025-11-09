import React from 'react';
import { DollarSign, FileText, CreditCard, BarChart3, Receipt, ClipboardList, LogOut, Target, PieChart, Tag } from 'lucide-react';

interface NavigationProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  onLogout: () => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentPage, onPageChange, onLogout }) => {
  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: BarChart3,
      description: 'Overview'
    },
    {
      id: 'submit-expense',
      label: 'Submit Expense',
      icon: DollarSign,
      description: 'Add new expense'
    },
    {
      id: 'upload-receipt',
      label: 'Upload Receipt',
      icon: FileText,
      description: 'Add receipt'
    },
    {
      id: 'corporate-cards',
      label: 'Corporate Cards',
      icon: CreditCard,
      description: 'View cards'
    },
    {
      id: 'my-expenses',
      label: 'My Expenses',
      icon: BarChart3,
      description: 'Expense history'
    },
    {
      id: 'my-receipts',
      label: 'My Receipts',
      icon: Receipt,
      description: 'Receipt history'
    },
    {
      id: 'invoices',
      label: 'Invoices',
      icon: ClipboardList,
      description: 'Invoice management'
    },
    {
      id: 'budgets',
      label: 'Budgets',
      icon: Target,
      description: 'Budget management'
    },
    {
      id: 'categories',
      label: 'Categories',
      icon: Tag,
      description: 'Category management'
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: PieChart,
      description: 'Analytics & reports'
    }
  ];

  return (
    <nav className="bg-[#EEEEEE] border-r border-[#393E46] w-64 min-h-screen p-6 flex flex-col">
      <div className="mb-8">
        <h1 className="text-xl font-bold text-[#222831] mb-2">Expense Manager</h1>
        <p className="text-sm text-[#393E46]">Manage your expenses efficiently</p>
      </div>

      <div className="space-y-2 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200 ${
                isActive
                  ? 'bg-[#00ADB5] text-[#EEEEEE] shadow-md'
                  : 'text-[#222831] hover:bg-[#393E46]/10 hover:text-[#00ADB5]'
              }`}
            >
              <Icon size={20} />
              <div>
                <div className="font-medium">{item.label}</div>
                <div className={`text-xs ${isActive ? 'text-[#EEEEEE]/80' : 'text-[#393E46]'}`}>
                  {item.description}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-auto">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 bg-[#393E46] text-[#EEEEEE] rounded-lg hover:bg-[#222831] transition-all duration-200"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default Navigation;