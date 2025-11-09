import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, AlertTriangle, TrendingUp, DollarSign, Calendar, Target } from 'lucide-react';
import { budgetService, authService } from '../services/api';

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  department?: string;
}

interface Budget {
  id: number;
  name: string;
  totalAmount: number;
  spentAmount: number;
  period: string;
  startDate?: string;
  endDate?: string;
  department?: string;
  type: string;
  active: boolean;
  utilizationPercentage: number;
  remainingAmount: number;
  isOverBudget: boolean;
}

interface BudgetFormData {
  name: string;
  totalAmount: number;
  period: string;
  startDate?: string;
  endDate?: string;
  department?: string;
  type: string;
}

const BudgetPage: React.FC = () => {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<BudgetFormData>({
    name: '',
    totalAmount: 0,
    period: 'MONTHLY',
    type: 'DEPARTMENT'
  });

  useEffect(() => {
    loadUserInfo();
    loadBudgets();
  }, []);

  const loadUserInfo = async () => {
    try {
      const response = await authService.getCurrentUser();
      setCurrentUser(response.data);
    } catch (error) {
      console.error('Error loading user info', error);
    }
  };

  const loadBudgets = async () => {
    try {
      setLoading(true);
      const response = await budgetService.getAllBudgets();
      setBudgets(response.data);
    } catch (error) {
      console.error('Error loading budgets', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingBudget) {
        await budgetService.updateBudget(editingBudget.id, formData);
      } else {
        await budgetService.createBudget(formData);
      }
      setShowForm(false);
      setEditingBudget(null);
      resetForm();
      loadBudgets();
    } catch (error) {
      console.error('Error saving budget', error);
    }
  };

  const handleEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setFormData({
      name: budget.name,
      totalAmount: budget.totalAmount,
      period: budget.period,
      startDate: budget.startDate,
      endDate: budget.endDate,
      department: budget.department,
      type: budget.type
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this budget?')) {
      try {
        await budgetService.deleteBudget(id);
        loadBudgets();
      } catch (error) {
        console.error('Error deleting budget', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      totalAmount: 0,
      period: 'MONTHLY',
      type: 'DEPARTMENT'
    });
  };

  const canCreateBudget = currentUser && (currentUser.role === 'MANAGER' || currentUser.role === 'ADMIN');

  const getUtilizationColor = (percentage: number) => {
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 75) return 'text-yellow-600';
    return 'text-green-600';
  };

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-3 border-[#EEEEEE] rounded-full border-t-[#00ADB5] animate-spin mx-auto mb-4"></div>
          <p className="text-[#393E46]">Loading budgets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-[#222831] mb-2">Budget Management</h1>
            <p className="text-[#393E46] text-lg">Manage department and project budgets</p>
            {currentUser && !canCreateBudget && (
              <p className="text-[#393E46]/70 text-sm mt-1">You can view budgets but only managers and admins can create them</p>
            )}
          </div>
          {canCreateBudget && (
            <button
              onClick={() => setShowForm(true)}
              className="bg-[#00ADB5] text-[#EEEEEE] px-6 py-3 rounded-lg hover:bg-[#00ADB5]/90 transition-colors flex items-center gap-2"
            >
              <Plus size={20} />
              Create Budget
            </button>
          )}
        </div>

        {/* Budget Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
            <div className="flex items-center gap-3 mb-4">
              <Target size={24} className="text-[#00ADB5]" />
              <span className="text-[#393E46] font-medium">Total Budgets</span>
            </div>
            <div className="text-3xl font-bold text-[#222831]">{budgets.length}</div>
          </div>

          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
            <div className="flex items-center gap-3 mb-4">
              <DollarSign size={24} className="text-[#00ADB5]" />
              <span className="text-[#393E46] font-medium">Total Allocated</span>
            </div>
            <div className="text-3xl font-bold text-[#222831]">
              ${budgets.reduce((sum, b) => sum + b.totalAmount, 0).toLocaleString()}
            </div>
          </div>

          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp size={24} className="text-[#00ADB5]" />
              <span className="text-[#393E46] font-medium">Total Spent</span>
            </div>
            <div className="text-3xl font-bold text-[#222831]">
              ${budgets.reduce((sum, b) => sum + b.spentAmount, 0).toLocaleString()}
            </div>
          </div>

          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle size={24} className="text-red-600" />
              <span className="text-[#393E46] font-medium">Over Budget</span>
            </div>
            <div className="text-3xl font-bold text-[#222831]">
              {budgets.filter(b => b.isOverBudget).length}
            </div>
          </div>
        </div>

        {/* Budget Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-[#EEEEEE] rounded-xl shadow-xl p-8 w-full max-w-md">
              <h2 className="text-2xl font-bold text-[#222831] mb-6">
                {editingBudget ? 'Edit Budget' : 'Create Budget'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[#393E46] font-medium mb-2">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full p-3 border border-[#393E46] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00ADB5]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[#393E46] font-medium mb-2">Total Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.totalAmount}
                    onChange={(e) => setFormData({ ...formData, totalAmount: parseFloat(e.target.value) })}
                    className="w-full p-3 border border-[#393E46] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00ADB5]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[#393E46] font-medium mb-2">Period</label>
                  <select
                    value={formData.period}
                    onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                    className="w-full p-3 border border-[#393E46] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00ADB5]"
                  >
                    <option value="MONTHLY">Monthly</option>
                    <option value="QUARTERLY">Quarterly</option>
                    <option value="YEARLY">Yearly</option>
                    <option value="CUSTOM">Custom</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#393E46] font-medium mb-2">Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full p-3 border border-[#393E46] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00ADB5]"
                  >
                    <option value="DEPARTMENT">Department</option>
                    <option value="USER">User</option>
                    <option value="CATEGORY">Category</option>
                    <option value="PROJECT">Project</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#393E46] font-medium mb-2">Department</label>
                  <input
                    type="text"
                    value={formData.department || ''}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full p-3 border border-[#393E46] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00ADB5]"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-[#00ADB5] text-[#EEEEEE] py-3 rounded-lg hover:bg-[#00ADB5]/90 transition-colors"
                  >
                    {editingBudget ? 'Update' : 'Create'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingBudget(null);
                      resetForm();
                    }}
                    className="flex-1 bg-[#393E46] text-[#EEEEEE] py-3 rounded-lg hover:bg-[#393E46]/90 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Budget List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {budgets.map((budget) => (
            <div key={budget.id} className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-[#222831] mb-1">{budget.name}</h3>
                  <p className="text-[#393E46] text-sm">{budget.department || 'No Department'}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(budget)}
                    className="p-2 text-[#00ADB5] hover:bg-[#00ADB5]/10 rounded-lg transition-colors"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(budget.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-[#393E46]">Spent</span>
                  <span className="font-medium text-[#222831]">
                    ${budget.spentAmount.toLocaleString()} / ${budget.totalAmount.toLocaleString()}
                  </span>
                </div>

                <div className="w-full bg-[#393E46]/20 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      budget.isOverBudget ? 'bg-red-500' : 'bg-[#00ADB5]'
                    }`}
                    style={{ width: `${Math.min(budget.utilizationPercentage, 100)}%` }}
                  ></div>
                </div>

                <div className="flex justify-between text-sm">
                  <span className={`font-medium ${getUtilizationColor(budget.utilizationPercentage)}`}>
                    {budget.utilizationPercentage.toFixed(1)}% used
                  </span>
                  <span className="text-[#393E46]">
                    ${budget.remainingAmount.toLocaleString()} remaining
                  </span>
                </div>
              </div>

              {budget.isOverBudget && (
                <div className="flex items-center gap-2 p-3 bg-red-50 rounded-lg border border-red-200">
                  <AlertTriangle size={16} className="text-red-600" />
                  <span className="text-red-700 text-sm font-medium">Over budget!</span>
                </div>
              )}

              <div className="flex items-center gap-2 mt-3 text-[#393E46] text-sm">
                <Calendar size={14} />
                <span>{budget.period}</span>
                <span className="mx-2">•</span>
                <span>{budget.type}</span>
              </div>
            </div>
          ))}
        </div>

        {budgets.length === 0 && (
          <div className="text-center py-12">
            <Target size={48} className="text-[#393E46]/50 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-[#393E46] mb-2">No budgets found</h3>
            <p className="text-[#393E46]/70 mb-6">Create your first budget to start tracking expenses</p>
            {canCreateBudget && (
              <button
                onClick={() => setShowForm(true)}
                className="bg-[#00ADB5] text-[#EEEEEE] px-6 py-3 rounded-lg hover:bg-[#00ADB5]/90 transition-colors inline-flex items-center gap-2"
              >
                <Plus size={20} />
                Create Budget
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BudgetPage;