// Mock Authentication Logic
const Auth = {
    login: (email, password) => {
        // Mock validation
        if (email && password) {
            localStorage.setItem('seva_sathi_user', JSON.stringify({ email: email, type: 'email' }));
            return true;
        }
        return false;
    },

    loginWithDigiLocker: () => {
        // Mock DigiLocker Auth
        localStorage.setItem('seva_sathi_user', JSON.stringify({ name: 'Aadhaar User', type: 'digilocker', verified: true }));
        return true;
    },

    logout: () => {
        localStorage.removeItem('seva_sathi_user');
        window.location.href = 'index.html';
    },

    isAuthenticated: () => {
        return localStorage.getItem('seva_sathi_user') !== null;
    },

    checkSession: () => {
        if (!Auth.isAuthenticated()) {
            window.location.href = 'login.html';
        }
    },

    getUser: () => {
        const user = localStorage.getItem('seva_sathi_user');
        return user ? JSON.parse(user) : null;
    }
};

// Expose to window for generic usage
window.Auth = Auth;
