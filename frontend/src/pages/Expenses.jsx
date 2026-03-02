import React, { useState, useEffect } from 'react';
import { Plus, Download, Camera, Search, Trash2 } from 'lucide-react';
import api from '../api';
import ReceiptScannerModal from '../components/ReceiptScannerModal';
import { useCurrency } from '../context/CurrencyContext';

const Expenses = () => {
    const { currency } = useCurrency();
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modals state
    const [showScanner, setShowScanner] = useState(false);
    const [showAddForm, setShowAddForm] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        title: '', vendor: '', amount: '', date: new Date().toISOString().split('T')[0], category: 'Other'
    });

    useEffect(() => {
        fetchExpenses();
    }, []);

    const fetchExpenses = async () => {
        try {
            const response = await api.get('/expenses');
            setExpenses(response.data);
        } catch (error) {
            console.error("Failed to fetch expenses:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = async () => {
        try {
            const response = await api.get('/export-expenses', {
                responseType: 'blob', // Important for downloading files
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'expenses.xlsx');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error("Failed to export:", error);
            alert("Failed to export data.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this expense?")) return;
        try {
            await api.delete(`/expenses/${id}`);
            fetchExpenses();
        } catch (error) {
            console.error("Failed to delete:", error);
        }
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        try {
            await api.post('/expenses', {
                title: formData.title || formData.vendor || "Expense",
                vendor: formData.vendor,
                amount: parseFloat(formData.amount),
                date: formData.date,
                category: formData.category
            });
            setShowAddForm(false);
            setFormData({ title: '', vendor: '', amount: '', date: new Date().toISOString().split('T')[0], category: 'Other' });
            fetchExpenses();
        } catch (error) {
            console.error("Failed to add expense:", error);
            alert("Failed to add expense.");
        }
    };

    const handleScanComplete = (scannedData) => {
        // Populate form with AI extracted data
        setFormData({
            title: `${scannedData.Vendor || 'Unknown'} Receipt`,
            vendor: scannedData.Vendor || '',
            amount: scannedData.Amount ? scannedData.Amount.toString() : '',
            date: scannedData.Date || new Date().toISOString().split('T')[0],
            category: scannedData.Category || 'Other'
        });
        // Open the add form pre-filled
        setShowAddForm(true);
    };

    const filteredExpenses = expenses.filter(e =>
        e.vendor.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Expenses</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Manage and track your outgoing payments.</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <button onClick={handleExport} className="btn-secondary flex items-center gap-2">
                        <Download size={18} /> Export Excel
                    </button>
                    <button onClick={() => setShowScanner(true)} className="btn-secondary flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/40">
                        <Camera size={18} /> Scan Receipt
                    </button>
                    <button onClick={() => setShowAddForm(true)} className="btn-primary flex items-center gap-2">
                        <Plus size={18} /> Add Manual
                    </button>
                </div>
            </div>

            {/* Control Bar */}
            <div className="card p-4 flex items-center">
                <div className="relative w-full max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search vendor or category..."
                        className="input-field pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Data Table */}
            <div className="card overflow-hidden p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 dark:bg-darkBg/50 text-gray-600 dark:text-gray-400 border-b border-gray-100 dark:border-darkBorder">
                                <th className="p-4 font-medium">Date</th>
                                <th className="p-4 font-medium">Vendor</th>
                                <th className="p-4 font-medium">Category</th>
                                <th className="p-4 font-medium">Amount</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-darkBorder">
                            {loading ? (
                                <tr><td colSpan="5" className="p-8 text-center text-gray-500">Loading...</td></tr>
                            ) : filteredExpenses.length === 0 ? (
                                <tr><td colSpan="5" className="p-8 text-center text-gray-500">No expenses found.</td></tr>
                            ) : (
                                filteredExpenses.map((expense) => (
                                    <tr key={expense.id} className="hover:bg-gray-50/50 dark:hover:bg-darkBg/50 transition-colors group">
                                        <td className="p-4 text-gray-900 dark:text-gray-200">{expense.date}</td>
                                        <td className="p-4 text-gray-900 dark:text-gray-200 font-medium">{expense.vendor}</td>
                                        <td className="p-4">
                                            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                                                {expense.category}
                                            </span>
                                        </td>
                                        <td className="p-4 text-gray-900 dark:text-white">{currency.symbol}{expense.amount.toFixed(2)}</td>
                                        <td className="p-4 text-right">
                                            <button
                                                onClick={() => handleDelete(expense.id)}
                                                className="p-2 text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 disabled:opacity-50"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Manual Add Form Modal */}
            {showAddForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-darkCard w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-gray-100 dark:border-darkBorder">
                        <div className="p-6 border-b border-gray-100 dark:border-darkBorder">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Add Expense</h3>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Vendor Name</label>
                                <input required type="text" className="input-field" value={formData.vendor} onChange={e => setFormData({ ...formData, vendor: e.target.value })} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Amount ({currency.symbol})</label>
                                    <input required type="number" step="0.01" min="0" className="input-field" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
                                    <input type="date" required className="input-field" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                                <select required className="input-field" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                                    <option>Food</option>
                                    <option>Transport</option>
                                    <option>Utilities</option>
                                    <option>Office</option>
                                    <option>Software</option>
                                    <option>Other</option>
                                </select>
                            </div>
                            <div className="pt-4 flex justify-end gap-3">
                                <button type="button" onClick={() => setShowAddForm(false)} className="btn-secondary">Cancel</button>
                                <button type="submit" className="btn-primary">Save Expense</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Scanner Modal */}
            <ReceiptScannerModal
                isOpen={showScanner}
                onClose={() => setShowScanner(false)}
                onScanComplete={handleScanComplete}
            />
        </div>
    );
};

export default Expenses;
