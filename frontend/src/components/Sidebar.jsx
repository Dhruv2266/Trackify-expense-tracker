import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Receipt, FileText } from 'lucide-react';

const Sidebar = () => {
    const navItems = [
        { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
        { name: 'Expenses', path: '/expenses', icon: <Receipt size={20} /> },
        { name: 'Invoices', path: '/invoices', icon: <FileText size={20} /> },
    ];

    return (
        <div className="w-64 bg-white dark:bg-darkCard border-r border-gray-200 dark:border-darkBorder h-screen sticky top-0 flex flex-col transition-colors duration-200">
            <div className="p-6">
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brandAccent to-violet-400">
                    Trackify
                </h1>
            </div>

            <nav className="flex-1 px-4 space-y-2 mt-4">
                {navItems.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${isActive
                                ? 'bg-brandAccent text-white shadow-md'
                                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-darkBorder hover:text-gray-900 dark:hover:text-white'
                            }`
                        }
                    >
                        {item.icon}
                        {item.name}
                    </NavLink>
                ))}
            </nav>

            <div className="p-6 border-t border-gray-200 dark:border-darkBorder flex justify-center">
                <p className="text-xs text-gray-400">Trackify v2.0</p>
            </div>
        </div>
    );
};

export default Sidebar;
