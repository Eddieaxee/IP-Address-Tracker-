// Get your API key from https://geo.ipify.org/
const API_KEY = "at_zCrHXiWRHnC7klkCRU2mio38BwSxs";

// DOM elements
const ipInput = document.getElementById('ip-input');
const searchBtn = document.getElementById('search-btn');
const ipAddressDisplay = document.getElementById('ip-address-display');
const locationDisplay = document.getElementById('location-display');
const timezoneDisplay = document.getElementById('timezone-display');
const ispDisplay = document.getElementById('isp-display');
const mapContainer = document.getElementById('map');

// Initialize the map and a marker
let map;
let marker;

// Function to initialize the map
function initializeMap(lat, lng) {
    if (map) {
        map.remove(); // Remove old map if it exists
    }
    
    map = L.map(mapContainer).setView([lat, lng], 13);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19
    }).addTo(map);

    // Add a marker to the map
    marker = L.marker([lat, lng]).addTo(map);
}

// Function to update the map's location and marker
function updateMap(lat, lng) {
    if (map) {
        // Move the map view to the new coordinates
        map.setView([lat, lng], 13);

        // Remove the old marker if it exists
        if (marker) {
            map.removeLayer(marker);
        }

        // Create a new marker at the new coordinates
        marker = L.marker([lat, lng]).addTo(map);

    } else {
        // If the map hasn't been initialized, do it now
        initializeMap(lat, lng);
    }
}

// Function to fetch data from the API
// Function to fetch data from the API
async function fetchIpData(query = '') {
    try {
        // Regular expressions to check for private IP address ranges
        const isPrivateIp = (query) => {
            const privateIpRanges = [
                /^10\./,
                /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
                /^192\.168\./
            ];
            return privateIpRanges.some(range => range.test(query));
        };

        if (isPrivateIp(query)) {
            // Display a clear message for private IPs
            updateInfoPanel({
                ip: query,
                location: { city: 'N/A', country: 'N/A', postalCode: '' },
                timezone: 'N/A',
                isp: 'N/A'
            });
            // You might want to also clear the map or show a generic view
            if (map) {
                map.setView([0, 0], 1); // Center the map to a global view
                if (marker) {
                    map.removeLayer(marker); // Remove the marker
                }
            }
            throw new Error('This is a private IP address and cannot be geolocated.');
        }

        let url = `https://geo.ipify.org/api/v2/country,city?apiKey=${API_KEY}`;
        if (query) {
            // Check if the query is a valid IP address or domain
            if (query.match(/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/)) {
                url += `&ipAddress=${query}`;
            } else {
                url += `&domain=${query}`;
            }
        }
        
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Failed to fetch IP data. Please enter a valid IP address or domain.');
        }
        const data = await response.json();
        
        updateInfoPanel(data);
        updateMap(data.location.lat, data.location.lng);

    } catch (error) {
        console.error('Error:', error);
        alert(error.message);
    }
}
// Function to update the HTML info panel
function updateInfoPanel(data) {
    ipAddressDisplay.textContent = data.ip;
    locationDisplay.textContent = `${data.location.city}, ${data.location.country} ${data.location.postalCode}`;
    timezoneDisplay.textContent = `UTC ${data.location.timezone}`;
    ispDisplay.textContent = data.isp;
}

// Event listener for the search button
searchBtn.addEventListener('click', () => {
    fetchIpData(ipInput.value);
});

// Event listener for pressing 'Enter' in the input field
ipInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        fetchIpData(ipInput.value);
    }
});

// Fetch data for the user's IP on page load
window.addEventListener('load', () => {
    fetchIpData();
});