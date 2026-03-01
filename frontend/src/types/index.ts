export type UserRole = 'Employee' | 'Manager' | 'Admin' | 'employee' | 'manager' | 'admin' | string;
export type VisibilityStatus = 'Online' | 'Away' | 'In a Meeting' | 'Offline';
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    current_status: VisibilityStatus;
    avatarUrl?: string;
    requires_password_change?: boolean;
    organization?: { id: string; name: string };
    department?: { id: string; name: string };
}

export interface TimeRecord {
    id: string;
    userId: string;
    clockInTime: string;
    clockOutTime: string | null;
    date: string;
}

export interface LeaveRequest {
    id: string;
    userId: string;
    userName: string;
    type: string;
    startDate: string;
    endDate: string;
    reason: string;
    status: LeaveStatus;
    createdAt: string;
}

export interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (userData: User, token: string) => void;
    logout: () => void;
}
