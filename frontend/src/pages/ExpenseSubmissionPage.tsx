import React, { useState, useEffect } from 'react';
import { DollarSign, ArrowLeft } from 'lucide-react';
import { expenseService, authService } from '../services/api';

interface ExpenseSubmissionPageProps {
  userId: number;
  onBack: () => void;
}

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  department?: string;
}

const ExpenseSubmissionPage: React.FC<ExpenseSubmissionPageProps> = ({ userId, onBack }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [expenseDate, setExpenseDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    loadUserInfo();
  }, []);

  const loadUserInfo = async () => {
    try {
      const response = await authService.getCurrentUser();
      setCurrentUser(response.data);
      console.log('Current user:', response.data);
    } catch (error) {
      console.error('Error loading user info', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || !category || !expenseDate) return;

    // Check if user has permission to submit expenses
    if (!currentUser || !['EMPLOYEE', 'MANAGER', 'ADMIN'].includes(currentUser.role)) {
      console.error('User does not have permission to submit expenses. Current user:', currentUser);
      alert('You do not have permission to submit expenses. Please contact your administrator.');
      return;
    }

    try {
      setLoading(true);
      console.log('Submitting expense with data:', {
        description,
        amount: parseFloat(amount),
        category,
        expenseDate: new Date(expenseDate).toISOString(),
        userId,
      });

      await expenseService.submitExpense({
        description,
        amount: parseFloat(amount),
        category,
        expenseDate: new Date(expenseDate).toISOString(),
        userId,
      });
      setSuccess('Expense submitted successfully!');
      setDescription('');
      setAmount('');
      setCategory('');
      setExpenseDate('');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error submitting expense', error);
      alert('Failed to submit expense. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EEEEEE] p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 bg-[#393E46] text-[#EEEEEE] rounded-lg hover:bg-[#222831] transition-all duration-200"
          >
            <ArrowLeft size={20} />
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-[#222831]">Submit New Expense</h1>
        </div>

        {/* Main Content */}
        <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-8">
          <div className="flex items-center gap-3 mb-6">
            <DollarSign size={24} className="text-[#00ADB5]" />
            <h2 className="text-2xl font-semibold text-[#222831]">Expense Details</h2>
          </div>

          {success && (
            <div className="mb-6 p-4 bg-[#00ADB5]/10 border border-[#00ADB5]/20 rounded-lg text-[#00ADB5] text-center font-medium">
              {success}
            </div>
          )}

          {/* Debug info */}
          {currentUser && (
            <div className="mb-6 p-4 bg-gray-100 rounded-lg">
              <p className="text-sm text-gray-600">
                <strong>Current User:</strong> {currentUser.firstName} {currentUser.lastName} ({currentUser.email}) | <strong>Role:</strong> {currentUser.role}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block font-semibold text-[#222831] mb-2 text-sm">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter expense description"
                  required
                  className="w-full px-4 py-3 border-2 border-[#393E46] rounded-lg text-base transition-all duration-200 bg-[#EEEEEE] focus:outline-none focus:border-[#00ADB5] focus:ring-4 focus:ring-[#00ADB5]/10"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#222831] mb-2 text-sm">Amount ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  required
                  className="w-full px-4 py-3 border-2 border-[#393E46] rounded-lg text-base transition-all duration-200 bg-[#EEEEEE] focus:outline-none focus:border-[#00ADB5] focus:ring-4 focus:ring-[#00ADB5]/10"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#222831] mb-2 text-sm">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                  className="w-full px-4 py-3 border-2 border-[#393E46] rounded-lg text-base transition-all duration-200 bg-[#EEEEEE] focus:outline-none focus:border-[#00ADB5] focus:ring-4 focus:ring-[#00ADB5]/10"
                >
                  <option value="">Select a category</option>
                  <option value="Office Supplies">Office Supplies</option>
                  <option value="Travel">Travel</option>
                  <option value="Meals">Meals</option>
                  <option value="Software">Software</option>
                  <option value="Equipment">Equipment</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block font-semibold text-[#222831] mb-2 text-sm">Expense Date</label>
                <input
                  type="date"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  required
                  className="w-full px-4 py-3 border-2 border-[#393E46] rounded-lg text-base transition-all duration-200 bg-[#EEEEEE] focus:outline-none focus:border-[#00ADB5] focus:ring-4 focus:ring-[#00ADB5]/10"
                />
              </div>
            </div>

            <div className="mt-8">
              <button
                type="submit"
                className="w-full px-6 py-3 bg-linear-to-r from-[#00ADB5] to-[#393E46] text-[#EEEEEE] border-none rounded-lg text-base font-semibold cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={loading}
              >
                {loading ? (
                  <span className="inline-block w-5 h-5 border-3 border-[#EEEEEE] rounded-full border-t-[#00ADB5] animate-spin"></span>
                ) : (
                  <>
                    <DollarSign size={16} className="mr-2" />
                    Submit Expense
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ExpenseSubmissionPage;