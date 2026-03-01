import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/common/Button';

export const ForcePasswordChange = () => {
    const navigate = useNavigate();
    const { login, token } = useAuthStore();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setIsLoading(true);
        try {
            // Update password using the dedicated endpoint
            await api.post('/auth/change-password', { new_password: password });

            // Refetch current user to clear the requires_password_change flag
            const userRes = await api.get('/users/me');

            if (token) {
                login(userRes.data, token);
            }

            // Navigate to their respective dashboard
            const role = userRes.data.role?.toLowerCase();
            if (role === 'admin' || role === 'manager') {
                navigate('/manager', { replace: true });
            } else {
                navigate('/employee', { replace: true });
            }
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.detail || 'Failed to update password.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <div className="glass max-w-md w-full p-8 rounded-3xl animate-slide-up">
                <div className="mb-8">
                    <div className="w-16 h-16 bg-amber-500 rounded-2xl flex items-center justify-center shadow-xl shadow-amber-500/30 mb-6 transition-transform">
                        <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800 mb-2">Update Password</h1>
                    <p className="text-sm text-slate-500">For security reasons, you must change your auto-generated password before continuing.</p>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-6 text-sm text-center border border-red-100">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">New Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full rounded-xl border-slate-200 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm p-3 outline-none border bg-white"
                            required
                            minLength={6}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Confirm New Password</label>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full rounded-xl border-slate-200 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm p-3 outline-none border bg-white"
                            required
                            minLength={6}
                        />
                    </div>

                    <Button type="submit" className="w-full py-3" isLoading={isLoading}>
                        Save & Continue
                    </Button>
                </form>
            </div>
        </div>
    );
};
