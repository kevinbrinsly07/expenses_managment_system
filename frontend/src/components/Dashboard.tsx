import React, { useState, useEffect, useCallback } from 'react';
import { DollarSign, FileText, CreditCard, BarChart3, Receipt, ClipboardList } from 'lucide-react';
import { cardService, invoiceService, expenseService, receiptService } from '../services/api';
import ExpenseSubmission from './ExpenseSubmission';
import ReceiptUpload from './ReceiptUpload';

interface DashboardProps {
  userId: number;
}

interface Card {
  id: number;
  cardNumber: string;
  spendingLimit: number;
  currentSpent: number;
}

interface Invoice {
  id: number;
  invoiceNumber: string;
  vendorName: string;
  amount: number;
  status: string;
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

const Dashboard: React.FC<DashboardProps> = ({ userId }) => {
  const [cards, setCards] = useState<Card[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [cardsRes, invoicesRes, expensesRes, receiptsRes] = await Promise.all([
        cardService.getCardsByUser(userId),
        invoiceService.getAllInvoices(),
        expenseService.getExpensesByUser(userId),
        receiptService.getReceiptsByUser(userId),
      ]);
      setCards(cardsRes.data);
      setInvoices(invoicesRes.data);
      setExpenses(expensesRes.data);
      setReceipts(receiptsRes.data);
    } catch (error) {
      console.error('Error loading data', error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const getStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
      case 'active':
        return 'status-approved';
      case 'pending':
        return 'status-pending';
      case 'rejected':
        return 'status-rejected';
      default:
        return 'status-pending';
    }
  };

  if (loading) {
    return (
      <div className="p-0">
        <div className="text-center py-16">
          <div className="inline-block w-5 h-5 border-3 border-gray-300 rounded-full border-t-indigo-500 animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-0">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-extrabold mb-2 bg-linear-to-r from-indigo-600 to-cyan-600 bg-clip-text text-transparent">Expense Management Dashboard</h1>
        <p className="text-gray-600 text-xl font-normal">Manage your corporate expenses, receipts, and cards efficiently</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 text-center">
          <div className="text-4xl font-extrabold text-indigo-500 mb-2">{cards.length}</div>
          <div className="text-gray-600 font-medium uppercase tracking-wider text-sm">Corporate Cards</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 text-center">
          <div className="text-4xl font-extrabold text-indigo-500 mb-2">{expenses.length}</div>
          <div className="text-gray-600 font-medium uppercase tracking-wider text-sm">Total Expenses</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 text-center">
          <div className="text-4xl font-extrabold text-indigo-500 mb-2">{receipts.length}</div>
          <div className="text-gray-600 font-medium uppercase tracking-wider text-sm">Receipts Uploaded</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 text-center">
          <div className="text-4xl font-extrabold text-indigo-500 mb-2">{invoices.length}</div>
          <div className="text-gray-600 font-medium uppercase tracking-wider text-sm">Invoices</div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
        {/* Expense Submission */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 col-span-1 lg:col-span-2 xl:col-span-1">
          <div className="bg-linear-to-r from-indigo-600 to-indigo-700 text-white p-6 border-b border-gray-200">
            <h3 className="text-xl font-bold flex items-center gap-2"><DollarSign size={18} />Submit Expense</h3>
          </div>
          <div className="p-6">
            <ExpenseSubmission userId={userId} onSubmit={loadData} />
          </div>
        </div>

        {/* Receipt Upload */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 col-span-1 lg:col-span-2 xl:col-span-1">
          <div className="bg-linear-to-r from-indigo-600 to-indigo-700 text-white p-6 border-b border-gray-200">
            <h3 className="text-xl font-bold flex items-center gap-2"><FileText size={18} />Upload Receipt</h3>
          </div>
          <div className="p-6">
            <ReceiptUpload userId={userId} onUpload={loadData} />
          </div>
        </div>

        {/* Corporate Cards */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
          <div className="bg-linear-to-r from-indigo-600 to-indigo-700 text-white p-6 border-b border-gray-200">
            <h3 className="text-xl font-bold flex items-center gap-2"><CreditCard size={18} />Corporate Cards</h3>
          </div>
          <div className="p-6">
            {cards.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No corporate cards assigned yet.
              </p>
            ) : (
              <ul className="list-none p-0 m-0">
                {cards.map((card) => (
                  <li key={card.id} className="p-4 border border-gray-200 rounded-lg mb-3 bg-white transition-all duration-200 hover:shadow-sm hover:border-gray-300 flex justify-between items-center">
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 mb-1">
                        **** **** **** {card.cardNumber.slice(-4)}
                      </div>
                      <div className="text-gray-600 text-sm">
                        Limit: ${card.spendingLimit.toLocaleString()} |
                        Spent: ${card.currentSpent.toLocaleString()}
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide bg-green-100 text-green-600">Active</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Expenses */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
          <div className="bg-linear-to-r from-indigo-600 to-indigo-700 text-white p-6 border-b border-gray-200">
            <h3 className="text-xl font-bold flex items-center gap-2"><BarChart3 size={18} />My Expenses</h3>
          </div>
          <div className="p-6">
            {expenses.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No expenses submitted yet.
              </p>
            ) : (
              <ul className="list-none p-0 m-0">
                {expenses.map((expense) => (
                  <li key={expense.id} className="p-4 border border-gray-200 rounded-lg mb-3 bg-white transition-all duration-200 hover:shadow-sm hover:border-gray-300 flex justify-between items-center">
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 mb-1">{expense.description}</div>
                      <div className="text-gray-600 text-sm">
                        Amount: ${expense.amount.toLocaleString()}
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${getStatusClass(expense.status) === 'status-approved' ? 'bg-green-100 text-green-600' : getStatusClass(expense.status) === 'status-pending' ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'}`}>
                      {expense.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Receipts */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
          <div className="bg-linear-to-r from-indigo-600 to-indigo-700 text-white p-6 border-b border-gray-200">
            <h3 className="text-xl font-bold flex items-center gap-2"><Receipt size={18} />My Receipts</h3>
          </div>
          <div className="p-6">
            {receipts.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No receipts uploaded yet.
              </p>
            ) : (
              <ul className="list-none p-0 m-0">
                {receipts.map((receipt) => (
                  <li key={receipt.id} className="p-4 border border-gray-200 rounded-lg mb-3 bg-white transition-all duration-200 hover:shadow-sm hover:border-gray-300 flex justify-between items-center">
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 mb-1">{receipt.fileName}</div>
                      <div className="text-gray-600 text-sm">
                        Amount: ${receipt.amount.toLocaleString()} |
                        Category: {receipt.category}
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide bg-green-100 text-green-600">Uploaded</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Invoices */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
          <div className="bg-linear-to-r from-indigo-600 to-indigo-700 text-white p-6 border-b border-gray-200">
            <h3 className="text-xl font-bold flex items-center gap-2"><ClipboardList size={18} />Invoices</h3>
          </div>
          <div className="p-6">
            {invoices.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No invoices available.
              </p>
            ) : (
              <ul className="list-none p-0 m-0">
                {invoices.map((invoice) => (
                  <li key={invoice.id} className="p-4 border border-gray-200 rounded-lg mb-3 bg-white transition-all duration-200 hover:shadow-sm hover:border-gray-300 flex justify-between items-center">
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 mb-1">
                        {invoice.invoiceNumber} - {invoice.vendorName}
                      </div>
                      <div className="text-gray-600 text-sm">
                        Amount: ${invoice.amount.toLocaleString()}
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${getStatusClass(invoice.status) === 'status-approved' ? 'bg-green-100 text-green-600' : getStatusClass(invoice.status) === 'status-pending' ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'}`}>
                      {invoice.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;