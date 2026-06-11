// API Service Configuration
const API_BASE_URL = 'http://localhost:3200';

// API Endpoints
export const API_ENDPOINTS = {
    // Task endpoints
    GET_TASKS: '/get-tasks',
    ADD_TASK: '/add-task',
    UPDATE_TASK: (id) => `/update-task/${id}`,
    DELETE_TASK: (id) => `/delete-task/${id}`,
    GET_TASK_BY_ID: (id) => `/get-task-by-id/${id}`,
    DELETE_TASK_ALL: '/delete-task-all',
    
    // Auth endpoints
    SIGNUP: '/signup',
    SIGNIN: '/login',
    LOGOUT: '/logout'
};

// Default fetch options
const defaultOptions = {
    credentials: 'include',
    headers: {
        'Content-Type': 'application/json'
    }
};

// Generic API request function
export const apiRequest = async (endpoint, options = {}) => {
    try {
        const url = `${API_BASE_URL}${endpoint}`;
        const config = {
            ...defaultOptions,
            ...options,
            headers: {
                ...defaultOptions.headers,
                ...options.headers
            }
        };

        const response = await fetch(url, config);
        const data = await response.json();

        if (data.success) {
            return { success: true, data: data.data };
        } else {
            return { success: false, error: data.message || 'Request failed' };
        }
    } catch (error) {
        console.error('API Request Error:', error);
        return { success: false, error: error.message };
    }
};

// Task API functions
export const taskAPI = {
    // Get all tasks
    getTasks: () => apiRequest(API_ENDPOINTS.GET_TASKS),
    
    // Add new task
    addTask: (taskData) => apiRequest(API_ENDPOINTS.ADD_TASK, {
        method: 'POST',
        body: JSON.stringify(taskData)
    }),
    
    // Update task
    updateTask: (id, taskData) => apiRequest(API_ENDPOINTS.UPDATE_TASK(id), {
        method: 'PUT',
        body: JSON.stringify(taskData)
    }),
    
    // Delete single task
    deleteTask: (id) => apiRequest(API_ENDPOINTS.DELETE_TASK(id), {
        method: 'DELETE'
    }),
    
    // Get task by ID
    getTaskById: (id) => apiRequest(API_ENDPOINTS.GET_TASK_BY_ID(id)),
    
    // Delete multiple tasks
    deleteMultipleTasks: (taskIds) => apiRequest(API_ENDPOINTS.DELETE_TASK_ALL, {
        method: 'DELETE',
        body: JSON.stringify(taskIds)
    })
};

// Auth API functions
export const authAPI = {
    signup: (userData) => apiRequest(API_ENDPOINTS.SIGNUP, {
        method: 'POST',
        body: JSON.stringify(userData)
    }),
    
    signin: (userData) => apiRequest(API_ENDPOINTS.SIGNIN, {
        method: 'POST',
        body: JSON.stringify(userData)
    }),
    
    logout: () => apiRequest(API_ENDPOINTS.LOGOUT, {
        method: 'POST'
    })
};
