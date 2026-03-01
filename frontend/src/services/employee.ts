import { api } from './api';
import type { VisibilityStatus } from '../types';

export const employeeService = {
    // Status
    updateStatus: async (status: VisibilityStatus) => {
        const response = await api.put('/users/me/status', { status });
        return response.data;
    },

    // Attendance (Time Clock)
    clockIn: async () => {
        const response = await api.post('/attendance/check-in');
        return response.data;
    },
    clockOut: async () => {
        const response = await api.put('/attendance/check-out');
        return response.data;
    },
    getMyAttendance: async () => {
        const response = await api.get('/attendance');
        return response.data;
    },

    // Leave Requests
    submitLeaveRequest: async (data: { start_date: string; end_date: string; reason: string; leave_type_id: string }) => {
        const response = await api.post('/leaves/', data);
        return response.data;
    },
    getMyLeaves: async () => {
        const response = await api.get('/leaves');
        return response.data;
    }
};
