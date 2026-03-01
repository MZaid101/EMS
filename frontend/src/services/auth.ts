import { api } from './api';

export const authService = {
    login: async (username: string, password: string) => {
        // Backend expects form-data for login as per requirements
        // Using URLSearchParams for proper application/x-www-form-urlencoded serialization per QA feedback
        const formData = new URLSearchParams();
        formData.append('username', username);
        formData.append('password', password);

        const response = await api.post('/auth/login', formData, {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });
        return response.data; // { access_token, token_type, user }
    },

    getCurrentUser: async () => {
        const response = await api.get('/users/me');
        return response.data;
    },

    logout: async () => {
        try {
            await api.post('/auth/logout');
        } catch (err) {
            console.error("Logout API failed", err);
        }
    }
};
