import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

interface InvoiceData {
  invoiceNumber: string;
  vendorName: string;
  amount: number;
  invoiceDate: string;
  dueDate: string;
}

interface ExpenseData {
  description: string;
  amount: number;
  category: string;
  expenseDate: string;
  userId: number;
}

interface BudgetData {
  name: string;
  totalAmount: number;
  spentAmount?: number;
  period: string;
  startDate?: string;
  endDate?: string;
  department?: string;
  type: string;
  active?: boolean;
}

interface CategoryData {
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  type: string;
  active?: boolean;
  requiresReceipt?: boolean;
  taxRate?: number;
}

interface ReportData {
  name: string;
  description?: string;
  type: string;
  format: string;
  startDate: string;
  endDate: string;
  filters?: string;
  department?: string;
  scheduled?: boolean;
  scheduleFrequency?: string;
}

export const authService = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  register: (firstName: string, lastName: string, email: string, password: string, role: string) =>
    api.post('/auth/register', { firstName, lastName, email, password, role }),
  getCurrentUser: () => api.get('/auth/user'),
};

export const cardService = {
  issueCard: (userId: number, type: string, limit: number) => api.post('/cards/issue', { userId, type, limit }),
  getCardsByUser: (userId: number) => api.get(`/cards/user/${userId}`),
};

export const invoiceService = {
  createInvoice: (invoice: InvoiceData) => api.post('/invoices', invoice),
  getAllInvoices: () => api.get('/invoices'),
  approveInvoice: (id: number, approverId: number) => api.put(`/invoices/${id}/approve?approverId=${approverId}`),
};

export const receiptService = {
  uploadReceipt: (file: File, userId: number, amount: number) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('userId', userId.toString());
    formData.append('amount', amount.toString());
    return api.post('/receipts/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getReceiptsByUser: (userId: number) => api.get(`/receipts/user/${userId}`),
};

export const expenseService = {
  submitExpense: (expense: ExpenseData) => api.post('/expenses', expense),
  getExpensesByUser: (userId: number) => api.get(`/expenses/user/${userId}`),
  approveExpense: (id: number, approverId: number) => api.put(`/expenses/${id}/approve?approverId=${approverId}`),
  rejectExpense: (id: number, approverId: number) => api.put(`/expenses/${id}/reject?approverId=${approverId}`),
  getAllExpenses: () => api.get('/expenses'),
};

export const budgetService = {
  getAllBudgets: () => api.get('/budgets'),
  getBudgetsByDepartment: (department: string) => api.get(`/budgets/department/${department}`),
  getBudgetsByUser: (userId: number) => api.get(`/budgets/user/${userId}`),
  getBudgetById: (id: number) => api.get(`/budgets/${id}`),
  createBudget: (budget: BudgetData) => api.post('/budgets', budget),
  updateBudget: (id: number, budget: BudgetData) => api.put(`/budgets/${id}`, budget),
  deleteBudget: (id: number) => api.delete(`/budgets/${id}`),
  recalculateBudgetSpending: () => api.post('/budgets/recalculate'),
  getBudgetsNearLimit: (threshold?: number) => api.get(`/budgets/alerts?threshold=${threshold || 80}`),
};

export const categoryService = {
  getAllCategories: () => api.get('/categories'),
  getAllCategoriesIncludingInactive: () => api.get('/categories/all'),
  getCategoriesByType: (type: string) => api.get(`/categories/type/${type}`),
  getCategoryById: (id: number) => api.get(`/categories/${id}`),
  createCategory: (category: CategoryData) => api.post('/categories', category),
  updateCategory: (id: number, category: CategoryData) => api.put(`/categories/${id}`, category),
  deleteCategory: (id: number) => api.delete(`/categories/${id}`),
  getCategoriesRequiringReceipt: () => api.get('/categories/receipt-required'),
  initializeDefaultCategories: () => api.post('/categories/initialize'),
};

export const reportService = {
  generateExpenseSummary: (startDate: string, endDate: string, department?: string, userId?: number) =>
    api.get('/reports/expense-summary', { params: { startDate, endDate, department, userId } }),
  generateBudgetUtilization: (department?: string) =>
    api.get('/reports/budget-utilization', { params: { department } }),
  generateCategoryAnalysis: (startDate: string, endDate: string) =>
    api.get('/reports/category-analysis', { params: { startDate, endDate } }),
  generateDepartmentSpending: (startDate: string, endDate: string) =>
    api.get('/reports/department-spending', { params: { startDate, endDate } }),
  exportPdf: (reportType: string, startDate: string, endDate: string, department?: string, userId?: number) =>
    api.get('/reports/export/pdf', {
      params: { reportType, startDate, endDate, department, userId },
      responseType: 'blob'
    }),
  exportExcel: (reportType: string, startDate: string, endDate: string, department?: string, userId?: number) =>
    api.get('/reports/export/excel', {
      params: { reportType, startDate, endDate, department, userId },
      responseType: 'blob'
    }),
  saveReport: (report: ReportData) => api.post('/reports', report),
  getAllReports: () => api.get('/reports'),
  getReportById: (id: number) => api.get(`/reports/${id}`),
  deleteReport: (id: number) => api.delete(`/reports/${id}`),
};

export default api;