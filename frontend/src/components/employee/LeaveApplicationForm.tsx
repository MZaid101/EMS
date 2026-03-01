import React, { useState, useEffect } from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { employeeService } from '../../services/employee';
import { managerService } from '../../services/manager';
import { useAuthStore } from '../../store/authStore';

export const LeaveApplicationForm: React.FC = () => {
    const user = useAuthStore(s => s.user);
    const [leaveTypes, setLeaveTypes] = useState<any[]>([]);
    const [isLoadingTypes, setIsLoadingTypes] = useState(false);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    const [leaveTypeId, setLeaveTypeId] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reason, setReason] = useState('');

    useEffect(() => {
        if (user?.organization?.id) {
            setIsLoadingTypes(true);
            managerService.getLeaveTypes(user.organization.id)
                .then(data => {
                    setLeaveTypes(data);
                    if (data.length > 0) {
                        setLeaveTypeId(data[0].id);
                    }
                })
                .catch(err => console.error("Failed to load leave types", err))
                .finally(() => setIsLoadingTypes(false));
        }
    }, [user?.organization?.id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!leaveTypeId) return;
        setIsSubmitting(true);
        try {
            await employeeService.submitLeaveRequest({
                leave_type_id: leaveTypeId,
                start_date: startDate,
                end_date: endDate,
                reason
            });
            setSuccess(true);
            setStartDate('');
            setEndDate('');
            setReason('');
            setTimeout(() => setSuccess(false), 3000);
        } catch (error) {
            console.error("Failed to submit leave request", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="flex flex-col h-full animate-fade-in" style={{ animationDelay: '200ms' }}>
            <h3 className="text-lg font-semibold text-slate-800 mb-1">Request Leave</h3>
            <p className="text-sm text-slate-500 mb-6">Submit a new time-off request</p>

            {success ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center animate-fade-in">
                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <p className="font-medium text-slate-800">Request Submitted!</p>
                    <p className="text-sm text-slate-500 mt-1">Your manager will review it shortly.</p>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-4 flex-1">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Leave Type</label>
                        {isLoadingTypes ? (
                            <div className="text-sm text-slate-500 p-2">Loading leave types...</div>
                        ) : leaveTypes.length === 0 ? (
                            <div className="text-sm text-amber-600 p-2 bg-amber-50 rounded-xl">No leave types available. Please contact your manager.</div>
                        ) : (
                            <select value={leaveTypeId} onChange={e => setLeaveTypeId(e.target.value)} className="w-full rounded-xl border-slate-200 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm p-2.5 outline-none border bg-white" required>
                                {leaveTypes.map(lt => (
                                    <option key={lt.id} value={lt.id}>{lt.name} {lt.is_paid ? '(Paid)' : '(Unpaid)'}</option>
                                ))}
                            </select>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full rounded-xl border-slate-200 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm p-2.5 outline-none border bg-white" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
                            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full rounded-xl border-slate-200 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm p-2.5 outline-none border bg-white" required />
                        </div>
                    </div>

                    <div className="flex-1">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Reason</label>
                        <textarea
                            rows={3}
                            value={reason} onChange={e => setReason(e.target.value)}
                            className="w-full rounded-xl border-slate-200 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm p-3 outline-none border bg-white resize-none"
                            placeholder="Briefly explain the reason for your leave..."
                            required
                        />
                    </div>

                    <Button type="submit" isLoading={isSubmitting} disabled={leaveTypes.length === 0} className="w-full mt-auto disabled:opacity-50">
                        Submit Request
                    </Button>
                </form>
            )}
        </Card>
    );
};
