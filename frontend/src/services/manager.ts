import { api } from './api';

export const managerService = {
    // Get all users (which includes their real-time current_status)
    getAllEmployees: async () => {
        const response = await api.get('/users/');
        return response.data;
    },
    createEmployee: async (userData: any) => {
        const response = await api.post('/users/', userData);
        return response.data;
    },
    updateEmployee: async (id: string, userData: any) => {
        const response = await api.put(`/users/${id}`, userData);
        return response.data;
    },
    uploadProfileImage: async (id: string, file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await api.post(`/users/${id}/profile-image`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },
    deleteEmployee: async (id: string) => {
        const response = await api.delete(`/users/${id}`);
        return response.data;
    },

    // Organizations & Departments
    getMyOrganization: async () => {
        const response = await api.get('/organizations/me');
        return response.data;
    },
    getDepartments: async (orgId: string) => {
        const response = await api.get(`/organizations/${orgId}/departments`);
        return response.data;
    },
    createDepartment: async (orgId: string, name: string) => {
        const response = await api.post(`/organizations/${orgId}/departments`, { name, organization_id: orgId });
        return response.data;
    },
    updateDepartment: async (deptId: string, name: string) => {
        const response = await api.put(`/organizations/departments/${deptId}`, { name });
        return response.data;
    },
    deleteDepartment: async (deptId: string) => {
        const response = await api.delete(`/organizations/departments/${deptId}`);
        return response.data;
    },

    // Leave Types
    getLeaveTypes: async (orgId: string) => {
        const response = await api.get(`/leave-types/organization/${orgId}`);
        return response.data;
    },
    createLeaveType: async (data: { name: string, is_paid: boolean, max_days_per_year: number, organization_id: string }) => {
        const response = await api.post('/leave-types/', data);
        return response.data;
    },

    // Leave Requests
    getAllLeaves: async () => {
        const response = await api.get('/leaves/all');
        return response.data;
    },
    updateLeaveStatus: async (id: string, status: 'approved' | 'rejected' | 'pending') => {
        const response = await api.put(`/leaves/${id}/status`, { status });
        return response.data;
    }
};
