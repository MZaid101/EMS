import React, { useState, useEffect } from 'react';
import { managerService } from '../../services/manager';
import { Card } from '../common/Card';
import { Button } from '../common/Button';

export const LeaveTypeManager = ({ orgId }: { orgId: string }) => {
    const [leaveTypes, setLeaveTypes] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [name, setName] = useState('');
    const [isPaid, setIsPaid] = useState(true);
    const [maxDays, setMaxDays] = useState(14);

    const fetchLeaveTypes = async () => {
        try {
            const data = await managerService.getLeaveTypes(orgId);
            setLeaveTypes(data);
        } catch (err) {
            console.error("Failed to fetch leave types", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (orgId) fetchLeaveTypes();
    }, [orgId]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        try {
            await managerService.createLeaveType({
                name,
                is_paid: isPaid,
                max_days_per_year: maxDays,
                organization_id: orgId
            });
            setName('');
            setIsPaid(true);
            setMaxDays(14);
            fetchLeaveTypes();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <Card className="flex flex-col h-full animate-fade-in" style={{ animationDelay: '300ms' }}>
            <div className="mb-4">
                <h3 className="text-lg font-semibold text-slate-800">Leave Types</h3>
                <p className="text-sm text-slate-500">Configure allowed time-off policies</p>
            </div>

            <form onSubmit={handleCreate} className="mb-4 p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-3">
                <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. Annual Leave, Sick Time"
                    className="w-full rounded-xl border border-slate-200 shadow-sm text-sm p-2 outline-none focus:border-primary-500"
                />
                <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 text-sm text-slate-700">
                        <input type="checkbox" checked={isPaid} onChange={e => setIsPaid(e.target.checked)} className="rounded text-primary-600 focus:ring-primary-500" />
                        Paid Leave
                    </label>
                    <label className="flex items-center gap-2 text-sm text-slate-700 ml-auto">
                        Days/Yr:
                        <input type="number" min="0" value={maxDays} onChange={e => setMaxDays(parseInt(e.target.value))} className="w-16 rounded border border-slate-200 p-1 text-center outline-none" />
                    </label>
                </div>
                <Button type="submit" size="sm" className="w-full">Create Leave Type</Button>
            </form>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {isLoading ? (
                    <div className="text-center py-4 text-slate-400 text-sm">Loading...</div>
                ) : leaveTypes.length === 0 ? (
                    <div className="text-center py-4 text-slate-400 text-sm">No leave types defined.</div>
                ) : (
                    leaveTypes.map(lt => (
                        <div key={lt.id} className="flex flex-col p-3 rounded-xl border border-slate-100 bg-white shadow-sm">
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-semibold text-slate-700">{lt.name}</span>
                                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${lt.is_paid ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                                    {lt.is_paid ? 'Paid' : 'Unpaid'}
                                </span>
                            </div>
                            <span className="text-xs text-slate-500">Max: {lt.max_days_per_year} days/year</span>
                        </div>
                    ))
                )}
            </div>
        </Card>
    );
};
