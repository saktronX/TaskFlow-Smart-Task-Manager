/**
 * TaskFlow Utilities
 * Cleaned up and improved for robustness
 */

const Utils = {
    /**
     * Format date to readable string
     */
    formatDate: (dateString) => {
        if (!dateString) return 'No date';
        try {
            const options = { year: 'numeric', month: 'short', day: 'numeric' };
            return new Date(dateString).toLocaleDateString(undefined, options);
        } catch (e) {
            return 'Invalid date';
        }
    },

    /**
     * Generate unique ID
     */
    generateId: () => {
        return '_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    },

    /**
     * Debounce function for search and other events
     */
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Get relative time (e.g., "2 hours ago")
     */
    getRelativeTime: (date) => {
        try {
            const now = new Date();
            const diff = now - new Date(date);
            const seconds = Math.floor(diff / 1000);
            const minutes = Math.floor(seconds / 60);
            const hours = Math.floor(minutes / 60);
            const days = Math.floor(hours / 24);

            if (days > 0) return `${days}d ago`;
            if (hours > 0) return `${hours}h ago`;
            if (minutes > 0) return `${minutes}m ago`;
            return 'Just now';
        } catch (e) {
            return 'Unknown';
        }
    },

    /**
     * Show notification (Toast)
     */
    showToast: (message, type = 'success') => {
        try {
            const toast = document.createElement('div');
            toast.className = `toast toast-${type}`;
            toast.innerHTML = `<span>${message}</span>`;
            
            Object.assign(toast.style, {
                position: 'fixed',
                bottom: '2rem',
                right: '2rem',
                padding: '1rem 1.5rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: type === 'success' ? 'var(--success)' : type === 'error' ? 'var(--danger)' : 'var(--primary-color)',
                color: 'white',
                boxShadow: 'var(--shadow-lg)',
                zIndex: '9999',
                display: 'flex',
                alignItems: 'center',
                animation: 'fadeIn 0.3s ease'
            });

            document.body.appendChild(toast);

            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transform = 'translateY(20px)';
                toast.style.transition = 'all 0.3s ease';
                setTimeout(() => {
                    if (toast.parentNode) {
                        toast.parentNode.removeChild(toast);
                    }
                }, 300);
            }, 3000);
        } catch (e) {
            console.error('Toast error:', e);
        }
    },

    /**
     * Safe DOM query
     */
    querySelector: (selector) => {
        try {
            return document.querySelector(selector);
        } catch (e) {
            console.error('Query selector error:', e);
            return null;
        }
    },

    /**
     * Safe DOM query all
     */
    querySelectorAll: (selector) => {
        try {
            return document.querySelectorAll(selector);
        } catch (e) {
            console.error('Query selector all error:', e);
            return [];
        }
    }
};

export default Utils;
