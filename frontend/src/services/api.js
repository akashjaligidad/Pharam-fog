import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

export const analysisService = {
    /**
     * Send patient info + prescription text to backend for drug extraction & analysis
     */
    analyzeWithPatient: async (data) => {
        return api.post('/analyze', data);
    },

    /**
     * Legacy: analyze with just prescription_id and drugs
     */
    analyze: async (data) => {
        return api.post('/analyze', data);
    },

    getHistory: async (userId) => {
        return api.get(`/analyze/history/${userId}`);
    }
};

export const prescriptionService = {
    upload: async (data) => {
        return api.post('/prescription', data);
    },
    extract: async (formData) => {
        return api.post('/extract', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
    }
};

export default api;
