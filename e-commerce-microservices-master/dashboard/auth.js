const API_IP = window.location.hostname || 'localhost';
const GATEWAY = `http://${API_IP}:8900`;
const URLS = {
    users: `${GATEWAY}/api/accounts/users`
};

const authStatus = document.getElementById('authStatus');

// Handle Login
document.getElementById('loginBtn').addEventListener('click', async () => {
    const username = document.getElementById('loginUser').value;
    const pass = document.getElementById('loginPass').value;

    if (!username || !pass) {
        authStatus.innerHTML = '<span style="color:#f43f5e">⚠️ Please enter credentials</span>';
        return;
    }

    authStatus.innerHTML = '<span style="color:#6366f1">⏳ Authenticating...</span>';

    try {
        const res = await fetch(`${URLS.users}?name=${username}`);
        if (!res.ok) throw new Error('Admin account not found');
        
        const user = await res.json();
        
        // Match password
        if (user.userPassword === pass) {
            // CRITICAL: check if user is admin
            const userRole = user.role?.roleName || 'ROLE_USER';
            if (userRole !== 'ROLE_ADMIN') {
                throw new Error('Access Denied: Admin privileges required');
            }

            authStatus.innerHTML = '<span style="color:#10b981">✅ Access Granted. Welcome, ' + (user.userDetails?.firstName || user.userName) + '!</span>';
            
            const storageUser = {
                id: user.id,
                name: user.userDetails?.firstName + ' ' + user.userDetails?.lastName,
                userName: user.userName,
                role: userRole
            };
            localStorage.setItem('velvet_user', JSON.stringify(storageUser));
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            throw new Error('Incorrect credentials');
        }
    } catch (err) {
        authStatus.innerHTML = `<span style="color:#f43f5e">❌ ${err.message}</span>`;
    }
});
