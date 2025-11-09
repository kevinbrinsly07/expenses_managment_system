import React, { useState } from 'react';
import { FileText, Upload } from 'lucide-react';
import { receiptService } from '../services/api';

interface ReceiptUploadProps {
  userId: number;
  onUpload: () => void;
}

const ReceiptUpload: React.FC<ReceiptUploadProps> = ({ userId, onUpload }) => {
  const [file, setFile] = useState<File | null>(null);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !amount) return;

    try {
      setLoading(true);
      await receiptService.uploadReceipt(file, userId, parseFloat(amount));
      onUpload();
      setFile(null);
      setAmount('');
    } catch (error) {
      console.error('Error uploading receipt', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-6">
        <label className="block font-semibold text-gray-700 mb-2 text-sm">Receipt File</label>
        <input
          type="file"
          onChange={handleFileChange}
          accept="image/*,.pdf"
          required
          className="w-full px-3 py-2 border-2 border-dashed border-gray-300 rounded-lg text-base bg-white focus:outline-none focus:border-indigo-500"
        />
        {file && (
          <div className="mt-2 p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600 flex items-center">
            <FileText size={14} className="mr-2" />{file.name} ({(file.size / 1024).toFixed(1)} KB)
          </div>
        )}
      </div>
      <div className="mb-6">
        <label className="block font-semibold text-gray-700 mb-2 text-sm">Amount ($)</label>
        <input
          type="number"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Enter receipt amount"
          required
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg text-base transition-all duration-200 bg-white focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
        />
      </div>
      <div className="mt-6">
        <button type="submit" className="w-full px-6 py-3 bg-linear-to-r from-indigo-600 to-indigo-700 text-white border-none rounded-lg text-base font-semibold cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed" disabled={loading}>
          {loading ? <span className="inline-block w-5 h-5 border-3 border-gray-300 rounded-full border-t-indigo-500 animate-spin"></span> : <><Upload size={16} className="mr-2" />Upload Receipt</>}
        </button>
      </div>
    </form>
  );
};

export default ReceiptUpload;