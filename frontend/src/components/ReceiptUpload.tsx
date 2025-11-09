import React, { useState } from 'react';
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
      <div className="form-group">
        <label>Receipt File</label>
        <input
          type="file"
          onChange={handleFileChange}
          accept="image/*,.pdf"
          required
        />
        {file && (
          <div style={{
            marginTop: '0.5rem',
            padding: '0.5rem',
            background: 'var(--gray-50)',
            borderRadius: 'var(--border-radius)',
            fontSize: '0.875rem',
            color: 'var(--gray-600)'
          }}>
            📄 {file.name} ({(file.size / 1024).toFixed(1)} KB)
          </div>
        )}
      </div>
      <div className="form-group">
        <label>Amount ($)</label>
        <input
          type="number"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Enter receipt amount"
          required
        />
      </div>
      <div className="form-group" style={{ marginTop: '1.5rem' }}>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <span className="loading"></span> : '📤 Upload Receipt'}
        </button>
      </div>
    </form>
  );
};

export default ReceiptUpload;