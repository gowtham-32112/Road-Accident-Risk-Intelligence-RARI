import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const api = {
    getCities: async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/cities`);
            return response.data;
        } catch (error) {
            console.error("Error fetching cities:", error);
            return [];
        }
    },

    getCityDetails: async (cityName) => {
        try {
            const response = await axios.get(`${API_BASE_URL}/city/${cityName}`);
            return response.data;
        } catch (error) {
            console.error("Error fetching city details:", error);
            return null;
        }

    },

    analyzeRoute: async (start, end) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/route-risk`, { start, end });
            return response.data;
        } catch (error) {
            console.error("Error analyzing route:", error);
            return null;
        }
    },

    getHotspots: async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/hotspots`);
            return response.data;
        } catch (error) {
            console.error("Error fetching hotspots:", error);
            return [];
        }
    },

    analyzePath: async (pathPoints) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/analyze-path`, { path: pathPoints });
            return response.data;
        } catch (error) {
            console.error("Error analyzing path:", error);
            return null;
        }
    },

    getRoute: async (startCoords, endCoords) => {
        try {
            // Request alternatives=true to get multiple paths (if available)
            const url = `http://router.project-osrm.org/route/v1/driving/${startCoords.lng},${startCoords.lat};${endCoords.lng},${endCoords.lat}?overview=full&geometries=geojson&alternatives=true`;
            const response = await axios.get(url);
            if (response.data.code === 'Ok') {
                return response.data.routes; // Return Array of routes
            }
            return [];
        } catch (error) {
            console.error("Error fetching OSRM route:", error);
            return [];
        }
    }
};
