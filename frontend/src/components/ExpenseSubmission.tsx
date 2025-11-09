import React, { useState } from 'react';
import { DollarSign } from 'lucide-react';
import { expenseService } from '../services/api';

interface ExpenseSubmissionProps {
  userId: number;
  userRole?: string;
  onSubmit: () => void;
}

const ExpenseSubmission: React.FC<ExpenseSubmissionProps> = ({ userId, onSubmit }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [expenseDate, setExpenseDate] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || !category || !expenseDate) return;

    try {
      setLoading(true);
      await expenseService.submitExpense({
        description,
        amount: parseFloat(amount),
        category,
        expenseDate: new Date(expenseDate).toISOString(),
        userId,
      });
      onSubmit();
      setDescription('');
      setAmount('');
      setCategory('');
      setExpenseDate('');
    } catch (error) {
      console.error('Error submitting expense', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="mb-6">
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
        <div className="mb-6">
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
        <div className="mb-6">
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
        <div className="mb-6">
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
      <div className="mt-6">
        <button type="submit" className="w-full px-6 py-3 bg-linear-to-r from-[#00ADB5] to-[#393E46] text-[#EEEEEE] border-none rounded-lg text-base font-semibold cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed" disabled={loading}>
          {loading ? <span className="inline-block w-5 h-5 border-3 border-[#EEEEEE] rounded-full border-t-[#00ADB5] animate-spin"></span> : <><DollarSign size={16} className="mr-2" />Submit Expense</>}
        </button>
      </div>
    </form>
  );
};

export default ExpenseSubmission;