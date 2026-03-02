import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import api from '../api';
import { TrendingDown, TrendingUp, DollarSign } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';

const COLORS = ['#8B5CF6', '#EC4899', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#6B7280'];

const Dashboard = () => {
    const { currency } = useCurrency();
    const [stats, setStats] = useState({
        total_expenses: 0,
        total_invoices: 0,
        category_data: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await api.get('/stats/dashboard');
            setStats(response.data);
        } catch (error) {
            console.error("Error fetching stats:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="flex animate-pulse space-x-4 p-8">Loading dashboard...</div>;
    }

    // Sample data for BarChart (monthly) if we don't have enough backend implementation for it
    // But we will just re-use category_data for demonstration since backend doesn't have monthly yet.
    const barData = stats.category_data;

    // Custom tooltips to match dark/light theme
    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-lg rounded-lg p-3 text-sm">
                    <p className="font-semibold text-gray-900 dark:text-white">{`${payload[0].name}`}</p>
                    <p className="text-brandAccent">{`${currency.symbol}${payload[0].value.toFixed(2)}`}</p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard Overview</h1>
                <button className="btn-secondary" onClick={fetchStats}>Refresh</button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="card bg-gradient-to-br from-violet-50 to-white dark:from-darkCard dark:to-darkBg border-violet-100 dark:border-violet-900/30">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-medium text-gray-600 dark:text-gray-400">Total Expenses</h3>
                        <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400">
                            <TrendingDown size={20} />
                        </div>
                    </div>
                    <p className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
                        {currency.symbol}{stats.total_expenses.toFixed(2)}
                    </p>
                </div>

                <div className="card bg-gradient-to-br from-blue-50 to-white dark:from-darkCard dark:to-darkBg border-blue-100 dark:border-blue-900/30">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-medium text-gray-600 dark:text-gray-400">Total Invoices</h3>
                        <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400">
                            <TrendingUp size={20} />
                        </div>
                    </div>
                    <p className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
                        {currency.symbol}{stats.total_invoices.toFixed(2)}
                    </p>
                </div>

                <div className="card bg-gradient-to-br from-amber-50 to-white dark:from-darkCard dark:to-darkBg border-amber-100 dark:border-amber-900/30">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-medium text-gray-600 dark:text-gray-400">Balance Status</h3>
                        <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400">
                            <DollarSign size={20} />
                        </div>
                    </div>
                    <p className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
                        {currency.symbol}{Math.max(0, stats.total_invoices - stats.total_expenses).toFixed(2)}
                    </p>
                    <p className="text-sm mt-2 text-gray-500">Net after expenses</p>
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">

                {/* Expenses by Category (Donut) */}
                <div className="card h-96 flex flex-col">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">Expenses by Category</h3>
                    {stats.category_data.length > 0 ? (
                        <div className="flex-1">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={stats.category_data}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={80}
                                        outerRadius={120}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {stats.category_data.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-gray-400">
                            No expenses recorded yet.
                        </div>
                    )}
                </div>

                {/* Categories Bar Chart */}
                <div className="card h-96 flex flex-col">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">Category Comparison</h3>
                    {stats.category_data.length > 0 ? (
                        <div className="flex-1">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={barData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                                    <XAxis dataKey="name" stroke="#6B7280" />
                                    <YAxis stroke="#6B7280" tickFormatter={(value) => `${currency.symbol}${value}`} />
                                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
                                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                        {barData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-gray-400">
                            No data for comparison.
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default Dashboard;
