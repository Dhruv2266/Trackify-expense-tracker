import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import ThemeToggle from './ThemeToggle';
import CurrencySelector from './CurrencySelector';

const Layout = () => {
    return (
        <div className="flex min-h-screen bg-gray-50 dark:bg-darkBg">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                {/* Header */}
                <header className="h-16 border-b border-gray-200 dark:border-darkBorder bg-white/80 dark:bg-darkCard/80 backdrop-blur-sm sticky top-0 z-10 flex items-center justify-end px-6 transition-colors duration-200">
                    <div className="flex items-center gap-4">
                        <CurrencySelector />
                        <ThemeToggle />
                    </div>
                </header>

                {/* Main Content Area */}
                <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
