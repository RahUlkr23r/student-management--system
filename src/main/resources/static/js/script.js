// API Base URL
const API_BASE_URL = 'http://localhost:8080/api';

// DOM Elements
let authToken = localStorage.getItem('authToken');

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    if (notification) {
        notification.innerHTML = `
            <div class="alert alert-${type} alert-dismissible fade show" role="alert">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            const alert = notification.querySelector('.alert');
            if (alert) {
                alert.remove();
            }
        }, 5000);
    }
}

// Handle registration form submission
if (document.getElementById('registrationForm')) {
    document.getElementById('registrationForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const userData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            password: document.getElementById('password').value,
            phoneNo: document.getElementById('phoneNo').value,
            profession: document.getElementById('profession').value
        };
        
        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                showNotification('Registration successful! You can now login.', 'success');
                setTimeout(() => {
                    window.location.href = '/login';
                }, 2000);
            } else {
                showNotification(result.message, 'danger');
            }
        } catch (error) {
            showNotification('An error occurred during registration.', 'danger');
        }
    });
}

// Handle login form submission
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const credentials = {
            email: document.getElementById('email').value,
            password: document.getElementById('password').value
        };
        
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(credentials)
            });
            
            const result = await response.json();
            
            if (result.success) {
                localStorage.setItem('authToken', result.token);
                showNotification('Login successful!', 'success');
                setTimeout(() => {
                    window.location.href = '/home';
                }, 1000);
            } else {
                showNotification(result.message, 'danger');
            }
        } catch (error) {
            showNotification('An error occurred during login.', 'danger');
        }
    });
}

// Load users on home page
if (document.getElementById('usersTable')) {
    document.addEventListener('DOMContentLoaded', async () => {
        if (!authToken) {
            window.location.href = '/login';
            return;
        }
        
        await loadUsers();
        
        // Handle logout
        document.getElementById('logoutBtn').addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('authToken');
            window.location.href = '/login';
        });
    });
}

// Load all users
async function loadUsers() {
    try {
        const response = await fetch(`${API_BASE_URL}/users`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (response.status === 401) {
            localStorage.removeItem('authToken');
            window.location.href = '/login';
            return;
        }
        
        const users = await response.json();
        const usersTable = document.getElementById('usersTable');
        usersTable.innerHTML = '';
        
        users.forEach(user => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>${user.phoneNo}</td>
                <td>${user.profession}</td>
                <td>
                    <button class="btn btn-sm btn-primary edit-btn" data-id="${user.id}">Edit</button>
                    <button class="btn btn-sm btn-danger delete-btn" data-id="${user.id}">Delete</button>
                </td>
            `;
            usersTable.appendChild(row);
        });
        
        // Add event listeners to edit and delete buttons
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => openEditModal(btn.getAttribute('data-id')));
        });
        
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => deleteUser(btn.getAttribute('data-id')));
        });
        
        // Handle update button click
        document.getElementById('updateUserBtn').addEventListener('click', updateUser);
    } catch (error) {
        showNotification('Error loading users', 'danger');
    }
}

// Open edit modal
async function openEditModal(userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (response.ok) {
            const user = await response.json();
            document.getElementById('editUserId').value = user.id;
            document.getElementById('editName').value = user.name;
            document.getElementById('editPhoneNo').value = user.phoneNo;
            document.getElementById('editProfession').value = user.profession;
            
            const modal = new bootstrap.Modal(document.getElementById('editUserModal'));
            modal.show();
        } else {
            showNotification('Error loading user data', 'danger');
        }
    } catch (error) {
        showNotification('Error loading user data', 'danger');
    }
}

// Update user
async function updateUser() {
    const userId = document.getElementById('editUserId').value;
    const userData = {
        name: document.getElementById('editName').value,
        phoneNo: document.getElementById('editPhoneNo').value,
        profession: document.getElementById('editProfession').value
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify(userData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('User updated successfully', 'success');
            bootstrap.Modal.getInstance(document.getElementById('editUserModal')).hide();
            await loadUsers();
        } else {
            showNotification(result.message, 'danger');
        }
    } catch (error) {
        showNotification('Error updating user', 'danger');
    }
}

// Delete user
async function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('User deleted successfully', 'success');
            await loadUsers();
        } else {
            showNotification(result.message, 'danger');
        }
    } catch (error) {
        showNotification('Error deleting user', 'danger');
    }
}