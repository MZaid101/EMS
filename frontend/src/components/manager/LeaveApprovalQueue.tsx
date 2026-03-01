import React, { useState, useEffect } from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import type { LeaveRequest } from '../../types';
import { managerService } from '../../services/manager';

export const LeaveApprovalQueue: React.FC = () => {
    const [requests, setRequests] = useState<LeaveRequest[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchLeaves = async () => {
            try {
                const data = await managerService.getAllLeaves();
                // We only want to show 'pending' requests in the queue
                setRequests(data.filter((req: any) => req.status === 'pending' || req.status === 'Pending'));
            } catch (error) {
                console.error("Failed to fetch leaves", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchLeaves();
    }, []);

    const handleAction = async (id: string, action: 'approved' | 'rejected') => {
        try {
            await managerService.updateLeaveStatus(id, action);
            // Optimistically remove from queue
            setRequests(prev => prev.filter(req => req.id !== id));
        } catch (error) {
            console.error("Failed to update leave status", error);
        }
    };

    return (
        <Card className="flex flex-col h-full animate-fade-in" style={{ animationDelay: '200ms' }}>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-semibold text-slate-800">Leave Requests</h3>
                    <p className="text-sm text-slate-500">Pending approvals</p>
                </div>
                {requests.length > 0 && (
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-red-100 text-red-700 text-xs font-bold">
                        {requests.length}
                    </span>
                )}
            </div>

            <div className="flex flex-col gap-4 overflow-y-auto pr-2 max-h-[500px]">
                {isLoading ? (
                    <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>
                ) : requests.length === 0 ? (
                    <div className="text-center py-10">
                        <p className="text-slate-500">No pending leave requests.</p>
                    </div>
                ) : (
                    requests.map((req) => (
                        <div key={req.id} className="p-4 rounded-2xl border border-slate-200 bg-white">
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <h4 className="font-medium text-slate-900">{req.userName || `User ${req.userId}`}</h4>
                                    <p className="text-xs text-slate-500">{new Date(req.createdAt).toLocaleDateString()}</p>
                                </div>
                                <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                                    {req.type || 'Leave'}
                                </span>
                            </div>

                            <div className="bg-slate-50 p-3 rounded-xl mb-4 text-sm text-slate-700 border border-slate-100">
                                <p className="font-medium mb-1">{req.startDate} to {req.endDate}</p>
                                <p className="italic text-slate-600">"{req.reason}"</p>
                            </div>

                            <div className="flex gap-2 font-medium">
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    className="flex-1 border-red-200 hover:bg-red-50 text-red-600"
                                    onClick={() => handleAction(req.id, 'rejected')}
                                >
                                    Reject
                                </Button>
                                <Button
                                    size="sm"
                                    className="flex-1 bg-slate-900 hover:bg-slate-800"
                                    onClick={() => handleAction(req.id, 'approved')}
                                >
                                    Approve
                                </Button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </Card>
    );
};
