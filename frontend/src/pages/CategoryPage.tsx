import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Tag } from 'lucide-react';
import { categoryService, authService } from '../services/api';

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  department?: string;
}

interface Category {
  id: number;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  type: string;
  active: boolean;
  requiresReceipt: boolean;
  taxRate?: number;
}

const CategoryPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'MISCELLANEOUS',
    requiresReceipt: true,
    taxRate: 0
  });

  useEffect(() => {
    loadUserInfo();
    loadCategories();
  }, []);

  const loadUserInfo = async () => {
    try {
      const response = await authService.getCurrentUser();
      setCurrentUser(response.data);
    } catch (error) {
      console.error('Error loading user info', error);
    }
  };

  const loadCategories = async () => {
    try {
      setLoading(true);
      const response = await categoryService.getAllCategories();
      setCategories(response.data);
    } catch (error) {
      console.error('Error loading categories', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await categoryService.updateCategory(editingCategory.id, formData);
      } else {
        await categoryService.createCategory(formData);
      }
      setShowForm(false);
      setEditingCategory(null);
      resetForm();
      loadCategories();
    } catch (error) {
      console.error('Error saving category', error);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
      type: category.type,
      requiresReceipt: category.requiresReceipt,
      taxRate: category.taxRate || 0
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await categoryService.deleteCategory(id);
        loadCategories();
      } catch (error) {
        console.error('Error deleting category', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      type: 'MISCELLANEOUS',
      requiresReceipt: true,
      taxRate: 0
    });
  };

  const canManageCategories = currentUser && (currentUser.role === 'MANAGER' || currentUser.role === 'ADMIN');

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-3 border-[#EEEEEE] rounded-full border-t-[#00ADB5] animate-spin mx-auto mb-4"></div>
          <p className="text-[#393E46]">Loading categories...</p>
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
            <h1 className="text-4xl font-bold text-[#222831] mb-2">Category Management</h1>
            <p className="text-[#393E46] text-lg">Manage expense categories</p>
            {currentUser && !canManageCategories && (
              <p className="text-[#393E46]/70 text-sm mt-1">You can view categories but only managers and admins can manage them</p>
            )}
          </div>
          {canManageCategories && (
            <button
              onClick={() => setShowForm(true)}
              className="bg-[#00ADB5] text-[#EEEEEE] px-6 py-3 rounded-lg hover:bg-[#00ADB5]/90 transition-colors flex items-center gap-2"
            >
              <Plus size={20} />
              Add Category
            </button>
          )}
        </div>

        {/* Category Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-[#EEEEEE] rounded-xl shadow-xl p-8 w-full max-w-md">
              <h2 className="text-2xl font-bold text-[#222831] mb-6">
                {editingCategory ? 'Edit Category' : 'Add Category'}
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
                  <label className="block text-[#393E46] font-medium mb-2">Description</label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full p-3 border border-[#393E46] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00ADB5]"
                  />
                </div>

                <div>
                  <label className="block text-[#393E46] font-medium mb-2">Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full p-3 border border-[#393E46] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00ADB5]"
                  >
                    <option value="TRAVEL">Travel</option>
                    <option value="MEALS">Meals</option>
                    <option value="OFFICE_SUPPLIES">Office Supplies</option>
                    <option value="SOFTWARE">Software</option>
                    <option value="HARDWARE">Hardware</option>
                    <option value="TRAINING">Training</option>
                    <option value="MARKETING">Marketing</option>
                    <option value="ENTERTAINMENT">Entertainment</option>
                    <option value="ACCOMMODATION">Accommodation</option>
                    <option value="TRANSPORTATION">Transportation</option>
                    <option value="MISCELLANEOUS">Miscellaneous</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="requiresReceipt"
                    checked={formData.requiresReceipt}
                    onChange={(e) => setFormData({ ...formData, requiresReceipt: e.target.checked })}
                    className="rounded border-[#393E46] focus:ring-[#00ADB5]"
                  />
                  <label htmlFor="requiresReceipt" className="text-[#393E46] font-medium">
                    Requires Receipt
                  </label>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-[#00ADB5] text-[#EEEEEE] py-3 rounded-lg hover:bg-[#00ADB5]/90 transition-colors"
                  >
                    {editingCategory ? 'Update' : 'Add'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingCategory(null);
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

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => (
            <div key={category.id} className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#00ADB5] rounded-lg flex items-center justify-center">
                    <Tag size={20} className="text-[#EEEEEE]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-[#222831]">{category.name}</h3>
                    <p className="text-[#393E46] text-sm">{category.type.replace('_', ' ')}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {canManageCategories && (
                    <>
                      <button
                        onClick={() => handleEdit(category)}
                        className="p-2 text-[#00ADB5] hover:bg-[#00ADB5]/10 rounded-lg transition-colors"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(category.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {category.description && (
                <p className="text-[#393E46] text-sm mb-4">{category.description}</p>
              )}

              <div className="flex items-center justify-between text-sm">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  category.requiresReceipt
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {category.requiresReceipt ? 'Receipt Required' : 'No Receipt Needed'}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  category.active
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {category.active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          ))}
        </div>

        {categories.length === 0 && (
          <div className="text-center py-12">
            <Tag size={48} className="text-[#393E46]/50 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-[#393E46] mb-2">No categories found</h3>
            <p className="text-[#393E46]/70 mb-6">Create your first expense category</p>
            {canManageCategories && (
              <button
                onClick={() => setShowForm(true)}
                className="bg-[#00ADB5] text-[#EEEEEE] px-6 py-3 rounded-lg hover:bg-[#00ADB5]/90 transition-colors inline-flex items-center gap-2"
              >
                <Plus size={20} />
                Add Category
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;