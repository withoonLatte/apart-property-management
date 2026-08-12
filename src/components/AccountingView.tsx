import React, { useState } from 'react';
import { Transaction, Room } from '../types/property';
import { TrendingUp, TrendingDown, DollarSign, Plus, Trash2, Filter, Calendar, X, FileText, Download, PieChart, ToggleLeft } from 'lucide-react';

interface AccountingViewProps {
  transactions: Transaction[];
  rooms: Room[];
  onAddTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (txId: string) => void;
}

export const AccountingView: React.FC<AccountingViewProps> = ({
  transactions,
  rooms,
  onAddTransaction,
  onDeleteTransaction,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);

  // Helper date calculations
  const getTodayDate = () => {
    return new Date().toISOString().slice(0, 10);
  };
  const getCurrentMonthStr = () => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  };
  const getFirstDayOfMonth = (monthYearStr: string) => {
    return `${monthYearStr}-01`;
  };
  const getLastDayOfMonth = (monthYearStr: string) => {
    const [year, month] = monthYearStr.split('-').map(Number);
    const lastDay = new Date(year, month, 0).getDate();
    return `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  };

  // Filter Modes: 'monthly' (เลือกเฉพาะเดือน) or 'custom' (กำหนดช่วงเวลา)
  const [filterMode, setFilterMode] = useState<'monthly' | 'custom'>('monthly');
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthStr());
  
  // Date Range state
  const [startDate, setStartDate] = useState(getFirstDayOfMonth(getCurrentMonthStr()));
  const [endDate, setEndDate] = useState(getLastDayOfMonth(getCurrentMonthStr()));
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');

  // When month changes in monthly mode, update start and end dates
  const handleMonthChange = (monthStr: string) => {
    setSelectedMonth(monthStr);
    setStartDate(getFirstDayOfMonth(monthStr));
    setEndDate(getLastDayOfMonth(monthStr));
  };

  // When switching back to monthly mode, reset start/end date based on selectedMonth
  const handleModeSwitch = (mode: 'monthly' | 'custom') => {
    setFilterMode(mode);
    if (mode === 'monthly') {
      setStartDate(getFirstDayOfMonth(selectedMonth));
      setEndDate(getLastDayOfMonth(selectedMonth));
    }
  };

  // Form State
  const [date, setDate] = useState(getTodayDate());
  const [type, setType] = useState<'income' | 'expense'>('income');
  const [category, setCategory] = useState('ค่าเช่าและสาธารณูปโภค');
  const [customCategory, setCustomCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState('');

  // Popular categories
  const incomeCategories = ['ค่าเช่าและสาธารณูปโภค', 'เงินประกันแรกเข้า', 'ค่าคีย์การ์ด/ค่าปรับ', 'อื่นๆ'];
  const expenseCategories = [
    'ค่าไฟฟ้า (หลวง)',
    'ค่าน้ำประปา (หลวง)',
    'ค่าบำรุงรักษา/ค่าซ่อมแซม',
    'ค่าจ้างพนักงาน/แม่บ้าน',
    'ค่าอินเทอร์เน็ต/ส่วนกลาง',
    'ภาษีและประกันภัย',
    'อื่นๆ',
  ];

  const handleTypeChange = (newType: 'income' | 'expense') => {
    setType(newType);
    setCategory(newType === 'income' ? incomeCategories[0] : expenseCategories[0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      alert('กรุณากรอกจำนวนเงินให้ถูกต้อง');
      return;
    }

    const finalCategory = category === 'อื่นๆ' ? customCategory.trim() || 'อื่นๆ' : category;

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      propertyId: 'prop-001',
      date,
      type,
      category: finalCategory,
      amount: Number(amount),
      description: description.trim(),
      roomId: selectedRoomId || undefined,
    };

    onAddTransaction(newTx);
    setShowAddModal(false);
    
    // Reset Form
    setDate(getTodayDate());
    setAmount('');
    setDescription('');
    setSelectedRoomId('');
  };

  // Filter transactions by date range
  const filteredTransactions = transactions.filter((tx) => {
    const matchesStartDate = !startDate || tx.date >= startDate;
    const matchesEndDate = !endDate || tx.date <= endDate;
    const matchesType = typeFilter === 'all' || tx.type === typeFilter;
    return matchesStartDate && matchesEndDate && matchesType;
  });

  // Calculate totals
  const totalIncome = filteredTransactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpense = filteredTransactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const netProfit = totalIncome - totalExpense;

  // Group by category for monthly summary
  const incomeGrouped: { [key: string]: number } = {};
  const expenseGrouped: { [key: string]: number } = {};

  filteredTransactions.forEach((tx) => {
    if (tx.type === 'income') {
      incomeGrouped[tx.category] = (incomeGrouped[tx.category] || 0) + tx.amount;
    } else {
      expenseGrouped[tx.category] = (expenseGrouped[tx.category] || 0) + tx.amount;
    }
  });

  // Export to Excel (CSV with UTF-8 BOM for Thai support)
  const handleExportExcel = () => {
    let csvContent = '\uFEFF'; // UTF-8 BOM
    csvContent += `รายงานบัญชีรายรับ-รายจ่าย อพาร์ทเม้นท์\n`;
    csvContent += `รูปแบบตัวกรอง, ${filterMode === 'monthly' ? `รายเดือน (${selectedMonth})` : `กำหนดช่วงเวลาเอง`}\n`;
    csvContent += `ช่วงเวลาวันที่, ${startDate} ถึง ${endDate}\n\n`;

    csvContent += `1. สรุปยอดดุลการเงิน,,,\n`;
    csvContent += `รายรับรวมทั้งหมด (บาท), ${totalIncome}\n`;
    csvContent += `รายจ่ายรวมทั้งหมด (บาท), ${totalExpense}\n`;
    csvContent += `กำไรสุทธิคงเหลือ (บาท), ${netProfit}\n\n`;

    csvContent += `2. สรุปยอดแยกตามหมวดหมู่,,,\n`;
    csvContent += `ประเภท, หมวดหมู่, จำนวนเงิน (บาท)\n`;
    Object.keys(incomeGrouped).forEach((cat) => {
      csvContent += `รายรับ, ${cat}, ${incomeGrouped[cat]}\n`;
    });
    Object.keys(expenseGrouped).forEach((cat) => {
      csvContent += `รายจ่าย, ${cat}, ${expenseGrouped[cat]}\n`;
    });
    csvContent += `\n`;

    csvContent += `3. รายการธุรกรรมทั้งหมด,,,,,,\n`;
    csvContent += `วันที่ทำรายการ, ประเภท, หมวดหมู่, คำอธิบายรายการ, ลิงก์ห้องพัก, จำนวนเงิน (บาท)\n`;
    filteredTransactions.forEach((tx) => {
      const escapedDesc = `"${tx.description.replace(/"/g, '""')}"`;
      csvContent += `${tx.date}, ${tx.type === 'income' ? 'รายรับ' : 'รายจ่าย'}, ${tx.category}, ${escapedDesc}, ${tx.roomId || '-'}, ${tx.amount}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `รายงานบัญชี_${startDate}_ถึง_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Income Card */}
        <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider block">รายรับรวม (Total Income)</span>
            <span className="text-2xl font-black font-mono text-emerald-600">
              ฿{totalIncome.toLocaleString()}
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Expense Card */}
        <div className="bg-white p-5 rounded-2xl border border-rose-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider block">รายจ่ายรวม (Total Expense)</span>
            <span className="text-2xl font-black font-mono text-rose-600">
              ฿{totalExpense.toLocaleString()}
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <TrendingDown className="w-6 h-6" />
          </div>
        </div>

        {/* Net Profit Card */}
        <div className={`p-5 rounded-2xl border shadow-sm flex items-center justify-between ${
          netProfit >= 0 
            ? 'bg-gradient-to-b from-[#6366F1]/15 to-white border-[#6366F1]/40' 
            : 'bg-gradient-to-b from-rose-50 to-white border-rose-200'
        }`}>
          <div className="space-y-1">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider block">กำไรสุทธิ (Net Balance)</span>
            <span className={`text-2xl font-black font-mono ${netProfit >= 0 ? 'text-[#4338CA]' : 'text-rose-600'}`}>
              ฿{netProfit.toLocaleString()}
            </span>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            netProfit >= 0 ? 'bg-[#6366F1]/20 text-[#4338CA]' : 'bg-rose-100 text-rose-600'
          }`}>
            <DollarSign className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Date Range & Filters Control Panel */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100/80 shadow-premium flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#6366F1]" />
            <span>ระบบสรุปบัญชีและรายงาน</span>
          </h2>
          <p className="text-xs text-slate-500">
            ดูสรุปรายงานการเงินประจำเดือน หรือเลือกกำหนดช่วงเวลา และส่งออก Excel
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Mode Switcher Toggle */}
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-600">
            <button
              onClick={() => handleModeSwitch('monthly')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filterMode === 'monthly' ? 'bg-white text-slate-900 shadow-sm' : 'hover:text-slate-950'
              }`}
            >
              รายเดือน
            </button>
            <button
              onClick={() => handleModeSwitch('custom')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filterMode === 'custom' ? 'bg-white text-slate-900 shadow-sm' : 'hover:text-slate-950'
              }`}
            >
              กำหนดเอง
            </button>
          </div>

          {/* Monthly Mode inputs */}
          {filterMode === 'monthly' ? (
            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold animate-in fade-in duration-100">
              <span>เลือกเดือน:</span>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => handleMonthChange(e.target.value)}
                className="border border-[#D2C4B4]/60 rounded-xl px-2.5 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1] font-mono text-xs"
              />
            </div>
          ) : (
            /* Custom Range Mode inputs */
            <div className="flex items-center gap-2.5 animate-in fade-in duration-100">
              <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold">
                <span>เริ่มต้น:</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="border border-[#D2C4B4]/60 rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#6366F1] font-mono text-xs"
                />
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold">
                <span>สิ้นสุด:</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="border border-[#D2C4B4]/60 rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#6366F1] font-mono text-xs"
                />
              </div>
            </div>
          )}

          {/* Type selector */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
            className="text-xs font-semibold bg-white border border-[#D2C4B4]/60 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
          >
            <option value="all">ทุกรายการ</option>
            <option value="income">เฉพาะรายรับ</option>
            <option value="expense">เฉพาะรายจ่าย</option>
          </select>

          {/* Excel Export Button */}
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-all border border-emerald-200"
            title="ดาวน์โหลดไฟล์สำหรับเปิดใน Excel"
          >
            <Download className="w-4 h-4" />
            <span>ส่งออก Excel</span>
          </button>

          {/* Add Transaction Button */}
          <button
            onClick={() => {
              setDate(getTodayDate());
              handleTypeChange('income');
              setShowAddModal(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#6366F1] hover:bg-[#688FA3] active:scale-95 rounded-xl transition-all shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มรายการบัญชี</span>
          </button>
        </div>
      </div>

      {/* Monthly Summary Grouped by Category */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Income Grouped Summary */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="font-bold text-emerald-800 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
            <PieChart className="w-4 h-4 text-emerald-600" />
            <span>สรุปยอดรายรับตามหมวดหมู่</span>
          </h3>
          <div className="space-y-2">
            {Object.keys(incomeGrouped).length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4 text-center">ไม่มีข้อมูลรายรับในช่วงเวลาที่เลือก</p>
            ) : (
              Object.keys(incomeGrouped).map((cat) => (
                <div key={cat} className="flex justify-between items-center text-xs py-1">
                  <span className="font-medium text-slate-700">{cat}</span>
                  <strong className="font-mono text-emerald-600 text-sm">฿{incomeGrouped[cat].toLocaleString()}</strong>
                </div>
              ))
            )}
            <div className="border-t border-slate-100 pt-2 flex justify-between items-center text-xs font-bold text-slate-800">
              <span>รวมรายรับทั้งสิ้น:</span>
              <span className="font-mono text-emerald-700 text-base">฿{totalIncome.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Expense Grouped Summary */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="font-bold text-rose-800 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
            <PieChart className="w-4 h-4 text-rose-600" />
            <span>สรุปยอดรายจ่ายตามหมวดหมู่</span>
          </h3>
          <div className="space-y-2">
            {Object.keys(expenseGrouped).length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4 text-center">ไม่มีข้อมูลรายจ่ายในช่วงเวลาที่เลือก</p>
            ) : (
              Object.keys(expenseGrouped).map((cat) => (
                <div key={cat} className="flex justify-between items-center text-xs py-1">
                  <span className="font-medium text-slate-700">{cat}</span>
                  <strong className="font-mono text-rose-600 text-sm">฿{expenseGrouped[cat].toLocaleString()}</strong>
                </div>
              ))
            )}
            <div className="border-t border-slate-100 pt-2 flex justify-between items-center text-xs font-bold text-slate-800">
              <span>รวมรายจ่ายทั้งสิ้น:</span>
              <span className="font-mono text-rose-700 text-base">฿{totalExpense.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Details History Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm space-y-1">
        <div className="bg-slate-50 p-4 border-b border-slate-200 flex justify-between items-center">
          <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
            รายละเอียดรายการบัญชีในช่วงเวลา ({filteredTransactions.length} รายการ)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-slate-600 border-b border-slate-200 font-bold">
                <th className="py-3 px-4">วันที่ทำรายการ</th>
                <th className="py-3 px-4">ประเภท</th>
                <th className="py-3 px-4">หมวดหมู่</th>
                <th className="py-3 px-4">คำอธิบายรายการ</th>
                <th className="py-3 px-4 text-right">จำนวนเงิน (บาท)</th>
                <th className="py-3 px-4 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 italic">
                    ไม่มีรายการธุรกรรมการเงินในช่วงเวลาที่เลือก
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium">{tx.date}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        tx.type === 'income' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                          : 'bg-rose-50 text-rose-700 border border-rose-100'
                      }`}>
                        {tx.type === 'income' ? 'รายรับ' : 'รายจ่าย'}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{tx.category}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {tx.description}
                      {tx.roomId && (
                        <span className="ml-1.5 inline-block font-mono bg-slate-100 text-slate-600 font-bold px-1.5 py-0.5 rounded text-[10px]">
                          ห้อง {tx.roomId}
                        </span>
                      )}
                    </td>
                    <td className={`py-3 px-4 text-right font-mono font-bold text-sm ${
                      tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      {tx.type === 'income' ? '+' : '-'}{tx.amount.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => {
                          if (window.confirm('คุณแน่ใจหรือว่าต้องการลบรายการบัญชีนี้?')) {
                            onDeleteTransaction(tx.id);
                          }
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="ลบรายการนี้"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Transaction Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-slate-900 text-white p-5 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#6366F1]" />
                <h3 className="text-base font-bold">เพิ่มรายการบัญชีใหม่</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              
              {/* Type Switcher */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">ประเภทรายการ</label>
                <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => handleTypeChange('income')}
                    className={`py-2 rounded-lg font-bold text-center transition-all ${
                      type === 'income'
                        ? 'bg-white text-emerald-600 shadow-sm border border-slate-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    รายรับ (+)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTypeChange('expense')}
                    className={`py-2 rounded-lg font-bold text-center transition-all ${
                      type === 'expense'
                        ? 'bg-white text-rose-600 shadow-sm border border-slate-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    รายจ่าย (-)
                  </button>
                </div>
              </div>

              {/* Date Input */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">วันที่ทำรายการ</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-800 focus:ring-2 focus:ring-[#6366F1]"
                />
              </div>

              {/* Category Select */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">หมวดหมู่รายการ</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-800 focus:ring-2 focus:ring-[#6366F1]"
                >
                  {(type === 'income' ? incomeCategories : expenseCategories).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Custom Category Input if 'อื่นๆ' is selected */}
              {category === 'อื่นๆ' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ระบุหมวดหมู่อื่นๆ</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น ค่าขยะส่วนกลาง, ค่าปรับคีย์การ์ด"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-850"
                  />
                </div>
              )}

              {/* Amount Input */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">จำนวนเงิน (บาท)</label>
                <input
                  type="number"
                  required
                  placeholder="เช่น 1500"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-900 font-bold font-mono text-base focus:ring-2 focus:ring-[#6366F1]"
                />
              </div>

              {/* Optional Room selector */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">ห้องพักที่เกี่ยวข้อง (ไม่บังคับ)</label>
                <select
                  value={selectedRoomId}
                  onChange={(e) => setSelectedRoomId(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-800 focus:ring-2 focus:ring-[#6366F1]"
                >
                  <option value="">-- ไม่ระบุ --</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.roomNumber}>
                      ห้อง {r.roomNumber}
                    </option>
                  ))}
                </select>
              </div>

              {/* Description Notes */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">คำอธิบายเพิ่มเติม / หมายเหตุ</label>
                <textarea
                  placeholder="รายละเอียดรายการบัญชีสั้นๆ"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-850 h-16 resize-none"
                />
              </div>

              {/* Footer Buttons */}
              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#6366F1] hover:bg-[#688FA3] text-white font-bold rounded-xl shadow-sm"
                >
                  ยืนยันบันทึก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
