import React, { useState, useEffect } from 'react';
import { BarChart3, ArrowLeft } from 'lucide-react';
import { expenseService } from '../services/api';

interface ExpensesPageProps {
  userId: number;
  onBack: () => void;
}

interface Expense {
  id: number;
  description: string;
  amount: number;
  status: string;
  category: string;
  expenseDate: string;
}

const ExpensesPage: React.FC<ExpensesPageProps> = ({ userId, onBack }) => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    const loadExpenses = async () => {
      try {
        setLoading(true);
        const response = await expenseService.getExpensesByUser(userId);
        setExpenses(response.data);
      } catch (error) {
        console.error('Error loading expenses', error);
      } finally {
        setLoading(false);
      }
    };

    loadExpenses();
  }, [userId]);

  const getStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-[#00ADB5]/10 text-[#00ADB5]';
      case 'pending':
        return 'bg-yellow-100 text-yellow-600';
      case 'rejected':
        return 'bg-red-100 text-red-600';
      default:
        return 'bg-[#393E46]/10 text-[#393E46]';
    }
  };

  const filteredExpenses = expenses.filter(expense => {
    if (filter === 'all') return true;
    return expense.status.toLowerCase() === filter;
  });

  const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#EEEEEE] p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-3 border-[#EEEEEE] rounded-full border-t-[#00ADB5] animate-spin mx-auto mb-4"></div>
          <p className="text-[#393E46]">Loading expenses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EEEEEE] p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="flex items-center gap-2 px-4 py-2 bg-[#393E46] text-[#EEEEEE] rounded-lg hover:bg-[#222831] transition-all duration-200"
            >
              <ArrowLeft size={20} />
              Back to Dashboard
            </button>
            <h1 className="text-3xl font-bold text-[#222831]">My Expenses</h1>
          </div>

          {/* Filter */}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border-2 border-[#393E46] rounded-lg bg-[#EEEEEE] text-[#222831] focus:outline-none focus:border-[#00ADB5]"
          >
            <option value="all">All Expenses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6 text-center">
            <div className="text-2xl font-bold text-[#00ADB5] mb-2">{filteredExpenses.length}</div>
            <div className="text-[#393E46] font-medium">Total Expenses</div>
          </div>
          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6 text-center">
            <div className="text-2xl font-bold text-[#222831] mb-2">${totalAmount.toLocaleString()}</div>
            <div className="text-[#393E46] font-medium">Total Amount</div>
          </div>
          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6 text-center">
            <div className="text-2xl font-bold text-[#00ADB5] mb-2">
              {filteredExpenses.filter(e => e.status.toLowerCase() === 'approved').length}
            </div>
            <div className="text-[#393E46] font-medium">Approved</div>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-8">
          <div className="flex items-center gap-3 mb-6">
            <BarChart3 size={24} className="text-[#00ADB5]" />
            <h2 className="text-2xl font-semibold text-[#222831]">Expense History</h2>
          </div>

          {filteredExpenses.length === 0 ? (
            <div className="text-center py-12">
              <BarChart3 size={48} className="text-[#393E46] mx-auto mb-4" />
              <p className="text-[#393E46] text-lg">
                {filter === 'all' ? 'No expenses submitted yet.' : `No ${filter} expenses found.`}
              </p>
              <p className="text-[#393E46]/70 mt-2">
                {filter === 'all' ? 'Submit your first expense to get started.' : `Try changing the filter to see other expenses.`}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredExpenses.map((expense) => (
                <div
                  key={expense.id}
                  className="bg-[#EEEEEE] rounded-lg border border-[#393E46] p-6 hover:shadow-md hover:border-[#00ADB5] transition-all duration-200"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-[#222831]">{expense.description}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${getStatusClass(expense.status)}`}>
                          {expense.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-[#393E46]">
                        <div>
                          <span className="font-medium">Amount:</span> ${expense.amount.toLocaleString()}
                        </div>
                        <div>
                          <span className="font-medium">Category:</span> {expense.category}
                        </div>
                        <div>
                          <span className="font-medium">Date:</span> {new Date(expense.expenseDate).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExpensesPage;