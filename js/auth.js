/**
 * TaskFlow Authentication Module
 */
import Storage from './storage.js';
import Utils from './utils.js';
import Theme from './theme.js';

const Auth = {
    initialized: false,

    init: () => {
        // Prevent multiple initializations
        if (Auth.initialized) return;
        Auth.initialized = true;

        Theme.init();
        const loginForm = document.getElementById('loginForm');
        const signupForm = document.getElementById('signupForm');

        if (loginForm) {
            loginForm.removeEventListener('submit', Auth.handleLogin);
            loginForm.addEventListener('submit', Auth.handleLogin);
        }

        if (signupForm) {
            signupForm.removeEventListener('submit', Auth.handleSignup);
            signupForm.addEventListener('submit', Auth.handleSignup);
        }
    },

    handleLogin: (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        // Simple validation
        if (!email || !password) {
            Utils.showToast('Please fill in all fields', 'error');
            return;
        }

        // Mock login - check if user exists in LocalStorage
        const users = Storage.get('taskflow_users') || [];
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            Storage.saveUser({
                name: user.name,
                email: user.email,
                avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=2563EB&color=fff`
            });
            Utils.showToast('Login successful! Redirecting...');
            setTimeout(() => window.location.href = 'dashboard.html', 1500);
        } else {
            Utils.showToast('Invalid email or password', 'error');
        }
    },

    handleSignup: (e) => {
        e.preventDefault();
        const name = document.getElementById('fullName').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        // Validation
        if (!name || !email || !password || !confirmPassword) {
            Utils.showToast('Please fill in all fields', 'error');
            return;
        }

        if (password !== confirmPassword) {
            Utils.showToast('Passwords do not match', 'error');
            return;
        }

        if (password.length < 8) {
            Utils.showToast('Password must be at least 8 characters', 'error');
            return;
        }

        const users = Storage.get('taskflow_users') || [];
        if (users.find(u => u.email === email)) {
            Utils.showToast('Email already registered', 'error');
            return;
        }

        // Save new user
        const newUser = { name, email, password };
        users.push(newUser);
        Storage.save('taskflow_users', users);

        // Auto login
        Storage.saveUser({
            name,
            email,
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=2563EB&color=fff`
        });

        Utils.showToast('Account created successfully!');
        setTimeout(() => window.location.href = 'dashboard.html', 1500);
    },

    logout: () => {
        Storage.clearUser();
        window.location.href = 'index.html';
    },

    checkAuth: () => {
        const user = Storage.getUser();
        const currentPath = window.location.pathname;
        
        // Allow access to landing, login, and signup pages
        if (currentPath.includes('index.html') || currentPath.includes('login.html') || currentPath.includes('signup.html') || currentPath === '/') {
            return user;
        }

        // Require auth for dashboard
        if (!user && currentPath.includes('dashboard.html')) {
            window.location.href = 'login.html';
            return null;
        }

        return user;
    }
};

// Initialize auth on DOM ready
document.addEventListener('DOMContentLoaded', Auth.init);

export default Auth;
