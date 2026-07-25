/**
 * TaskFlow Storage Module
 * Handles all LocalStorage interactions with error handling
 */

const STORAGE_KEYS = {
    TASKS: 'taskflow_tasks',
    USER: 'taskflow_user',
    THEME: 'taskflow_theme',
    SETTINGS: 'taskflow_settings',
    USERS: 'taskflow_users'
};

const Storage = {
    /**
     * Check if LocalStorage is available
     */
    isAvailable: () => {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            console.error('LocalStorage not available:', e);
            return false;
        }
    },

    /**
     * Generic save
     */
    save: (key, data) => {
        try {
            if (!Storage.isAvailable()) return false;
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error saving to LocalStorage:', error);
            return false;
        }
    },

    /**
     * Generic get
     */
    get: (key) => {
        try {
            if (!Storage.isAvailable()) return null;
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error reading from LocalStorage:', error);
            return null;
        }
    },

    /**
     * Tasks specific
     */
    getTasks: () => {
        const tasks = Storage.get(STORAGE_KEYS.TASKS);
        return Array.isArray(tasks) ? tasks : [];
    },

    saveTasks: (tasks) => {
        return Storage.save(STORAGE_KEYS.TASKS, Array.isArray(tasks) ? tasks : []);
    },

    /**
     * User specific
     */
    getUser: () => {
        return Storage.get(STORAGE_KEYS.USER);
    },

    saveUser: (user) => {
        return Storage.save(STORAGE_KEYS.USER, user);
    },

    clearUser: () => {
        try {
            localStorage.removeItem(STORAGE_KEYS.USER);
            return true;
        } catch (e) {
            console.error('Error clearing user:', e);
            return false;
        }
    },

    /**
     * Theme specific
     */
    getTheme: () => {
        try {
            return localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
        } catch (e) {
            return 'light';
        }
    },

    saveTheme: (theme) => {
        try {
            localStorage.setItem(STORAGE_KEYS.THEME, theme);
            return true;
        } catch (e) {
            console.error('Error saving theme:', e);
            return false;
        }
    },

    /**
     * Reset all data
     */
    clearAll: () => {
        try {
            Object.values(STORAGE_KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
            return true;
        } catch (e) {
            console.error('Error clearing all data:', e);
            return false;
        }
    }
};

export default Storage;
