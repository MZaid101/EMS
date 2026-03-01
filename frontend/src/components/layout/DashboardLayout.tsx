import React from 'react';
import { Button } from '../common/Button';
import { useAuthStore } from '../../store/authStore';
import { authService } from '../../services/auth';

interface DashboardLayoutProps {
    children: React.ReactNode;
    userRole: string;
    userName: string;
    onAddEmployee?: () => void;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, userRole, userName, onAddEmployee }) => {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
            {/* Navbar */}
            <header className="glass sticky top-0 z-50 px-6 py-4 flex items-center justify-between border-b border-slate-200/50">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20">
                        <span className="text-white font-bold text-xl tracking-tighter">EMS</span>
                    </div>
                    <h1 className="text-xl font-semibold text-slate-800 tracking-tight hidden sm:block">
                        Remote Hub
                    </h1>
                </div>

                <div className="flex items-center gap-4">
                    {onAddEmployee && (
                        <Button onClick={onAddEmployee} size="sm" className="hidden sm:flex">
                            + Add Employee
                        </Button>
                    )}
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-medium text-slate-900 leading-tight">{userName}</p>
                        <p className="text-xs text-slate-500 font-medium capitalize">{userRole}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden flex-shrink-0">
                            {/* Avatar placeholder */}
                            <div className="w-full h-full flex items-center justify-center bg-primary-100 text-primary-700 font-bold">
                                {userName.charAt(0).toUpperCase()}
                            </div>
                        </div>
                        <button
                            onClick={async () => {
                                try {
                                    await authService.logout();
                                    const { logout } = useAuthStore.getState();
                                    logout();
                                } catch (error) {
                                    console.error("Logout failed", error);
                                }
                            }}
                            className="text-slate-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-red-50"
                            title="Log Out"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 animate-fade-in">
                {/* Mobile Add Button */}
                {onAddEmployee && (
                    <div className="sm:hidden mb-6">
                        <Button onClick={onAddEmployee} className="w-full">
                            + Add New Employee
                        </Button>
                    </div>
                )}
                {children}
            </main>
        </div>
    );
};
