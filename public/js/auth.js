// Firebase Authentication Logic
const Auth = {
    // Password validation rules
    validatePassword: (password) => {
        const minLength = 8;
        const hasNumber = /\d/.test(password);
        const hasUpper = /[A-Z]/.test(password);
        const hasLower = /[a-z]/.test(password);
        const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

        if (password.length < minLength) return "Password must be at least 8 characters long";
        if (!hasNumber) return "Password must contain at least one number";
        if (!hasUpper || !hasLower) return "Password must contain both uppercase and lowercase letters";
        if (!hasSpecial) return "Password must contain at least one special character";

        return null; // Valid
    },

    // Signup with email and password
    signup: async (email, password, confirmPassword, name = '') => {
        try {
            // Validate inputs
            if (!email || !password || !confirmPassword) {
                throw new Error('All fields are required');
            }
            if (password !== confirmPassword) {
                throw new Error('Passwords do not match');
            }

            const passwordError = Auth.validatePassword(password);
            if (passwordError) {
                throw new Error(passwordError);
            }

            // Create user with Firebase Auth
            const userCredential = await auth.createUserWithEmailAndPassword(email, password);
            const user = userCredential.user;

            // Update display name if provided
            if (name) {
                await user.updateProfile({ displayName: name });
            }

            // Create user document in Firestore
            if (window.FirestoreUtils) {
                const userData = {
                    email: email,
                    name: name || email.split('@')[0],
                    type: 'email',
                    createdAt: new Date().toISOString()
                };
                await window.FirestoreUtils.createUserDocument(user.uid, userData);
            }

            // Save to localStorage for quick access
            localStorage.setItem('seva_sathi_user', JSON.stringify({
                email: user.email,
                name: name || user.email.split('@')[0],
                uid: user.uid
            }));

            return { success: true, user: user };
        } catch (error) {
            console.error('Signup error:', error);
            return { success: false, error: error.message };
        }
    },

    // Login with email and password
    login: async (email, password) => {
        try {
            // Validate inputs
            if (!email || !password) {
                throw new Error('Email and password are required');
            }

            // Sign in with Firebase Auth
            const userCredential = await auth.signInWithEmailAndPassword(email, password);
            const user = userCredential.user;

            // Save to localStorage
            const userData = {
                email: user.email,
                name: user.displayName || user.email.split('@')[0],
                uid: user.uid,
                type: 'email'
            };
            localStorage.setItem('seva_sathi_user', JSON.stringify(userData));

            // Load profile from Firestore
            if (window.FirestoreUtils) {
                await window.FirestoreUtils.loadFirestoreToLocalStorage(user.uid);
            }

            return { success: true, user: user };
        } catch (error) {
            console.error('Login error:', error);
            let errorMessage = 'Login failed';

            // User-friendly error messages
            if (error.code === 'auth/wrong-password') {
                errorMessage = 'Incorrect password. Please try again.';
            } else if (error.code === 'auth/user-not-found') {
                errorMessage = 'No account found with this email. Please sign up.';
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = 'Invalid email address.';
            } else if (error.code === 'auth/too-many-requests') {
                errorMessage = 'Too many failed attempts. Please try again later.';
            }

            return { success: false, error: errorMessage };
        }
    },

    // Login with DigiLocker (mock for now, can be integrated with real DigiLocker API)
    loginWithDigiLocker: async (name = "Aadhaar User") => {
        try {
            // For now, create a mock email for DigiLocker users
            const mockEmail = `${name.toLowerCase().replace(/\s+/g, '')}@digilocker.gov.in`;
            const mockPassword = 'digilocker123'; // In production, use proper OAuth flow

            // Try to sign in first
            let userCredential;
            try {
                userCredential = await auth.signInWithEmailAndPassword(mockEmail, mockPassword);
            } catch (error) {
                // If user doesn't exist, create account
                if (error.code === 'auth/user-not-found') {
                    userCredential = await auth.createUserWithEmailAndPassword(mockEmail, mockPassword);
                    await userCredential.user.updateProfile({ displayName: name });
                } else {
                    throw error;
                }
            }

            const user = userCredential.user;

            // Save user data
            const userData = {
                name: name,
                email: mockEmail,
                uid: user.uid,
                type: 'digilocker_mock',
                verified: true
            };
            localStorage.setItem('seva_sathi_user', JSON.stringify(userData));
            localStorage.setItem('userProfile', JSON.stringify({ name: name, state: 'All India' }));

            // Create/update user document in Firestore
            if (window.FirestoreUtils) {
                await window.FirestoreUtils.createUserDocument(user.uid, userData);
                await window.FirestoreUtils.syncLocalStorageToFirestore(user.uid);
            }

            return { success: true, user: user };
        } catch (error) {
            console.error('DigiLocker login error:', error);
            return { success: false, error: error.message };
        }
    },

    // Logout
    logout: async () => {
        try {
            await auth.signOut();
            localStorage.removeItem('seva_sathi_user');
            localStorage.removeItem('userProfile');
            window.location.href = 'index.html';
        } catch (error) {
            console.error('Logout error:', error);
        }
    },

    // Check if user is authenticated
    isAuthenticated: () => {
        return auth.currentUser !== null || localStorage.getItem('seva_sathi_user') !== null;
    },

    // Get current user
    getUser: () => {
        if (auth.currentUser) {
            return {
                email: auth.currentUser.email,
                name: auth.currentUser.displayName || auth.currentUser.email.split('@')[0],
                uid: auth.currentUser.uid
            };
        }
        const user = localStorage.getItem('seva_sathi_user');
        return user ? JSON.parse(user) : null;
    },

    // Check session and redirect if not authenticated
    checkSession: () => {
        if (!Auth.isAuthenticated()) {
            window.location.href = 'login.html';
        }
    },

    // Password reset
    resetPassword: async (email) => {
        try {
            await auth.sendPasswordResetEmail(email);
            return { success: true, message: 'Password reset email sent!' };
        } catch (error) {
            console.error('Password reset error:', error);
            return { success: false, error: error.message };
        }
    },

    // Update navigation based on authentication status
    updateNavigation: () => {
        const isAuth = Auth.isAuthenticated();
        const user = Auth.getUser();
        const profileData = localStorage.getItem('userProfile');
        const profile = profileData ? JSON.parse(profileData) : {};

        // Find only navigation-specific login buttons/links
        const loginButtons = document.querySelectorAll('.main-nav .login-btn, .main-nav #loginBtn, .top-nav #loginBtn, .nav-links a.login-btn');

        loginButtons.forEach(btn => {
            if (isAuth) {
                // Change Login to Profile
                const userName = profile.name || user?.displayName || user?.name || user?.email?.split('@')[0] || 'User';
                btn.innerHTML = `<span class="material-icons" style="font-size: 18px; vertical-align: middle;">account_circle</span> ${userName}`;
                btn.href = 'profile.html';
                btn.classList.add('profile-active');
                if (btn.id === 'loginBtn' && document.getElementById('profileDropdownHome')) {
                    // Special case for home.html standard profile look
                    btn.innerHTML = `<span class="material-icons" style="font-size: 24px; vertical-align: middle;">person</span>`;
                    btn.href = 'javascript:void(0)';
                    btn.onclick = (e) => {
                        e.preventDefault();
                        const dropdown = document.getElementById('profileDropdownHome');
                        dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
                    };
                    btn.style.background = '#1A73E8'; // Keep blue for the icon look
                    btn.style.width = '40px';
                    btn.style.height = '40px';
                    btn.style.padding = '0';
                    btn.style.borderRadius = '50%';
                    btn.style.justifyContent = 'center';
                } else if (btn.classList.contains('login-btn')) {
                    btn.classList.remove('login-btn');
                    btn.classList.add('profile-btn');
                }
            } else {
                // Ensure it shows Login
                btn.innerHTML = 'Login';
                btn.href = 'login.html';
                btn.classList.remove('profile-active', 'profile-btn');
                btn.classList.add('login-btn');
                // btn.style.background = '#1A73E8'; // REMOVED highlight
            }
        });

        // Global check for elements that should display user info (like in sidebar)
        if (isAuth) {
            const userNameEl = document.getElementById('userName');
            const userEmailEl = document.getElementById('userEmail');
            const fullNameEl = document.getElementById('fullName');

            const currentName = profile.name || user?.displayName || user?.name || user?.email?.split('@')[0];
            const currentEmail = user?.email || profile.email;

            if (userNameEl) userNameEl.textContent = currentName;
            if (userEmailEl) userEmailEl.textContent = currentEmail;
            if (fullNameEl) fullNameEl.textContent = currentName;
        }

        // Toggle dynamic links for Explore/Find Ur Scheme if in nav
        const navLinks = document.querySelector('.nav-links');
        if (isAuth && navLinks) {
            // Check if authenticated links already exist
            if (!navLinks.querySelector('[href="home.html"]')) {
                const homeLink = document.createElement('a');
                homeLink.href = 'home.html';
                homeLink.className = 'nav-link';
                homeLink.textContent = 'Explore Schemes';
                navLinks.insertBefore(homeLink, navLinks.firstChild);
            }
            if (!navLinks.querySelector('[href="dashboard.html"]')) {
                const dashLink = document.createElement('a');
                dashLink.href = 'dashboard.html';
                dashLink.className = 'nav-link';
                dashLink.textContent = 'Find Ur Scheme';
                // Insert after homeLink
                const homeLink = navLinks.querySelector('[href="home.html"]');
                if (homeLink) {
                    navLinks.insertBefore(dashLink, homeLink.nextSibling);
                } else {
                    navLinks.insertBefore(dashLink, navLinks.firstChild);
                }
            }
        }
    }
};

// Expose to window for generic usage
window.Auth = Auth;

// Listen for auth state changes
auth.onAuthStateChanged((user) => {
    if (user) {
        // User is signed in
        console.log('User signed in:', user.email);

        // Update localStorage
        localStorage.setItem('seva_sathi_user', JSON.stringify({
            email: user.email,
            name: user.displayName || user.email.split('@')[0],
            uid: user.uid
        }));

        // Update navigation
        if (Auth.updateNavigation) {
            Auth.updateNavigation();
        }
    } else {
        // User is signed out
        console.log('User signed out');
    }
});

// Auto-update navigation on page load
document.addEventListener('DOMContentLoaded', () => {
    if (typeof Auth !== 'undefined' && Auth.updateNavigation) {
        Auth.updateNavigation();
    }
});
