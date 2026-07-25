/**
 * TaskFlow Theme Module
 */
import Storage from './storage.js';

const Theme = {
    initialized: false,

    init: () => {
        // Prevent multiple initializations
        if (Theme.initialized) return;
        Theme.initialized = true;

        const savedTheme = Storage.getTheme();
        Theme.set(savedTheme);
        
        // Listen for system preference changes (only once)
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        mediaQuery.removeEventListener('change', Theme.handleSystemChange);
        mediaQuery.addEventListener('change', Theme.handleSystemChange);
    },

    handleSystemChange: (e) => {
        if (!localStorage.getItem('taskflow_theme')) {
            Theme.set(e.matches ? 'dark' : 'light');
        }
    },

    set: (theme) => {
        document.documentElement.setAttribute('data-theme', theme);
        Storage.saveTheme(theme);
        
        // Update UI icons if they exist
        const themeIcons = document.querySelectorAll('.theme-toggle i');
        themeIcons.forEach(icon => {
            icon.className = theme === 'dark' ? 'ri-sun-line' : 'ri-moon-line';
        });
    },

    toggle: () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        Theme.set(newTheme);
    }
};

export default Theme;
