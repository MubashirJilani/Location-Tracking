// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    // Hide loading screen
    setTimeout(() => {
        document.getElementById('loadingScreen').style.opacity = '0';
        setTimeout(() => {
            document.getElementById('loadingScreen').style.display = 'none';
        }, 500);
    }, 1500);

    // Initialize map
    initMap();
    
    // Setup event listeners
    setupEventListeners();
    
    // Initialize tracking simulation
    initTrackingSimulation();
});

// Map initialization
let map, marker, trackInterval;

function initMap() {
    // Default coordinates (New York)
    const defaultCoords = [40.7128, -74.0060];
    
    // Initialize map
    map = L.map('trackingMap').setView(defaultCoords, 13);
    
    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);
    
    // Add marker
    marker = L.marker(defaultCoords).addTo(map);
    
    // Add circle for accuracy
    L.circle(defaultCoords, {
        color: '#e63946',
        fillColor: '#ff6b6b',
        fillOpacity: 0.2,
        radius: 50
    }).addTo(map);
    
    // Add popup
    marker.bindPopup("<b>Tracked Device</b><br>Live location<br>Accuracy: High").openPopup();
    
    // Initialize preview map (simplified)
    const previewMap = L.map('mapPreview').setView([40.7128, -74.0060], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap'
    }).addTo(previewMap);
    L.marker([40.7128, -74.0060]).addTo(previewMap);
}

// Event listeners setup
function setupEventListeners() {
    // Method card selection
    const methodCards = document.querySelectorAll('.method-card');
    methodCards.forEach(card => {
        card.addEventListener('click', function() {
            methodCards.forEach(c => c.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // Track phone button
    document.getElementById('trackPhone').addEventListener('click', trackByPhone);
    
    // Track device button
    document.getElementById('trackDevice').addEventListener('click', trackByDevice);
    
    // Scan QR button
    document.getElementById('scanQR').addEventListener('click', simulateQRScan);
    
    // Refresh results
    document.getElementById('refreshResults').addEventListener('click', refreshTracking);
    
    // Share results
    document.getElementById('shareResults').addEventListener('click', shareResults);
    
    // Support form
    document.getElementById('supportForm').addEventListener('submit', handleSupportSubmit);
    
    // Mobile menu toggle
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            navMenu.style.display = navMenu.style.display === 'flex' ? 'none' : 'flex';
        });
    }
    
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
                
                // Close mobile menu if open
                if (window.innerWidth <= 768) {
                    navMenu.style.display = 'none';
                }
            }
        });
    });
}

// Tracking functions
function trackByPhone() {
    const phoneInput = document.getElementById('phoneInput');
    const phoneNumber = phoneInput.value.trim();
    
    if (!phoneNumber) {
        showNotification('Please enter a phone number', 'error');
        return;
    }
    
    if (!/^\d{10,15}$/.test(phoneNumber.replace(/\D/g, ''))) {
        showNotification('Please enter a valid phone number', 'error');
        return;
    }
    
    showNotification(`Tracking request sent to +1${phoneNumber}`, 'success');
    simulateTracking();
}

function trackByDevice() {
    const deviceInput = document.getElementById('deviceIdInput');
    const deviceId = deviceInput.value.trim();
    
    if (!deviceId) {
        showNotification('Please enter a device ID', 'error');
        return;
    }
    
    if (deviceId.length < 10) {
        showNotification('Please enter a valid device ID', 'error');
        return;
    }
    
    showNotification(`Tracking device ${deviceId}...`, 'success');
    simulateTracking();
}

function simulateQRScan() {
    showNotification('QR scanner activated - Point camera at QR code', 'info');
    
    // Simulate scanning after delay
    setTimeout(() => {
        showNotification('QR code scanned successfully! Starting tracking...', 'success');
        simulateTracking();
    }, 2000);
}

