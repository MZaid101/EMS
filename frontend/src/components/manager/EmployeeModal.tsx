import React, { useState, useEffect } from 'react';
import { Button } from '../common/Button';
import { managerService } from '../../services/manager';
import { useAuthStore } from '../../store/authStore';

// Type definitions
// Assuming user object has id, name, email, role, department_id, organization_id, profile_image_url
export interface EmployeeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    employee?: any; // If provided, we are in Edit mode
}

const generatePassword = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let p = '';
    for (let i = 0; i < 12; i++) p += chars[Math.floor(Math.random() * chars.length)];
    return p;
};

export const EmployeeModal: React.FC<EmployeeModalProps> = ({ isOpen, onClose, onSuccess, employee }) => {
    const currentUser = useAuthStore(s => s.user);
    const orgId = currentUser?.organization?.id;

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('employee');
    const [departmentId, setDepartmentId] = useState('');
    const [avatarFile, setAvatarFile] = useState<File | null>(null);

    const [departments, setDepartments] = useState<any[]>([]);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);

    const isEdit = !!employee;

    useEffect(() => {
        if (!isOpen) return;

        // Fetch departments
        if (orgId) {
            managerService.getDepartments(orgId)
                .then(data => {
                    setDepartments(data);
                    if (!isEdit && data.length > 0 && !departmentId) {
                        setDepartmentId(data[0].id);
                    }
                })
                .catch(err => console.error("Failed to fetch departments", err));
        }

        if (isEdit) {
            setName(employee.name || '');
            setEmail(employee.email || '');
            setRole(employee.role || 'employee');
            setDepartmentId(employee.department_id || '');
            setPassword('');
        } else {
            setName('');
            setEmail('');
            setRole('employee');
            setPassword(generatePassword());
            setDepartmentId('');
        }
        setAvatarFile(null);
        setError('');
    }, [isOpen, employee, orgId]);

    if (!isOpen) return null;

    const handleCopy = () => {
        navigator.clipboard.writeText(password);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setAvatarFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            let userId = employee?.id;

            if (isEdit) {
                // Update existing user
                const updatePayload: any = { name, email, role };
                if (departmentId) updatePayload.department_id = departmentId;
                await managerService.updateEmployee(userId, updatePayload);
            } else {
                // Create new user
                const createPayload: any = { name, email, password, role };
                if (departmentId) createPayload.department_id = departmentId;
                if (orgId) createPayload.organization_id = orgId;
                const newUser = await managerService.createEmployee(createPayload);
                userId = newUser.id;
            }

            // Upload avatar if selected
            if (avatarFile && userId) {
                await managerService.uploadProfileImage(userId, avatarFile);
            }

            onSuccess();
            onClose();
        } catch (err: any) {
            console.error("Failed to save employee", err);
            setError(err.response?.data?.detail || 'An error occurred saving the user.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 relative animate-slide-up max-h-[90vh] overflow-y-auto">
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 transition-colors"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>

                <h2 className="text-xl font-bold text-slate-800 mb-6">{isEdit ? 'Edit Employee' : 'Add New Employee'}</h2>

                {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-6 text-sm text-center border border-red-100">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Avatar Upload (Only show on Edit or if backend allows on create. Doing on both since we get ID back on Create, but to keep UX simple, usually you can select a file upfront) */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Profile Avatar</label>
                        <div className="flex items-center gap-4">
                            {employee?.profile_image_url && !avatarFile && (
                                <img src={`http://localhost:8000${employee.profile_image_url}`} alt="Avatar" className="w-12 h-12 rounded-full object-cover border-2 border-slate-200" />
                            )}
                            <input type="file" accept="image/*" onChange={handleAvatarChange} className="text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                        <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full rounded-xl border-slate-200 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm p-3 outline-none border bg-white" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full rounded-xl border-slate-200 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm p-3 outline-none border bg-white" required />
                    </div>

                    {!isEdit && (
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Generated Password</label>
                            <div className="flex items-center gap-2">
                                <input type="text" readOnly value={password} className="flex-1 rounded-xl border-slate-200 shadow-sm text-sm p-3 outline-none border bg-slate-50 text-slate-500 font-mono" required minLength={6} />
                                <button type="button" onClick={handleCopy} className={`p-3 rounded-xl border transition-colors ${copied ? 'bg-green-500 border-green-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`} title="Copy Password">
                                    {copied ? 'Copied' : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>}
                                </button>
                            </div>
                            <p className="text-xs text-amber-600 mt-1">Copy this and send it to the new employee. They will be forced to change it on their first login.</p>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                            <select value={role} onChange={e => setRole(e.target.value)} className="w-full rounded-xl border-slate-200 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm p-3 outline-none border bg-white" required>
                                <option value="employee">Employee</option>
                                <option value="manager">Manager</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                            <select value={departmentId} onChange={e => setDepartmentId(e.target.value)} className="w-full rounded-xl border-slate-200 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-sm p-3 outline-none border bg-white" required={role !== 'manager'}>
                                <option value="" disabled={role !== 'manager'}>Select Dept (Optional for Managers)</option>
                                {departments.map(dept => (
                                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="pt-4 flex gap-3">
                        <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
                        <Button type="submit" className="flex-1" isLoading={isLoading}>{isEdit ? 'Save Changes' : 'Create User'}</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};
