// Firestore Utility Functions for Seva Sathi
// Handles all database operations for user profiles and activity

/**
 * Save user profile to Firestore
 * @param {string} userId - User's email or UID
 * @param {object} profile - User profile data
 */
async function saveUserProfile(userId, profile) {
    try {
        const userRef = db.collection('users').doc(userId);

        await userRef.set({
            profile: profile,
            metadata: {
                updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
                lastActive: firebase.firestore.FieldValue.serverTimestamp()
            }
        }, { merge: true });

        console.log('Profile saved to Firestore:', userId);
        return true;
    } catch (error) {
        console.error('Error saving profile to Firestore:', error);
        return false;
    }
}

/**
 * Get user profile from Firestore
 * @param {string} userId - User's email or UID
 * @returns {object|null} User profile or null if not found
 */
async function getUserProfile(userId) {
    try {
        const userDoc = await db.collection('users').doc(userId).get();

        if (userDoc.exists) {
            const data = userDoc.data();
            console.log('Profile loaded from Firestore:', userId);
            return data.profile || null;
        }

        return null;
    } catch (error) {
        console.error('Error loading profile from Firestore:', error);
        return null;
    }
}

/**
 * Create new user document in Firestore
 * @param {string} userId - User's email or UID
 * @param {object} userData - User authentication data
 */
async function createUserDocument(userId, userData) {
    try {
        const userRef = db.collection('users').doc(userId);
        const userDoc = await userRef.get();

        // Only create if doesn't exist
        if (!userDoc.exists) {
            await userRef.set({
                email: userData.email || userId,
                name: userData.name || '',
                loginMethod: userData.type || 'email',
                profile: {},
                activity: {
                    bookmarks: [],
                    viewedSchemes: [],
                    appliedSchemes: []
                },
                metadata: {
                    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
                    lastActive: firebase.firestore.FieldValue.serverTimestamp()
                }
            });

            console.log('User document created:', userId);
        } else {
            // Update last active
            await userRef.update({
                'metadata.lastActive': firebase.firestore.FieldValue.serverTimestamp()
            });
        }

        return true;
    } catch (error) {
        console.error('Error creating user document:', error);
        return false;
    }
}

/**
 * Update user activity (bookmarks, views, applications)
 * @param {string} userId - User's email or UID
 * @param {string} activityType - 'bookmarks' | 'viewedSchemes' | 'appliedSchemes'
 * @param {array} data - Activity data array
 */
async function updateUserActivity(userId, activityType, data) {
    try {
        const userRef = db.collection('users').doc(userId);

        await userRef.set({
            activity: {
                [activityType]: data
            },
            metadata: {
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }
        }, { merge: true });

        console.log(`${activityType} updated in Firestore:`, userId);
        return true;
    } catch (error) {
        console.error(`Error updating ${activityType}:`, error);
        return false;
    }
}

/**
 * Get user activity from Firestore
 * @param {string} userId - User's email or UID
 * @returns {object|null} User activity data
 */
async function getUserActivity(userId) {
    try {
        const userDoc = await db.collection('users').doc(userId).get();

        if (userDoc.exists) {
            const data = userDoc.data();
            return data.activity || {
                bookmarks: [],
                viewedSchemes: [],
                appliedSchemes: []
            };
        }

        return null;
    } catch (error) {
        console.error('Error loading activity from Firestore:', error);
        return null;
    }
}

/**
 * Sync localStorage data to Firestore (for migration)
 * @param {string} userId - User's email or UID
 */
async function syncLocalStorageToFirestore(userId) {
    try {
        // Get data from localStorage
        const profile = JSON.parse(localStorage.getItem('userProfile') || '{}');
        const bookmarks = JSON.parse(localStorage.getItem('bookmarks') || '[]');
        const viewedList = JSON.parse(localStorage.getItem('viewedList') || '[]');
        const appliedCount = parseInt(localStorage.getItem('appliedCount') || '0');

        // Save to Firestore
        if (Object.keys(profile).length > 0) {
            await saveUserProfile(userId, profile);
        }

        if (bookmarks.length > 0 || viewedList.length > 0) {
            await updateUserActivity(userId, 'bookmarks', bookmarks);
            await updateUserActivity(userId, 'viewedSchemes', viewedList);
        }

        console.log('LocalStorage data synced to Firestore');
        return true;
    } catch (error) {
        console.error('Error syncing localStorage to Firestore:', error);
        return false;
    }
}

/**
 * Load user data from Firestore to localStorage (for offline access)
 * @param {string} userId - User's email or UID
 */
async function loadFirestoreToLocalStorage(userId) {
    try {
        // Load profile
        const profile = await getUserProfile(userId);
        if (profile) {
            localStorage.setItem('userProfile', JSON.stringify(profile));
        }

        // Load activity
        const activity = await getUserActivity(userId);
        if (activity) {
            localStorage.setItem('bookmarks', JSON.stringify(activity.bookmarks || []));
            localStorage.setItem('viewedList', JSON.stringify(activity.viewedSchemes || []));
        }

        console.log('Firestore data loaded to localStorage');
        return true;
    } catch (error) {
        console.error('Error loading Firestore to localStorage:', error);
        return false;
    }
}

/**
 * Set up real-time listener for profile updates
 * @param {string} userId - User's email or UID
 * @param {function} callback - Callback function when profile updates
 */
function listenToProfileUpdates(userId, callback) {
    try {
        const userRef = db.collection('users').doc(userId);

        return userRef.onSnapshot((doc) => {
            if (doc.exists) {
                const data = doc.data();
                if (data.profile) {
                    // Update localStorage
                    localStorage.setItem('userProfile', JSON.stringify(data.profile));

                    // Call callback if provided
                    if (callback) callback(data.profile);

                    console.log('Profile updated from Firestore real-time');
                }
            }
        }, (error) => {
            console.error('Error listening to profile updates:', error);
        });
    } catch (error) {
        console.error('Error setting up profile listener:', error);
        return null;
    }
}

// Expose functions to window for global access
window.FirestoreUtils = {
    saveUserProfile,
    getUserProfile,
    createUserDocument,
    updateUserActivity,
    getUserActivity,
    syncLocalStorageToFirestore,
    loadFirestoreToLocalStorage,
    listenToProfileUpdates
};
