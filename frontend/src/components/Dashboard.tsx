import React, { useState, useEffect, useCallback } from 'react';
import { DollarSign, FileText, CreditCard, BarChart3, TrendingUp, Calendar, CheckCircle, AlertTriangle, Target, Receipt, ClipboardList } from 'lucide-react';
import { cardService, invoiceService, expenseService, receiptService, budgetService } from '../services/api';

interface DashboardProps {
  userId: number;
  onNavigate: (page: string) => void;
}

interface Expense {
  id: number;
  description: string;
  amount: number;
  status: string;
}

interface Receipt {
  id: number;
  fileName: string;
  amount: number;
  category: string;
}

interface Stats {
  cards: number;
  expenses: number;
  receipts: number;
  invoices: number;
  totalSpent: number;
  approvedExpenses: number;
  budgetAlerts: number;
}

const Dashboard: React.FC<DashboardProps> = ({ userId, onNavigate }) => {
  const [stats, setStats] = useState<Stats>({
    cards: 0,
    expenses: 0,
    receipts: 0,
    invoices: 0,
    totalSpent: 0,
    approvedExpenses: 0,
    budgetAlerts: 0
  });
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      const [cardsRes, invoicesRes, expensesRes, receiptsRes, budgetsRes] = await Promise.all([
        cardService.getCardsByUser(userId),
        invoiceService.getAllInvoices(),
        expenseService.getExpensesByUser(userId),
        receiptService.getReceiptsByUser(userId),
        budgetService.getBudgetsNearLimit(80)
      ]);

      const expenses = expensesRes.data as Expense[];
      const receipts = receiptsRes.data as Receipt[];

      setStats({
        cards: cardsRes.data.length,
        expenses: expenses.length,
        receipts: receipts.length,
        invoices: invoicesRes.data.length,
        totalSpent: expenses.reduce((sum: number, exp: Expense) => sum + exp.amount, 0) +
                   receipts.reduce((sum: number, rec: Receipt) => sum + rec.amount, 0),
        approvedExpenses: expenses.filter((exp: Expense) => exp.status.toLowerCase() === 'approved').length,
        budgetAlerts: budgetsRes.data.length
      });
    } catch (error) {
      console.error('Error loading stats', error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const quickActions = [
    {
      id: 'submit-expense',
      title: 'Submit Expense',
      description: 'Add a new expense entry',
      icon: DollarSign,
      color: 'from-[#00ADB5] to-[#393E46]',
      bgColor: 'bg-[#00ADB5]/10'
    },
    {
      id: 'upload-receipt',
      title: 'Upload Receipt',
      description: 'Upload a receipt image',
      icon: FileText,
      color: 'from-[#00ADB5] to-[#393E46]',
      bgColor: 'bg-[#00ADB5]/10'
    },
    {
      id: 'corporate-cards',
      title: 'Corporate Cards',
      description: 'View assigned cards',
      icon: CreditCard,
      color: 'from-[#393E46] to-[#222831]',
      bgColor: 'bg-[#393E46]/10'
    },
    {
      id: 'my-expenses',
      title: 'My Expenses',
      description: 'View expense history',
      icon: BarChart3,
      color: 'from-[#393E46] to-[#222831]',
      bgColor: 'bg-[#393E46]/10'
    },
    {
      id: 'my-receipts',
      title: 'My Receipts',
      description: 'View receipt history',
      icon: Receipt,
      color: 'from-[#393E46] to-[#222831]',
      bgColor: 'bg-[#393E46]/10'
    },
    {
      id: 'invoices',
      title: 'Invoices',
      description: 'Manage invoices',
      icon: ClipboardList,
      color: 'from-[#222831] to-[#393E46]',
      bgColor: 'bg-[#222831]/10'
    },
    {
      id: 'budgets',
      title: 'Budgets',
      description: 'Manage budgets',
      icon: Target,
      color: 'from-[#222831] to-[#393E46]',
      bgColor: 'bg-[#222831]/10'
    },
    {
      id: 'reports',
      title: 'Reports',
      description: 'View analytics',
      icon: TrendingUp,
      color: 'from-[#393E46] to-[#00ADB5]',
      bgColor: 'bg-[#393E46]/10'
    }
  ];

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-3 border-[#EEEEEE] rounded-full border-t-[#00ADB5] animate-spin mx-auto mb-4"></div>
          <p className="text-[#393E46]">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-[#222831] mb-2">Dashboard</h1>
          <p className="text-[#393E46] text-lg">Welcome back! Here's your expense management overview.</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
            <div className="flex items-center gap-3 mb-4">
              <CreditCard size={24} className="text-[#00ADB5]" />
              <span className="text-[#393E46] font-medium">Corporate Cards</span>
            </div>
            <div className="text-3xl font-bold text-[#222831] mb-1">{stats.cards}</div>
            <p className="text-[#393E46] text-sm">Assigned cards</p>
          </div>

          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
            <div className="flex items-center gap-3 mb-4">
              <BarChart3 size={24} className="text-[#00ADB5]" />
              <span className="text-[#393E46] font-medium">Total Expenses</span>
            </div>
            <div className="text-3xl font-bold text-[#222831] mb-1">{stats.expenses}</div>
            <p className="text-[#393E46] text-sm">{stats.approvedExpenses} approved</p>
          </div>

          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
            <div className="flex items-center gap-3 mb-4">
              <Receipt size={24} className="text-[#00ADB5]" />
              <span className="text-[#393E46] font-medium">Receipts</span>
            </div>
            <div className="text-3xl font-bold text-[#222831] mb-1">{stats.receipts}</div>
            <p className="text-[#393E46] text-sm">Uploaded files</p>
          </div>

          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp size={24} className="text-[#00ADB5]" />
              <span className="text-[#393E46] font-medium">Total Spent</span>
            </div>
            <div className="text-3xl font-bold text-[#222831] mb-1">${stats.totalSpent.toLocaleString()}</div>
            <p className="text-[#393E46] text-sm">This month</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-[#222831] mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  onClick={() => onNavigate(action.id)}
                  className={`bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left group ${action.bgColor}`}
                >
                  <div className={`w-12 h-12 rounded-lg bg-linear-to-r ${action.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}>
                    <Icon size={24} className="text-[#EEEEEE]" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#222831] mb-2">{action.title}</h3>
                  <p className="text-[#393E46] text-sm">{action.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Budget Alerts */}
        {stats.budgetAlerts > 0 && (
          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-8">
            <div className="flex items-center gap-3 mb-6">
              <AlertTriangle size={24} className="text-red-600" />
              <h2 className="text-2xl font-semibold text-[#222831]">Budget Alerts</h2>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle size={20} className="text-red-600" />
                <div className="flex-1">
                  <p className="text-red-800 font-medium">{stats.budgetAlerts} budget(s) near or over limit</p>
                  <p className="text-red-700 text-sm">Review your budget utilization to avoid overspending</p>
                </div>
                <button
                  onClick={() => onNavigate('budgets')}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                >
                  View Budgets
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Recent Activity */}
        <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-8">
          <div className="flex items-center gap-3 mb-6">
            <Calendar size={24} className="text-[#00ADB5]" />
            <h2 className="text-2xl font-semibold text-[#222831]">Recent Activity</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 bg-[#393E46]/5 rounded-lg">
              <CheckCircle size={20} className="text-[#00ADB5]" />
              <div className="flex-1">
                <p className="text-[#222831] font-medium">Welcome to Expense Manager</p>
                <p className="text-[#393E46] text-sm">Your expense management dashboard is ready</p>
              </div>
              <span className="text-[#393E46] text-sm">Just now</span>
            </div>

            {stats.expenses > 0 && (
              <div className="flex items-center gap-4 p-4 bg-[#393E46]/5 rounded-lg">
                <BarChart3 size={20} className="text-[#00ADB5]" />
                <div className="flex-1">
                  <p className="text-[#222831] font-medium">{stats.expenses} expenses tracked</p>
                  <p className="text-[#393E46] text-sm">Keep up the good work!</p>
                </div>
                <span className="text-[#393E46] text-sm">Today</span>
              </div>
            )}

            {stats.receipts > 0 && (
              <div className="flex items-center gap-4 p-4 bg-[#393E46]/5 rounded-lg">
                <Receipt size={20} className="text-[#00ADB5]" />
                <div className="flex-1">
                  <p className="text-[#222831] font-medium">{stats.receipts} receipts uploaded</p>
                  <p className="text-[#393E46] text-sm">All files processed successfully</p>
                </div>
                <span className="text-[#393E46] text-sm">Today</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;