function simulateTracking() {
    // Show tracking results
    document.getElementById('trackingResults').scrollIntoView({ behavior: 'smooth' });
    
    // Update status
    document.getElementById('trackingStatus').innerHTML = '<i class="fas fa-circle"></i> Active Tracking';
    document.getElementById('trackingStatus').className = 'detail-value status-active';
    
    // Start simulated movement
    if (trackInterval) clearInterval(trackInterval);
    
    let lat = 40.7128;
    let lng = -74.0060;
    let step = 0;
    
    trackInterval = setInterval(() => {
        // Simulate movement in Manhattan
        const movements = [
            [0.001, 0],      // North
            [0, 0.001],      // East
            [-0.001, 0],     // South
            [0, -0.001]      // West
        ];
        
        const movement = movements[step % 4];
        lat += movement[0];
        lng += movement[1];
        
        // Update map
        marker.setLatLng([lat, lng]);
        map.setView([lat, lng]);
        
        // Update details
        document.getElementById('lastUpdated').textContent = 'Just now';
        document.getElementById('locationCoords').textContent = 
            `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° W`;
        
        // Randomize other values
        document.getElementById('deviceBattery').textContent = 
            `${Math.max(50, 100 - step * 2)}%`;
        document.getElementById('deviceSpeed').textContent = 
            `${Math.floor(Math.random() * 50)} km/h`;
        
        step++;
        
        // Update address based on approximate location
        updateSimulatedAddress(lat, lng);
        
    }, 3000); // Update every 3 seconds
}

function updateSimulatedAddress(lat, lng) {
    const addresses = [
        "123 Main Street, New York, NY 10001",
        "456 Broadway, New York, NY 10003",
        "789 Park Avenue, New York, NY 10022",
        "101 Wall Street, New York, NY 10005",
        "202 5th Avenue, New York, NY 10010"
    ];
    
    const index = Math.floor(Math.random() * addresses.length);
    document.getElementById('locationAddress').textContent = addresses[index];
}

function refreshTracking() {
    showNotification('Refreshing tracking data...', 'info');
    
    // Simulate API call
    setTimeout(() => {
        document.getElementById('lastUpdated').textContent = new Date().toLocaleTimeString();
        showNotification('Tracking data updated', 'success');
    }, 1000);
}

function shareResults() {
    if (navigator.share) {
        navigator.share({
            title: 'SecureTrack Location',
            text: 'Check out this location on SecureTrack',
            url: window.location.href
        });
    } else {
        // Fallback for browsers without Web Share API
        navigator.clipboard.writeText(window.location.href);
        showNotification('Link copied to clipboard!', 'success');
    }
}

function initTrackingSimulation() {
    // Simulate initial tracking data
    setTimeout(() => {
        const simData = {
            status: 'active',
            battery: 85,
            accuracy: 'High (5m)',
            speed: '0 km/h',
            altitude: '15m'
        };
        
        document.getElementById('deviceBattery').textContent = `${simData.battery}%`;
        document.getElementById('trackingAccuracy').textContent = simData.accuracy;
        document.getElementById('deviceSpeed').textContent = simData.speed;
        document.getElementById('deviceAltitude').textContent = simData.altitude;
    }, 2000);
}

function handleSupportSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    // Simulate form submission
    showNotification('Support request submitted successfully!', 'success');
    
    // Reset form
    e.target.reset();
    
    // Simulate support response
    setTimeout(() => {
        showNotification('Our support team will contact you within 24 hours.', 'info');
    }, 2000);
}

// Notification system
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(n => n.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
        <button class="notification-close"><i class="fas fa-times"></i></button>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#2ecc71' : type === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        max-width: 400px;
    `;
    
    // Add CSS for animation
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            .notification-close {
                background: none;
                border: none;
                color: white;
                cursor: pointer;
                margin-left: auto;
            }
        `;
        document.head.appendChild(style);
    }
    
    // Add close button functionality
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
    
    document.body.appendChild(notification);
}

// Add slideOut animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Simulate connection status
setInterval(() => {
    const statusElement = document.getElementById('trackingStatus');
    if (Math.random() > 0.9) { // 10% chance of connection issue
        statusElement.innerHTML = '<i class="fas fa-circle"></i> Connection Lost';
        statusElement.className = 'detail-value';
        statusElement.style.color = '#e74c3c';
        
        setTimeout(() => {
            statusElement.innerHTML = '<i class="fas fa-circle"></i> Active Tracking';
            statusElement.className = 'detail-value status-active';
        }, 3000);
    }
}, 10000);

// Add scroll effect to navigation
window.addEventListener('scroll', () => {
    const nav = document.querySelector('.main-nav');
    if (window.scrollY > 100) {
        nav.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.15)';
        nav.style.background = 'rgba(255, 255, 255, 0.95)';
        nav.style.backdropFilter = 'blur(10px)';
    } else {
        nav.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
        nav.style.background = 'var(--white)';
        nav.style.backdropFilter = 'none';
    }
});