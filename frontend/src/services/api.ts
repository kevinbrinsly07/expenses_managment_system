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

export const authService = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  register: (firstName: string, lastName: string, email: string, password: string, role: string) =>
    api.post('/auth/register', { firstName, lastName, email, password, role }),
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
};

export default api;