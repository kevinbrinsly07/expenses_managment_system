import React, { useState } from 'react';
import { expenseService } from '../services/api';

interface ExpenseSubmissionProps {
  userId: number;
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
      <div className="form-grid">
        <div className="form-group">
          <label>Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter expense description"
            required
          />
        </div>
        <div className="form-group">
          <label>Amount ($)</label>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            required
          />
        </div>
        <div className="form-group">
          <label>Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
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
        <div className="form-group">
          <label>Expense Date</label>
          <input
            type="date"
            value={expenseDate}
            onChange={(e) => setExpenseDate(e.target.value)}
            required
          />
        </div>
      </div>
      <div className="form-group full-width" style={{ marginTop: '1.5rem' }}>
        <button type="submit" className="btn btn-success" disabled={loading}>
          {loading ? <span className="loading"></span> : '💰 Submit Expense'}
        </button>
      </div>
    </form>
  );
};

export default ExpenseSubmission;