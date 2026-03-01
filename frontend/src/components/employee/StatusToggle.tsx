import React from 'react';
import { Card } from '../common/Card';
import type { VisibilityStatus } from '../../types';
import { useAuthStore } from '../../store/authStore';
import { employeeService } from '../../services/employee';

const statuses: { label: VisibilityStatus; color: string; dot: string }[] = [
    { label: 'Online', color: 'bg-green-100 text-green-800 border-green-200 hover:bg-green-200', dot: 'bg-green-500' },
    { label: 'Away', color: 'bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-200', dot: 'bg-amber-500' },
    { label: 'In a Meeting', color: 'bg-purple-100 text-purple-800 border-purple-200 hover:bg-purple-200', dot: 'bg-purple-500' },
    { label: 'Offline', color: 'bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-200', dot: 'bg-slate-500' },
];

export const StatusToggle: React.FC = () => {
    // In a real app we would dispatch an API request here. 
    // For the prototype we just update local state.
    const user = useAuthStore(s => s.user);

    const handleStatusChange = async (newStatus: VisibilityStatus) => {
        try {
            const updatedUser = await employeeService.updateStatus(newStatus);
            useAuthStore.setState({ user: updatedUser });
        } catch (error) {
            console.error("Failed to update status", error);
        }
    };

    const currentStatus = user?.current_status || 'Offline';

    return (
        <Card className="flex flex-col h-full animate-fade-in">
            <h3 className="text-lg font-semibold text-slate-800 mb-1">Your Status</h3>
            <p className="text-sm text-slate-500 mb-6">Let your team know what you're up to</p>

            <div className="grid grid-cols-2 gap-3">
                {statuses.map((s) => {
                    const isActive = currentStatus === s.label;
                    return (
                        <button
                            key={s.label}
                            onClick={() => handleStatusChange(s.label)}
                            className={`
                flex items-center gap-3 p-3 rounded-xl border transition-all duration-200
                ${isActive ? s.color + ' ring-2 ring-primary-500/50 shadow-sm scale-[1.02]' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}
              `}
                        >
                            <div className={`w-3 h-3 rounded-full ${s.dot} ${isActive ? 'animate-pulse-slow' : ''}`} />
                            <span className="font-medium text-sm">{s.label}</span>
                        </button>
                    );
                })}
            </div>
        </Card>
    );
};
