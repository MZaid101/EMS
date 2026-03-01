import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';

interface Organization {
    id: string;
    name: string;
    created_at: string;
    users?: any[];
}

export const GlobalAdminDashboard = () => {
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchOrganizations = async () => {
        try {
            setIsLoading(true);
            const response = await api.get('/organizations/');
            setOrganizations(response.data);
        } catch (err: any) {
            console.error('Failed to fetch organizations:', err);
            setError('Failed to load organizations.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchOrganizations();
    }, []);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100">
                {error}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">System Organizations</h2>
                    <p className="text-slate-500 mt-1">Manage all multi-tenant organizations across the platform.</p>
                </div>
                <div className="bg-primary-50 text-primary-700 px-4 py-2 rounded-xl font-medium">
                    {organizations.length} Total Organizations
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {organizations.map(org => (
                    <div key={org.id} className="glass p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-4">
                            <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 font-bold text-xl">
                                {org.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-xs font-medium bg-slate-100 text-slate-500 px-2 py-1 rounded-lg">
                                ID: {org.id.substring(0, 8)}...
                            </span>
                        </div>
                        <h3 className="text-lg font-semibold text-slate-800 mb-1">{org.name}</h3>
                        <div className="text-sm text-slate-500 mb-4 flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            Created {new Date(org.created_at).toLocaleDateString()}
                        </div>

                        {/* We could add generic stats here like user count later */}
                        <div className="pt-4 border-t border-slate-100">
                            <button className="text-primary-600 font-medium text-sm hover:text-primary-700 w-full text-center p-2 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors">
                                View Details (Coming Soon)
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {organizations.length === 0 && (
                <div className="text-center py-12 glass rounded-3xl border border-dashed border-slate-300">
                    <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-slate-800 mb-2">No organizations found</h3>
                    <p className="text-slate-500">When tenant managers sign up, their organizations will appear here.</p>
                </div>
            )}
        </div>
    );
};
