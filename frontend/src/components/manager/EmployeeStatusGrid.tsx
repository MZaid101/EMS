import React, { useEffect, useState } from 'react';
import { Card } from '../common/Card';
import type { User } from '../../types';
import { managerService } from '../../services/manager';

const getStatusColor = (status: string) => {
    switch (status) {
        case 'Online': return 'bg-green-100 text-green-800';
        case 'Away': return 'bg-amber-100 text-amber-800';
        case 'In a Meeting': return 'bg-purple-100 text-purple-800';
        default: return 'bg-slate-100 text-slate-800';
    }
};

const getStatusDot = (status: string) => {
    switch (status) {
        case 'Online': return 'bg-green-500 animate-pulse-slow';
        case 'Away': return 'bg-amber-500';
        case 'In a Meeting': return 'bg-purple-500';
        default: return 'bg-slate-400';
    }
};

export const EmployeeStatusGrid: React.FC<{ onEdit?: (emp: User) => void }> = ({ onEdit }) => {
    const [employees, setEmployees] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchEmployees = async () => {
        try {
            const data = await managerService.getAllEmployees();
            setEmployees(data.filter((u: User) => u.role === 'employee' || u.role === 'Employee'));
        } catch (error) {
            console.error("Failed to fetch employees", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    const handleDelete = async (id: string, name: string) => {
        if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;
        try {
            await managerService.deleteEmployee(id);
            fetchEmployees();
        } catch (err) {
            console.error(err);
            alert("Failed to delete user.");
        }
    };

    const onlineCount = employees.filter(e => e.current_status === 'Online').length;

    return (
        <Card className="animate-fade-in" style={{ animationDelay: '100ms' }}>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-semibold text-slate-800">Team Status</h3>
                    <p className="text-sm text-slate-500">Live visibility of your direct reports</p>
                </div>
                <div className="flex gap-2">
                    <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">{onlineCount} Online</span>
                </div>
            </div>

            {isLoading ? (
                <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>
            ) : employees.length === 0 ? (
                <div className="text-center py-8 text-slate-500">No employees found.</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {employees.map((emp) => (
                        <div key={emp.id} className="flex flex-col gap-3 p-4 rounded-2xl border border-slate-100 bg-white/50 hover:bg-white transition-colors">
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <img src={emp.avatarUrl || `https://ui-avatars.com/api/?name=${emp.name}&background=random`} alt={emp.name} className="w-12 h-12 rounded-full border border-slate-200 object-cover" />
                                    <div className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${getStatusDot(emp.current_status)}`} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between">
                                        <p className="text-sm font-semibold text-slate-900 truncate">{emp.name}</p>
                                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${getStatusColor(emp.current_status)}`}>
                                            {emp.current_status}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500 truncate">{emp.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 pt-2 border-t border-slate-100/50">
                                <button onClick={() => onEdit && onEdit(emp)} className="text-xs font-medium text-primary-600 hover:text-primary-700 bg-primary-50 px-3 py-1.5 rounded-lg transition-colors ml-auto">
                                    Edit
                                </button>
                                <button onClick={() => handleDelete(emp.id, emp.name)} className="text-xs font-medium text-red-600 hover:text-red-700 bg-red-50 px-3 py-1.5 rounded-lg transition-colors">
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </Card>
    );
};
