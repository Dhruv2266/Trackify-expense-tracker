import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { ArrowRight, PieChart, Receipt, Zap } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-gray-50 dark:bg-darkBg transition-colors duration-300 flex flex-col font-sans">
            {/* Navbar */}
            <nav className="flex justify-between items-center p-6 lg:px-12 backdrop-blur-md bg-white/50 dark:bg-darkBg/50 sticky top-0 z-50 border-b border-gray-200 dark:border-darkBorder">
                <div className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brandAccent to-violet-400">
                    Trackify
                </div>
                <div className="flex items-center gap-4">
                    <ThemeToggle />
                    <Link to="/dashboard" className="hidden sm:block text-gray-600 dark:text-gray-300 hover:text-brandAccent font-medium transition-colors">
                        Login
                    </Link>
                    <Link to="/dashboard" className="btn-primary rounded-full px-6">
                        Get Started
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20 relative overflow-hidden">
                {/* Abstract Background Shapes */}
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-brandAccent/20 dark:bg-brandAccent/10 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
                <div className="absolute top-0 right-1/4 w-96 h-96 bg-fuchsia-500/20 dark:bg-fuchsia-500/10 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
                <div className="absolute -bottom-8 left-1/3 w-96 h-96 bg-blue-500/20 dark:bg-blue-500/10 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>

                <div className="relative z-10 max-w-4xl space-y-8">
                    <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                        Manage your finances <br className="hidden md:block" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-brandAccent to-fuchsia-500">
                            with intelligence.
                        </span>
                    </h1>
                    <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
                        The premium expense and invoice tracker featuring AI receipt scanning, interactive dashboards, and effortless Excel exporting.
                    </p>
                    <div className="pt-4 flex flex-col sm:flex-row justify-center gap-4">
                        <Link to="/dashboard" className="btn-primary group text-lg px-8 py-4 rounded-full flex items-center justify-center gap-2 transform hover:scale-105 transition-all w-full sm:w-auto shadow-[0_0_20px_rgba(139,92,246,0.4)]">
                            Open Dashboard
                            <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>
                </div>

                {/* Feature Cards Grid */}
                <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 max-w-6xl mx-auto px-4 w-full">
                    <div className="card text-left bg-white/70 dark:bg-darkCard/70 backdrop-blur-xl border border-white/20 dark:border-white/5 hover:border-brandAccent/50 dark:hover:border-brandAccent/50 transition-all duration-300">
                        <div className="h-12 w-12 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 flex items-center justify-center mb-6">
                            <Zap size={24} />
                        </div>
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">AI Receipt Scanner</h3>
                        <p className="text-gray-600 dark:text-gray-400">
                            Upload an image of your receipt and let Gemini 1.5 Flash instantly extract the vendor, amount, date, and category.
                        </p>
                    </div>

                    <div className="card text-left bg-white/70 dark:bg-darkCard/70 backdrop-blur-xl border border-white/20 dark:border-white/5 hover:border-brandAccent/50 dark:hover:border-brandAccent/50 transition-all duration-300">
                        <div className="h-12 w-12 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-6">
                            <PieChart size={24} />
                        </div>
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">Beautiful Dashboards</h3>
                        <p className="text-gray-600 dark:text-gray-400">
                            Visualize your total expenses and invoices with interactive charts, helping you see where your money goes.
                        </p>
                    </div>

                    <div className="card text-left bg-white/70 dark:bg-darkCard/70 backdrop-blur-xl border border-white/20 dark:border-white/5 hover:border-brandAccent/50 dark:hover:border-brandAccent/50 transition-all duration-300">
                        <div className="h-12 w-12 rounded-lg bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 flex items-center justify-center mb-6">
                            <Receipt size={24} />
                        </div>
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">Excel Exports</h3>
                        <p className="text-gray-600 dark:text-gray-400">
                            Generate fully formatted Excel reports with a single click. Keep your accountant happy and your records clean.
                        </p>
                    </div>
                </div>
            </main>

            {/* Basic Footer */}
            <footer className="py-8 text-center text-gray-500 dark:text-gray-500 text-sm">
                &copy; {new Date().getFullYear()} Trackify. All rights reserved.
            </footer>
        </div>
    );
};

export default LandingPage;
