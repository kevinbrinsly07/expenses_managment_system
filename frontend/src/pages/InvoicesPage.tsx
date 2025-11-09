import React, { useState, useEffect } from 'react';
import { ClipboardList, ArrowLeft } from 'lucide-react';
import { invoiceService } from '../services/api';

interface InvoicesPageProps {
  onBack: () => void;
}

interface Invoice {
  id: number;
  invoiceNumber: string;
  vendorName: string;
  amount: number;
  status: string;
  invoiceDate: string;
}

const InvoicesPage: React.FC<InvoicesPageProps> = ({ onBack }) => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    const loadInvoices = async () => {
      try {
        setLoading(true);
        const response = await invoiceService.getAllInvoices();
        setInvoices(response.data);
      } catch (error) {
        console.error('Error loading invoices', error);
      } finally {
        setLoading(false);
      }
    };

    loadInvoices();
  }, []);

  const getStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
      case 'paid':
        return 'bg-[#00ADB5]/10 text-[#00ADB5]';
      case 'pending':
        return 'bg-yellow-100 text-yellow-600';
      case 'rejected':
        return 'bg-red-100 text-red-600';
      default:
        return 'bg-[#393E46]/10 text-[#393E46]';
    }
  };

  const filteredInvoices = invoices.filter(invoice => {
    if (filter === 'all') return true;
    return invoice.status.toLowerCase() === filter;
  });

  const totalAmount = filteredInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#EEEEEE] p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-3 border-[#EEEEEE] rounded-full border-t-[#00ADB5] animate-spin mx-auto mb-4"></div>
          <p className="text-[#393E46]">Loading invoices...</p>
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
            <h1 className="text-3xl font-bold text-[#222831]">Invoices</h1>
          </div>

          {/* Filter */}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border-2 border-[#393E46] rounded-lg bg-[#EEEEEE] text-[#222831] focus:outline-none focus:border-[#00ADB5]"
          >
            <option value="all">All Invoices</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="paid">Paid</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6 text-center">
            <div className="text-2xl font-bold text-[#00ADB5] mb-2">{filteredInvoices.length}</div>
            <div className="text-[#393E46] font-medium">Total Invoices</div>
          </div>
          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6 text-center">
            <div className="text-2xl font-bold text-[#222831] mb-2">${totalAmount.toLocaleString()}</div>
            <div className="text-[#393E46] font-medium">Total Amount</div>
          </div>
          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6 text-center">
            <div className="text-2xl font-bold text-[#00ADB5] mb-2">
              {filteredInvoices.filter(i => i.status.toLowerCase() === 'paid').length}
            </div>
            <div className="text-[#393E46] font-medium">Paid</div>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-8">
          <div className="flex items-center gap-3 mb-6">
            <ClipboardList size={24} className="text-[#00ADB5]" />
            <h2 className="text-2xl font-semibold text-[#222831]">Invoice Management</h2>
          </div>

          {filteredInvoices.length === 0 ? (
            <div className="text-center py-12">
              <ClipboardList size={48} className="text-[#393E46] mx-auto mb-4" />
              <p className="text-[#393E46] text-lg">
                {filter === 'all' ? 'No invoices available.' : `No ${filter} invoices found.`}
              </p>
              <p className="text-[#393E46]/70 mt-2">
                {filter === 'all' ? 'Invoices will appear here when available.' : `Try changing the filter to see other invoices.`}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredInvoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="bg-[#EEEEEE] rounded-lg border border-[#393E46] p-6 hover:shadow-md hover:border-[#00ADB5] transition-all duration-200"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-[#222831]">
                          {invoice.invoiceNumber} - {invoice.vendorName}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${getStatusClass(invoice.status)}`}>
                          {invoice.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-[#393E46]">
                        <div>
                          <span className="font-medium">Amount:</span> ${invoice.amount.toLocaleString()}
                        </div>
                        <div>
                          <span className="font-medium">Date:</span> {new Date(invoice.invoiceDate).toLocaleDateString()}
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

export default InvoicesPage;