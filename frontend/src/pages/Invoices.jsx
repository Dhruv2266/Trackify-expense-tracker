import React, { useState, useEffect } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import api from '../api';
import { useCurrency } from '../context/CurrencyContext';

const Invoices = () => {
    const { currency } = useCurrency();
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modals state
    const [showAddForm, setShowAddForm] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        client: '', amount: '', date: new Date().toISOString().split('T')[0], status: 'Pending'
    });

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        try {
            const response = await api.get('/invoices');
            setInvoices(response.data);
        } catch (error) {
            console.error("Failed to fetch invoices:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this invoice?")) return;
        try {
            await api.delete(`/invoices/${id}`);
            fetchInvoices();
        } catch (error) {
            console.error("Failed to delete:", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/invoices', {
                client: formData.client,
                amount: parseFloat(formData.amount),
                date: formData.date,
                status: formData.status
            });
            setShowAddForm(false);
            setFormData({ client: '', amount: '', date: new Date().toISOString().split('T')[0], status: 'Pending' });
            fetchInvoices();
        } catch (error) {
            console.error("Failed to add invoice:", error);
            alert("Failed to add invoice.");
        }
    };

    const filteredInvoices = invoices.filter(i =>
        i.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
        i.status.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Invoices</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Manage incoming client payments and status.</p>
                </div>

                <div className="flex items-center gap-3">
                    <button onClick={() => setShowAddForm(true)} className="btn-primary flex items-center gap-2">
                        <Plus size={18} /> New Invoice
                    </button>
                </div>
            </div>

            {/* Control Bar */}
            <div className="card p-4 flex items-center">
                <div className="relative w-full max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search client or status..."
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
                                <th className="p-4 font-medium">Date Issued</th>
                                <th className="p-4 font-medium">Client</th>
                                <th className="p-4 font-medium">Status</th>
                                <th className="p-4 font-medium">Amount</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-darkBorder">
                            {loading ? (
                                <tr><td colSpan="5" className="p-8 text-center text-gray-500">Loading...</td></tr>
                            ) : filteredInvoices.length === 0 ? (
                                <tr><td colSpan="5" className="p-8 text-center text-gray-500">No invoices found.</td></tr>
                            ) : (
                                filteredInvoices.map((invoice) => (
                                    <tr key={invoice.id} className="hover:bg-gray-50/50 dark:hover:bg-darkBg/50 transition-colors group">
                                        <td className="p-4 text-gray-900 dark:text-gray-200">{invoice.date}</td>
                                        <td className="p-4 text-gray-900 dark:text-gray-200 font-medium">{invoice.client}</td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium 
                        ${invoice.status === 'Paid' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                                    invoice.status === 'Overdue' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                                        'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                                                {invoice.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-gray-900 dark:text-white font-semibold">{currency.symbol}{invoice.amount.toFixed(2)}</td>
                                        <td className="p-4 text-right">
                                            <button
                                                onClick={() => handleDelete(invoice.id)}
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
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Create Invoice</h3>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Client Name</label>
                                <input required type="text" className="input-field" value={formData.client} onChange={e => setFormData({ ...formData, client: e.target.value })} />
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
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                                <select required className="input-field" value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                                    <option>Pending</option>
                                    <option>Paid</option>
                                    <option>Overdue</option>
                                </select>
                            </div>
                            <div className="pt-4 flex justify-end gap-3">
                                <button type="button" onClick={() => setShowAddForm(false)} className="btn-secondary">Cancel</button>
                                <button type="submit" className="btn-primary">Save Invoice</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Invoices;
