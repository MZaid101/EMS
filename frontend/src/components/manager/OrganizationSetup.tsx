import React, { useState } from 'react';
import { api } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../common/Button';

export const OrganizationSetup = ({ onSuccess }: { onSuccess: () => void }) => {
    const { login, token } = useAuthStore();
    const [orgName, setOrgName] = useState('');
    const [deptName, setDeptName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleCreateOrg = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            // Create organization
            const orgRes = await api.post('/organizations/', { name: orgName });
            const newOrg = orgRes.data;

            // Create initial department
            await api.post(`/organizations/${newOrg.id}/departments`, {
                name: deptName,
                organization_id: newOrg.id
            });

            // Refetch current user to get the updated organization/department links
            const userRes = await api.get('/users/me');

            // Update auth store
            if (token) {
                login(userRes.data, token);
            }

            if (onSuccess) onSuccess();

        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.detail || 'Failed to complete onboarding setup.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="glass w-full p-8 rounded-3xl animate-slide-up border border-slate-200/50 shadow-sm mt-6">
            <div className="text-center mb-8">
                <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center shadow-xl shadow-primary-500/30 mx-auto mb-6">
                    <span className="text-white font-bold text-3xl tracking-tighter">EMS</span>
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Set Up Your Workspace</h2>
                <p className="text-slate-500">Create your organization and first department to unlock the manager dashboard.</p>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-6 text-sm text-center border border-red-100">
                    {error}
                </div>
            )}

            <form onSubmit={handleCreateOrg} className="space-y-6 max-w-md mx-auto">
                <div className="animate-fade-in">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Organization Name</label>
                    <p className="text-xs text-slate-500 mb-2">The name of your company or overall team.</p>
                    <input
                        type="text"
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                        className="w-full rounded-xl border-slate-200 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm p-3 outline-none border bg-white"
                        placeholder="e.g. Acme Corp"
                        required
                    />
                </div>

                <div className="animate-fade-in" style={{ animationDelay: '100ms' }}>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Initial Department Name</label>
                    <p className="text-xs text-slate-500 mb-2">Create your first department to group your employees.</p>
                    <input
                        type="text"
                        value={deptName}
                        onChange={(e) => setDeptName(e.target.value)}
                        className="w-full rounded-xl border-slate-200 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm p-3 outline-none border bg-white"
                        placeholder="e.g. Engineering, HR, Sales"
                        required
                    />
                </div>

                <Button type="submit" className="w-full py-4 text-base" isLoading={isLoading}>
                    Complete Setup
                </Button>
            </form>
        </div>
    );
};
