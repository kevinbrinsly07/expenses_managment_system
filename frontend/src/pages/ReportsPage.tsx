import React, { useState, useEffect, useCallback } from 'react';
import { BarChart3, PieChart, TrendingUp, Download, Filter, FileText } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart as RechartsPieChart, Cell, LineChart, Line, ResponsiveContainer, Pie } from 'recharts';
import { reportService, authService } from '../services/api';

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  department?: string;
}

interface ReportData {
  totalExpenses: number;
  totalAmount: number;
  approvedExpenses: number;
  pendingExpenses: number;
  rejectedExpenses: number;
  expensesByCategory: Record<string, number>;
  expensesByStatus: Record<string, number>;
  monthlyTrend: Record<string, number>;
}

const ReportsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('summary');
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'excel'>('pdf');
  const [exporting, setExporting] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  const COLORS = ['#00ADB5', '#393E46', '#222831', '#EEEEEE', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4'];

  useEffect(() => {
    loadUserInfo();
  }, []);

  const loadUserInfo = async () => {
    try {
      const response = await authService.getCurrentUser();
      setCurrentUser(response.data);
    } catch (error) {
      console.error('Error loading user info', error);
    }
  };

  const loadReportData = useCallback(async () => {
    try {
      setLoading(true);
      let response;

      switch (activeTab) {
        case 'summary':
          response = await reportService.generateExpenseSummary(dateRange.startDate, dateRange.endDate);
          break;
        case 'categories':
          response = await reportService.generateCategoryAnalysis(dateRange.startDate, dateRange.endDate);
          break;
        case 'budget':
          response = await reportService.generateBudgetUtilization();
          break;
        case 'departments':
          response = await reportService.generateDepartmentSpending(dateRange.startDate, dateRange.endDate);
          break;
        default:
          return;
      }

      console.log('Report data received:', response.data);
      setReportData(response.data);
    } catch (error) {
      console.error('Error loading report data', error);
      // Set empty data on error to prevent crashes
      setReportData({
        totalExpenses: 0,
        totalAmount: 0,
        approvedExpenses: 0,
        pendingExpenses: 0,
        rejectedExpenses: 0,
        expensesByCategory: {},
        expensesByStatus: {},
        monthlyTrend: {}
      });
    } finally {
      setLoading(false);
    }
  }, [activeTab, dateRange]);

  const canManageReports = currentUser && (currentUser.role === 'MANAGER' || currentUser.role === 'ADMIN');

  useEffect(() => {
    if (canManageReports) {
      loadReportData();
    }
  }, [loadReportData, canManageReports]);

  const exportReport = async () => {
    try {
      setExporting(true);

      let response;
      if (exportFormat === 'pdf') {
        response = await reportService.exportPdf(activeTab, dateRange.startDate, dateRange.endDate);
      } else {
        response = await reportService.exportExcel(activeTab, dateRange.startDate, dateRange.endDate);
      }

      // Create blob and download
      const blob = new Blob([response.data], {
        type: exportFormat === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `expense_report_${activeTab}_${dateRange.startDate}_to_${dateRange.endDate}.${exportFormat === 'pdf' ? 'pdf' : 'xlsx'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting report:', error);
      alert('Failed to export report. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const renderSummaryReport = () => {
    if (!reportData) return null;

    const totalExpenses = Number(reportData.totalExpenses) || 0;
    const totalAmount = typeof reportData.totalAmount === 'object' && reportData.totalAmount !== null
      ? parseFloat(String(reportData.totalAmount))
      : Number(reportData.totalAmount) || 0;
    const approvedExpenses = Number(reportData.approvedExpenses) || 0;

    const statusData = [
      { name: 'Approved', value: approvedExpenses, color: '#00ADB5' },
      { name: 'Pending', value: Number(reportData.pendingExpenses) || 0, color: '#393E46' },
      { name: 'Rejected', value: Number(reportData.rejectedExpenses) || 0, color: '#FF6B6B' }
    ];

    // Safely convert BigDecimal objects to numbers
    const categoryData = reportData.expensesByCategory ? Object.entries(reportData.expensesByCategory).map(([category, amount]: [string, unknown]) => ({
      category,
      amount: typeof amount === 'object' && amount !== null ? parseFloat(String(amount)) : Number(amount) || 0
    })) : [];

    const trendData = reportData.monthlyTrend ? Object.entries(reportData.monthlyTrend).map(([month, amount]: [string, unknown]) => ({
      month,
      amount: typeof amount === 'object' && amount !== null ? parseFloat(String(amount)) : Number(amount) || 0
    })) : [];

    return (
      <div className="space-y-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
            <div className="flex items-center gap-3 mb-4">
              <FileText size={24} className="text-[#00ADB5]" />
              <span className="text-[#393E46] font-medium">Total Expenses</span>
            </div>
            <div className="text-3xl font-bold text-[#222831]">{totalExpenses}</div>
          </div>

          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp size={24} className="text-[#00ADB5]" />
              <span className="text-[#393E46] font-medium">Total Amount</span>
            </div>
            <div className="text-3xl font-bold text-[#222831]">${totalAmount.toLocaleString()}</div>
          </div>

          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
            <div className="flex items-center gap-3 mb-4">
              <BarChart3 size={24} className="text-[#00ADB5]" />
              <span className="text-[#393E46] font-medium">Approved</span>
            </div>
            <div className="text-3xl font-bold text-[#222831]">{approvedExpenses}</div>
          </div>

          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
            <div className="flex items-center gap-3 mb-4">
              <PieChart size={24} className="text-[#00ADB5]" />
              <span className="text-[#393E46] font-medium">Approval Rate</span>
            </div>
            <div className="text-3xl font-bold text-[#222831]">
              {totalExpenses > 0 ? ((approvedExpenses / totalExpenses) * 100).toFixed(1) : 0}%
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Status Distribution */}
          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
            <h3 className="text-xl font-semibold text-[#222831] mb-6">Expense Status Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>

          {/* Monthly Trend */}
          <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
            <h3 className="text-xl font-semibold text-[#222831] mb-6">Monthly Spending Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`$${value}`, 'Amount']} />
                <Line type="monotone" dataKey="amount" stroke="#00ADB5" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
          <h3 className="text-xl font-semibold text-[#222831] mb-6">Spending by Category</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip formatter={(value) => [`$${value}`, 'Amount']} />
              <Bar dataKey="amount" fill="#00ADB5" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  const renderCategoryReport = () => {
    if (!reportData) return null;

    // This would be populated from the category analysis API
    const mockCategoryData = [
      { category: 'Travel', amount: 25000, percentage: 35 },
      { category: 'Meals', amount: 15000, percentage: 21 },
      { category: 'Office Supplies', amount: 12000, percentage: 17 },
      { category: 'Software', amount: 10000, percentage: 14 },
      { category: 'Training', amount: 8000, percentage: 11 },
      { category: 'Other', amount: 2000, percentage: 2 }
    ];

    return (
      <div className="space-y-8">
        <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
          <h3 className="text-xl font-semibold text-[#222831] mb-6">Category Analysis</h3>
          <div className="space-y-4">
            {mockCategoryData.map((item, index) => (
              <div key={item.category} className="flex items-center justify-between p-4 bg-[#393E46]/5 rounded-lg">
                <div className="flex items-center gap-4">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  ></div>
                  <span className="font-medium text-[#222831]">{item.category}</span>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-[#222831]">${item.amount.toLocaleString()}</div>
                  <div className="text-sm text-[#393E46]">{item.percentage}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderBudgetReport = () => {
    return (
      <div className="space-y-8">
        <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
          <h3 className="text-xl font-semibold text-[#222831] mb-6">Budget Utilization</h3>
          <p className="text-[#393E46]">Budget utilization report would be displayed here.</p>
        </div>
      </div>
    );
  };

  const renderDepartmentReport = () => {
    return (
      <div className="space-y-8">
        <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6">
          <h3 className="text-xl font-semibold text-[#222831] mb-6">Department Spending</h3>
          <p className="text-[#393E46]">Department spending analysis would be displayed here.</p>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-3 border-[#EEEEEE] rounded-full border-t-[#00ADB5] animate-spin mx-auto mb-4"></div>
          <p className="text-[#393E46]">Loading reports...</p>
        </div>
      </div>
    );
  }

  if (!canManageReports) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-3 border-[#EEEEEE] rounded-full border-t-[#00ADB5] animate-spin mx-auto mb-4"></div>
          <p className="text-[#393E46]">Access Denied</p>
          <p className="text-[#393E46]/70 mt-2">You need MANAGER or ADMIN role to access reports</p>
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
            <h1 className="text-4xl font-bold text-[#222831] mb-2">Reports & Analytics</h1>
            <p className="text-[#393E46] text-lg">Comprehensive expense analysis and insights</p>
          </div>
          <div className="flex items-center gap-4">
            <select
              value={exportFormat}
              onChange={(e) => setExportFormat(e.target.value as 'pdf' | 'excel')}
              className="p-2 border border-[#393E46] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00ADB5] bg-[#EEEEEE]"
            >
              <option value="pdf">PDF</option>
              <option value="excel">Excel</option>
            </select>
            <button
              onClick={exportReport}
              disabled={exporting}
              className="bg-[#00ADB5] text-[#EEEEEE] px-6 py-3 rounded-lg hover:bg-[#00ADB5]/90 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download size={20} />
              {exporting ? 'Exporting...' : 'Export Report'}
            </button>
          </div>
        </div>

        {/* Date Range Filter */}
        <div className="bg-[#EEEEEE] rounded-xl shadow-lg border border-[#393E46] p-6 mb-8">
          <div className="flex items-center gap-4">
            <Filter size={20} className="text-[#00ADB5]" />
            <span className="font-medium text-[#222831]">Date Range:</span>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
              className="p-2 border border-[#393E46] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00ADB5]"
            />
            <span className="text-[#393E46]">to</span>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
              className="p-2 border border-[#393E46] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00ADB5]"
            />
          </div>
        </div>

        {/* Report Tabs */}
        <div className="flex gap-1 mb-8 bg-[#EEEEEE] rounded-lg p-1 border border-[#393E46]">
          {[
            { id: 'summary', label: 'Expense Summary', icon: BarChart3 },
            { id: 'categories', label: 'Category Analysis', icon: PieChart },
            { id: 'budget', label: 'Budget Utilization', icon: TrendingUp },
            { id: 'departments', label: 'Department Spending', icon: FileText }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-md transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#00ADB5] text-[#EEEEEE]'
                    : 'text-[#393E46] hover:bg-[#393E46]/10'
                }`}
              >
                <Icon size={18} />
                <span className="font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Report Content */}
        {activeTab === 'summary' && renderSummaryReport()}
        {activeTab === 'categories' && renderCategoryReport()}
        {activeTab === 'budget' && renderBudgetReport()}
        {activeTab === 'departments' && renderDepartmentReport()}
      </div>
    </div>
  );
};

export default ReportsPage;