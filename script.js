// Mock data functions
function mockAccidentAlerts() {
    const alerts = ['No accidents.', 'Accident 1km ahead!'];
    return alerts[Math.floor(Math.random() * alerts.length)];
}

function mockTraffic() {
    return 'Moderate traffic on Route 66. Delay: 10min.';
}

function mockRoute(start, dest) {
    return `Route from ${start} to ${dest}: 15km, 25min. Safest path selected.`;
}

function mockWeather() {
    // Mock API fetch
    return new Promise(resolve => setTimeout(() => resolve('Rainy, 18°C. Slippery roads.'), 1000));
}

function mockV2VMessage() {
    const users = ['Vehicle A', 'Vehicle B'];
    return `${users[Math.floor(Math.random() * 2)]}: "Slow down ahead!" - ${new Date().toLocaleTimeString()}`;
}

function mockAnalytics() {
    return [
        'Trips saved: 5',
        'Alerts received: 12',
        'Miles driven: 150'
    ];
}

function mockSpeedAlert() {
    return Math.random() > 0.5 ? 'Speed limit alert: Reduce to 50km/h.' : '';
}

// Map init
let map, markers = [];
function initMap() {
    map = L.map('map').setView([51.505, -0.09], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
    // Mock stations
    const stations = [
        { lat: 51.5, lng: -0.09, name: 'Station 1' },
        { lat: 51.51, lng: -0.1, name: 'Station 2' },
        { lat: 51.49, lng: -0.08, name: 'Station 3' }
    ];
    stations.forEach(st => {
        markers.push(L.marker([st.lat, st.lng]).addTo(map).bindPopup(st.name));
    });
}

// Filter stations
function filterStations(query) {
    markers.forEach(marker => {
        const name = marker.getPopup().getContent().toLowerCase();
        if (name.includes(query.toLowerCase())) {
            marker.addTo(map);
        } else {
            map.removeLayer(marker);
        }
    });
    map.invalidateSize();
}

// Notifications
function requestNotifications() {
    if (Notification.permission !== 'granted') {
        Notification.requestPermission();
    }
}

function showNotification(title, body) {
    if (Notification.permission === 'granted') {
        new Notification(title, { body });
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    initMap();
    document.getElementById('loader').classList.add('hidden');
    requestNotifications();

    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
        showDashboard(user);
    }

    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', () => {
        document.body.classList.toggle('light-mode');
    });

    // Auth
    const authModal = new bootstrap.Modal(document.getElementById('authModal'));
    let isLogin = true;
    document.getElementById('loginBtn').addEventListener('click', () => {
        if (localStorage.getItem('user')) {
            localStorage.removeItem('user');
            location.reload();
        } else {
            document.getElementById('authTitle').textContent = 'Login';
            document.getElementById('email').classList.add('hidden');
            isLogin = true;
            authModal.show();
        }
    });

    document.getElementById('toggleAuth').addEventListener('click', () => {
        isLogin = !isLogin;
        document.getElementById('authTitle').textContent = isLogin ? 'Login' : 'Register';
        document.getElementById('email').classList.toggle('hidden', isLogin);
    });

    document.getElementById('submitAuth').addEventListener('click', () => {
        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        if (username && password && (isLogin || email)) {
            const userData = { username, email: email || '', password }; // Hash password in real app
            localStorage.setItem('user', JSON.stringify(userData));
            showDashboard(userData);
            authModal.hide();
        } else {
            alert('Fill all fields');
        }
    });

    // Subscribe
    const subModal = new bootstrap.Modal(document.getElementById('subscribeModal'));
    document.getElementById('subscribeBtn').addEventListener('click', () => subModal.show());
    document.getElementById('submitSubscribe').addEventListener('click', () => {
        console.log('Subscribed:', document.getElementById('subEmail').value, document.getElementById('subPlan').value);
        alert('Subscription successful! (Mock payment)');
        subModal.hide();
    });

    // Feedback
    const fbModal = new bootstrap.Modal(document.getElementById('feedbackModal'));
    document.getElementById('feedbackBtn').addEventListener('click', () => fbModal.show());
    let rating = 0;
    document.querySelectorAll('.star').forEach(star => {
        star.addEventListener('click', (e) => {
            rating = e.target.dataset.value;
            document.querySelectorAll('.star').forEach(s => s.classList.toggle('selected', s.dataset.value <= rating));
        });
    });
    document.getElementById('submitFeedback').addEventListener('click', () => {
        console.log('Feedback:', rating, document.getElementById('feedbackText').value);
        alert('Feedback submitted!');
        fbModal.hide();
    });

    // Profile
    const profileModal = new bootstrap.Modal(document.getElementById('profileModal'));
    document.getElementById('editProfile').addEventListener('click', () => {
        const user = JSON.parse(localStorage.getItem('user'));
        document.getElementById('editUsername').value = user.username;
        document.getElementById('editEmail').value = user.email;
        profileModal.show();
    });
    document.getElementById('saveProfile').addEventListener('click', () => {
        const newUser = {
            username: document.getElementById('editUsername').value,
            email: document.getElementById('editEmail').value,
            password: JSON.parse(localStorage.getItem('user')).password
        };
        localStorage.setItem('user', JSON.stringify(newUser));
        showDashboard(newUser);
        profileModal.hide();
    });

    // SOS with geolocation
    document.getElementById('sosBtn').addEventListener('click', () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(pos => {
                alert(`Emergency sent! Location: ${pos.coords.latitude}, ${pos.coords.longitude}`);
            }, () => alert('Location access denied.'));
        } else {
            alert('Emergency sent! (No location)');
        }
        showNotification('SOS Alert', 'Help is on the way.');
    });

    // Real-time updates
    setInterval(() => {
        document.getElementById('alerts').textContent = mockAccidentAlerts();
        document.getElementById('traffic').textContent = mockTraffic();
        mockWeather().then(data => document.getElementById('weather').textContent = data);
        document.getElementById('v2vChat').innerHTML += `<p>${mockV2VMessage()}</p>`;
        document.getElementById('v2vChat').scrollTop = document.getElementById('v2vChat').scrollHeight;
        showNotification('Update', mockAccidentAlerts());
    }, 5000);

    // Get Route
    document.getElementById('getRoute').addEventListener('click', () => {
        const start = document.getElementById('start').value;
        const dest = document.getElementById('destination').value;
        if (start && dest) {
            document.getElementById('route').textContent = mockRoute(start, dest);
            document.getElementById('speedAlert').textContent = mockSpeedAlert();
        }
    });

    // V2V Send
    document.getElementById('sendV2V').addEventListener('click', () => {
        const msg = document.getElementById('v2vMessage').value;
        if (msg) {
            document.getElementById('v2vChat').innerHTML += `<p>You: ${msg} - ${new Date().toLocaleTimeString()}</p>`;
            document.getElementById('v2vMessage').value = '';
            document.getElementById('v2vChat').scrollTop = document.getElementById('v2vChat').scrollHeight;
        }
    });

    // Station Search
    document.getElementById('stationSearch').addEventListener('input', (e) => filterStations(e.target.value));
});

function showDashboard(user) {
    document.getElementById('dashboard').classList.remove('hidden');
    document.getElementById('userName').textContent = user.username;
    document.getElementById('userEmail').textContent = `Email: ${user.email}`;
    document.getElementById('loginBtn').textContent = 'Logout';
    const analyticsList = document.getElementById('analytics');
    analyticsList.innerHTML = '';
    mockAnalytics().forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        analyticsList.appendChild(li);
    });
}