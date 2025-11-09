import React, { useState, useEffect, useCallback } from 'react';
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
      <div className="dashboard">
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <div className="loading"></div>
          <p style={{ marginTop: '1rem', color: 'var(--gray-600)' }}>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Expense Management Dashboard</h1>
        <p className="dashboard-subtitle">Manage your corporate expenses, receipts, and cards efficiently</p>
      </div>

      {/* Stats Overview */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{cards.length}</div>
          <div className="stat-label">Corporate Cards</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{expenses.length}</div>
          <div className="stat-label">Total Expenses</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{receipts.length}</div>
          <div className="stat-label">Receipts Uploaded</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{invoices.length}</div>
          <div className="stat-label">Invoices</div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        {/* Expense Submission */}
        <div className="card section-card">
          <div className="card-header">
            <h3>💰 Submit Expense</h3>
          </div>
          <div className="card-body">
            <ExpenseSubmission userId={userId} onSubmit={loadData} />
          </div>
        </div>

        {/* Receipt Upload */}
        <div className="card section-card">
          <div className="card-header">
            <h3>📄 Upload Receipt</h3>
          </div>
          <div className="card-body">
            <ReceiptUpload userId={userId} onUpload={loadData} />
          </div>
        </div>

        {/* Corporate Cards */}
        <div className="card">
          <div className="card-header">
            <h3>💳 Corporate Cards</h3>
          </div>
          <div className="card-body">
            {cards.length === 0 ? (
              <p style={{ color: 'var(--gray-500)', textAlign: 'center', padding: '2rem' }}>
                No corporate cards assigned yet.
              </p>
            ) : (
              <ul className="data-list">
                {cards.map((card) => (
                  <li key={card.id} className="data-item">
                    <div className="data-item-content">
                      <div className="data-item-title">
                        **** **** **** {card.cardNumber.slice(-4)}
                      </div>
                      <div className="data-item-meta">
                        Limit: ${card.spendingLimit.toLocaleString()} |
                        Spent: ${card.currentSpent.toLocaleString()}
                      </div>
                    </div>
                    <span className={`status-badge status-active`}>Active</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Expenses */}
        <div className="card">
          <div className="card-header">
            <h3>📊 My Expenses</h3>
          </div>
          <div className="card-body">
            {expenses.length === 0 ? (
              <p style={{ color: 'var(--gray-500)', textAlign: 'center', padding: '2rem' }}>
                No expenses submitted yet.
              </p>
            ) : (
              <ul className="data-list">
                {expenses.map((expense) => (
                  <li key={expense.id} className="data-item">
                    <div className="data-item-content">
                      <div className="data-item-title">{expense.description}</div>
                      <div className="data-item-meta">
                        Amount: ${expense.amount.toLocaleString()}
                      </div>
                    </div>
                    <span className={`status-badge ${getStatusClass(expense.status)}`}>
                      {expense.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Receipts */}
        <div className="card">
          <div className="card-header">
            <h3>🧾 My Receipts</h3>
          </div>
          <div className="card-body">
            {receipts.length === 0 ? (
              <p style={{ color: 'var(--gray-500)', textAlign: 'center', padding: '2rem' }}>
                No receipts uploaded yet.
              </p>
            ) : (
              <ul className="data-list">
                {receipts.map((receipt) => (
                  <li key={receipt.id} className="data-item">
                    <div className="data-item-content">
                      <div className="data-item-title">{receipt.fileName}</div>
                      <div className="data-item-meta">
                        Amount: ${receipt.amount.toLocaleString()} |
                        Category: {receipt.category}
                      </div>
                    </div>
                    <span className="status-badge status-approved">Uploaded</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Invoices */}
        <div className="card">
          <div className="card-header">
            <h3>📋 Invoices</h3>
          </div>
          <div className="card-body">
            {invoices.length === 0 ? (
              <p style={{ color: 'var(--gray-500)', textAlign: 'center', padding: '2rem' }}>
                No invoices available.
              </p>
            ) : (
              <ul className="data-list">
                {invoices.map((invoice) => (
                  <li key={invoice.id} className="data-item">
                    <div className="data-item-content">
                      <div className="data-item-title">
                        {invoice.invoiceNumber} - {invoice.vendorName}
                      </div>
                      <div className="data-item-meta">
                        Amount: ${invoice.amount.toLocaleString()}
                      </div>
                    </div>
                    <span className={`status-badge ${getStatusClass(invoice.status)}`}>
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