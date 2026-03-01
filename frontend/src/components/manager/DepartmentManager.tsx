import React, { useState, useEffect } from 'react';
import { managerService } from '../../services/manager';
import { Card } from '../common/Card';
import { Button } from '../common/Button';

export const DepartmentManager = ({ orgId }: { orgId: string }) => {
    const [departments, setDepartments] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [newDeptName, setNewDeptName] = useState('');
    const [editDeptId, setEditDeptId] = useState<string | null>(null);
    const [editDeptName, setEditDeptName] = useState('');

    const fetchDepartments = async () => {
        try {
            const data = await managerService.getDepartments(orgId);
            setDepartments(data);
        } catch (err) {
            console.error("Failed to fetch departments", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (orgId) fetchDepartments();
    }, [orgId]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newDeptName.trim()) return;
        try {
            await managerService.createDepartment(orgId, newDeptName);
            setNewDeptName('');
            fetchDepartments();
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpdate = async (id: string) => {
        try {
            await managerService.updateDepartment(id, editDeptName);
            setEditDeptId(null);
            fetchDepartments();
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this department?")) return;
        try {
            await managerService.deleteDepartment(id);
            fetchDepartments();
        } catch (err) {
            console.error(err);
            alert("Failed to delete department. Ensure it has no employees.");
        }
    };

    return (
        <Card className="flex flex-col h-full animate-fade-in" style={{ animationDelay: '200ms' }}>
            <div className="mb-4">
                <h3 className="text-lg font-semibold text-slate-800">Departments</h3>
                <p className="text-sm text-slate-500">Manage organization groups</p>
            </div>

            <form onSubmit={handleCreate} className="flex gap-2 mb-4">
                <input
                    type="text"
                    value={newDeptName}
                    onChange={e => setNewDeptName(e.target.value)}
                    placeholder="New department..."
                    className="flex-1 rounded-xl border border-slate-200 shadow-sm text-sm p-2 outline-none focus:border-primary-500"
                />
                <Button type="submit" size="sm">Add</Button>
            </form>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {isLoading ? (
                    <div className="text-center py-4 text-slate-400 text-sm">Loading...</div>
                ) : departments.length === 0 ? (
                    <div className="text-center py-4 text-slate-400 text-sm">No departments found.</div>
                ) : (
                    departments.map(dept => (
                        <div key={dept.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white transition-colors">
                            {editDeptId === dept.id ? (
                                <div className="flex items-center gap-2 flex-1">
                                    <input
                                        type="text"
                                        value={editDeptName}
                                        onChange={e => setEditDeptName(e.target.value)}
                                        className="flex-1 rounded border border-slate-200 p-1 text-sm outline-none"
                                        autoFocus
                                    />
                                    <button onClick={() => handleUpdate(dept.id)} className="text-green-600 hover:text-green-700 text-xs font-medium">Save</button>
                                    <button onClick={() => setEditDeptId(null)} className="text-slate-400 hover:text-slate-600 text-xs font-medium">Cancel</button>
                                </div>
                            ) : (
                                <>
                                    <span className="text-sm font-medium text-slate-700">{dept.name}</span>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => { setEditDeptId(dept.id); setEditDeptName(dept.name); }}
                                            className="text-primary-600 hover:text-primary-700 text-xs font-medium"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(dept.id)}
                                            className="text-red-500 hover:text-red-600 text-xs font-medium"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ))
                )}
            </div>
        </Card>
    );
};
