import React, { useState, useEffect } from 'react';
import { Receipt, ArrowLeft } from 'lucide-react';
import { receiptService } from '../services/api';

interface ReceiptsPageProps {
  userId: number;
  onBack: () => void;
}

interface ReceiptItem {
  id: number;
  fileName: string;
  amount: number;
  category: string;
  uploadDate: string;
}

const ReceiptsPage: React.FC<ReceiptsPageProps> = ({ userId, onBack }) => {
  const [receipts, setReceipts] = useState<ReceiptItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReceipts = async () => {
      try {
        setLoading(true);
        const response = await receiptService.getReceiptsByUser(userId);
        setReceipts(response.data);
      } catch (error) {
        console.error('Error loading receipts', error);
      } finally {
        setLoading(false);
      }
    };

    loadReceipts();
  }, [userId]);

  const totalAmount = receipts.reduce((sum, receipt) => sum + receipt.amount, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#EEEEEE] p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-3 border-[#EEEEEE] rounded-full border-t-[#00ADB5] animate-spin mx-auto mb-4"></div>
          <p className="text-[#393E46]">Loading receipts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EEEEEE] p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 bg-[#393E46] text-[#EEEEEE] rounded-lg hover:bg-[#222831] transition-all duration-200"
          >
            <ArrowLeft size={20} />
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-[#222831]">My Receipts</h1>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6 text-center">
            <div className="text-2xl font-bold text-[#00ADB5] mb-2">{receipts.length}</div>
            <div className="text-[#393E46] font-medium">Total Receipts</div>
          </div>
          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6 text-center">
            <div className="text-2xl font-bold text-[#222831] mb-2">${totalAmount.toLocaleString()}</div>
            <div className="text-[#393E46] font-medium">Total Amount</div>
          </div>
          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6 text-center">
            <div className="text-2xl font-bold text-[#00ADB5] mb-2">
              {new Set(receipts.map(r => r.category)).size}
            </div>
            <div className="text-[#393E46] font-medium">Categories</div>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-8">
          <div className="flex items-center gap-3 mb-6">
            <Receipt size={24} className="text-[#00ADB5]" />
            <h2 className="text-2xl font-semibold text-[#222831]">Receipt History</h2>
          </div>

          {receipts.length === 0 ? (
            <div className="text-center py-12">
              <Receipt size={48} className="text-[#393E46] mx-auto mb-4" />
              <p className="text-[#393E46] text-lg">No receipts uploaded yet.</p>
              <p className="text-[#393E46]/70 mt-2">Upload your first receipt to get started.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {receipts.map((receipt) => (
                <div
                  key={receipt.id}
                  className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <Receipt size={20} className="text-[#00ADB5]" />
                    <span className="text-sm font-medium text-[#393E46]">Receipt</span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-[#393E46] mb-1">File Name</p>
                      <p className="text-sm font-medium text-[#222831] truncate" title={receipt.fileName}>
                        {receipt.fileName}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-[#393E46] mb-1">Amount</p>
                        <p className="text-lg font-semibold text-[#00ADB5]">
                          ${receipt.amount.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-[#393E46] mb-1">Category</p>
                        <p className="text-sm font-medium text-[#222831]">
                          {receipt.category}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#393E46]/20">
                      <p className="text-xs text-[#393E46]">
                        Uploaded: {new Date(receipt.uploadDate).toLocaleDateString()}
                      </p>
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

export default ReceiptsPage;