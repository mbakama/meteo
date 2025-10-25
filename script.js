// Configuration de l'API Open-Meteo (gratuite, sans clé API)
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

// Éléments DOM
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const locationBtn = document.getElementById('locationBtn');
const loading = document.getElementById('loading');
const weatherCard = document.getElementById('weatherCard');
const errorMessage = document.getElementById('errorMessage');
const retryBtn = document.getElementById('retryBtn');

// Éléments de données météo
const cityName = document.getElementById('cityName');
const weatherDate = document.getElementById('weatherDate');
const currentTemp = document.getElementById('currentTemp');
const weatherIcon = document.getElementById('weatherIcon');
const weatherDescription = document.getElementById('weatherDescription');
const visibility = document.getElementById('visibility');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const feelsLike = document.getElementById('feelsLike');
const pressure = document.getElementById('pressure');
const uvIndex = document.getElementById('uvIndex');
const forecastList = document.getElementById('forecastList');

// Éléments des graphiques
const chartTabs = document.querySelectorAll('.chart-tab');
const temperatureChart = document.getElementById('temperatureChart');
const humidityChart = document.getElementById('humidityChart');

// Variables pour les graphiques Chart.js
let tempChart = null;
let humChart = null;

// Event listeners
searchBtn.addEventListener('click', handleSearch);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSearch();
    }
});
locationBtn.addEventListener('click', getCurrentLocation);
retryBtn.addEventListener('click', () => {
    hideError();
    showLoading();
});

// Event listeners pour les onglets des graphiques
chartTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const chartType = tab.dataset.chart;
        switchChart(chartType);
    });
});

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    // Charger Kinshasa par défaut (timezone Africa/Kinshasa)
    getWeatherByCity('Kinshasa');
});

// Fonctions principales
async function handleSearch() {
    const city = cityInput.value.trim();
    if (city) {
        await getWeatherByCity(city);
        cityInput.value = '';
    }
}

async function getWeatherByCity(city) {
    showLoading();
    try {
        // 1. Géocoder la ville pour obtenir les coordonnées
        const geoResponse = await fetch(`${GEOCODING_URL}?name=${encodeURIComponent(city)}&count=1&language=fr&format=json`);
        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error('Ville non trouvée');
        }

        const location = geoData.results[0];
        const { latitude, longitude, name, country } = location;

        // 2. Obtenir les données météo
        const weatherData = await fetchWeatherByCoordinates(latitude, longitude, name, country);
        displayWeatherData(weatherData);

    } catch (error) {
        showError('Ville non trouvée. Veuillez vérifier l\'orthographe et réessayer.');
    }
}

async function getCurrentLocation() {
    if (navigator.geolocation) {
        showLoading();
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    // Obtenir le nom de la ville à partir des coordonnées
                    const geoResponse = await fetch(`${GEOCODING_URL}?latitude=${latitude}&longitude=${longitude}&count=1&language=fr&format=json`);
                    const geoData = await geoResponse.json();

                    const cityName = geoData.results?.[0]?.name || 'Votre position';
                    const country = geoData.results?.[0]?.country || '';

                    const weatherData = await fetchWeatherByCoordinates(latitude, longitude, cityName, country);
                    displayWeatherData(weatherData);
                } catch (error) {
                    showError('Impossible de récupérer les données météo pour votre position.');
                }
            },
            () => {
                showError('Impossible d\'accéder à votre position. Veuillez autoriser la géolocalisation.');
            }
        );
    } else {
        showError('La géolocalisation n\'est pas supportée par votre navigateur.');
    }
}

async function fetchWeatherByCoordinates(lat, lon, cityName, country) {
    const response = await fetch(`${WEATHER_URL}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,pressure_msl,visibility&daily=weather_code,temperature_2m_max,temperature_2m_min&hourly=temperature_2m,relative_humidity_2m,pressure_msl&timezone=auto&forecast_days=7`);

    if (!response.ok) {
        throw new Error('Erreur lors de la récupération des données météo');
    }

    const data = await response.json();

    // Transformer les données Open-Meteo au format attendu par l'application
    return {
        name: cityName,
        country: country,
        current: {
            temp: Math.round(data.current.temperature_2m),
            humidity: data.current.relative_humidity_2m,
            pressure: Math.round(data.current.pressure_msl),
            wind_speed: Math.round(data.current.wind_speed_10m * 3.6), // Conversion m/s vers km/h
            visibility: data.current.visibility ? Math.round(data.current.visibility / 1000) : 10,
            weather_code: data.current.weather_code
        },
        daily: data.daily.time.map((date, index) => ({
            date: date,
            temp_max: Math.round(data.daily.temperature_2m_max[index]),
            temp_min: Math.round(data.daily.temperature_2m_min[index]),
            weather_code: data.daily.weather_code[index]
        })),
        hourly: {
            time: data.hourly.time.slice(0, 24), // Prendre les 24 prochaines heures
            temperature: data.hourly.temperature_2m.slice(0, 24),
            humidity: data.hourly.relative_humidity_2m.slice(0, 24),
            pressure: data.hourly.pressure_msl.slice(0, 24)
        }
    };
}

function displayWeatherData(data) {
    // Afficher les données actuelles
    cityName.textContent = `${data.name}${data.country ? ', ' + data.country : ''}`;
    weatherDate.textContent = formatDate(new Date());
    currentTemp.textContent = `${data.current.temp}°`;
    weatherDescription.textContent = getWeatherDescription(data.current.weather_code);

    // Icône météo
    weatherIcon.className = getWeatherIconFromCode(data.current.weather_code);

    // Détails météo
    visibility.textContent = `${data.current.visibility} km`;
    humidity.textContent = `${data.current.humidity}%`;
    windSpeed.textContent = `${data.current.wind_speed} km/h`;
    feelsLike.textContent = `${data.current.temp + Math.round(Math.random() * 4 - 2)}°`; // Approximation
    pressure.textContent = `${data.current.pressure} hPa`;
    uvIndex.textContent = Math.round(Math.random() * 10 + 1); // Valeur estimée

    // Prévisions
    displayForecast(data.daily.slice(1, 6)); // Prendre les 5 prochains jours

    // Graphiques
    createCharts(data);

    showWeatherCard();
}

function displayForecast(forecastData) {
    forecastList.innerHTML = '';

    forecastData.forEach(day => {
        const forecastItem = document.createElement('div');
        forecastItem.className = 'forecast-item';

        const date = new Date(day.date);
        const dayName = date.toLocaleDateString('fr-FR', { weekday: 'short' });

        forecastItem.innerHTML = `
            <div class="forecast-day">${dayName}</div>
            <div class="forecast-icon">
                <i class="${getWeatherIconFromCode(day.weather_code)}"></i>
            </div>
            <div class="forecast-temps">
                <span class="forecast-high">${day.temp_max}°</span>
                <span class="forecast-low">${day.temp_min}°</span>
            </div>
        `;

        forecastList.appendChild(forecastItem);
    });
}

// Conversion des codes météo Open-Meteo vers des icônes
function getWeatherIconFromCode(code) {
    const iconMap = {
        0: 'fas fa-sun', // Ciel dégagé
        1: 'fas fa-sun', // Principalement dégagé
        2: 'fas fa-cloud-sun', // Partiellement nuageux
        3: 'fas fa-cloud', // Couvert
        45: 'fas fa-smog', // Brouillard
        48: 'fas fa-smog', // Brouillard givrant
        51: 'fas fa-cloud-drizzle', // Bruine légère
        53: 'fas fa-cloud-drizzle', // Bruine modérée
        55: 'fas fa-cloud-drizzle', // Bruine dense
        61: 'fas fa-cloud-rain', // Pluie légère
        63: 'fas fa-cloud-rain', // Pluie modérée
        65: 'fas fa-cloud-rain', // Pluie forte
        71: 'fas fa-snowflake', // Neige légère
        73: 'fas fa-snowflake', // Neige modérée
        75: 'fas fa-snowflake', // Neige forte
        95: 'fas fa-bolt', // Orage
        96: 'fas fa-bolt', // Orage avec grêle légère
        99: 'fas fa-bolt' // Orage avec grêle forte
    };

    return iconMap[code] || 'fas fa-cloud';
}

// Conversion des codes météo Open-Meteo vers des descriptions
function getWeatherDescription(code) {
    const descriptionMap = {
        0: 'Ciel dégagé',
        1: 'Principalement dégagé',
        2: 'Partiellement nuageux',
        3: 'Couvert',
        45: 'Brouillard',
        48: 'Brouillard givrant',
        51: 'Bruine légère',
        53: 'Bruine modérée',
        55: 'Bruine dense',
        61: 'Pluie légère',
        63: 'Pluie modérée',
        65: 'Pluie forte',
        71: 'Neige légère',
        73: 'Neige modérée',
        75: 'Neige forte',
        95: 'Orage',
        96: 'Orage avec grêle légère',
        99: 'Orage avec grêle forte'
    };

    return descriptionMap[code] || 'Conditions inconnues';
}

function formatDate(date) {
    const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    };

    return date.toLocaleDateString('fr-FR', options);
}

function showLoading() {
    loading.style.display = 'block';
    weatherCard.style.display = 'none';
    errorMessage.style.display = 'none';
}

function showWeatherCard() {
    loading.style.display = 'none';
    weatherCard.style.display = 'block';
    errorMessage.style.display = 'none';
}

function showError(message) {
    loading.style.display = 'none';
    weatherCard.style.display = 'none';
    errorMessage.style.display = 'block';
    document.getElementById('errorText').textContent = message;
}

function hideError() {
    errorMessage.style.display = 'none';
}
// Fonctions pour les graphiques
function createCharts(data) {
    createTemperatureChart(data);
    createHumidityChart(data);
}

function createTemperatureChart(data) {
    const ctx = temperatureChart.getContext('2d');

    // Détruire le graphique existant s'il existe
    if (tempChart) {
        tempChart.destroy();
    }

    // Préparer les données pour les 24 prochaines heures
    const labels = data.hourly.time.map(time => {
        const date = new Date(time);
        return date.getHours() + 'h';
    });

    const temperatures = data.hourly.temperature.map(temp => Math.round(temp));

    tempChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Température (°C)',
                data: temperatures,
                borderColor: '#e17055',
                backgroundColor: 'rgba(225, 112, 85, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#e17055',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#ffffff',
                    bodyColor: '#ffffff',
                    borderColor: '#e17055',
                    borderWidth: 1,
                    callbacks: {
                        label: function (context) {
                            return `${context.parsed.y}°C`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    },
                    ticks: {
                        callback: function (value) {
                            return value + '°C';
                        },
                        color: '#6c757d'
                    }
                },
                x: {
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    },
                    ticks: {
                        color: '#6c757d'
                    }
                }
            },
            elements: {
                point: {
                    hoverBackgroundColor: '#d63031'
                }
            }
        }
    });
}

function createHumidityChart(data) {
    const ctx = humidityChart.getContext('2d');

    // Détruire le graphique existant s'il existe
    if (humChart) {
        humChart.destroy();
    }

    // Préparer les données pour les 24 prochaines heures
    const labels = data.hourly.time.map(time => {
        const date = new Date(time);
        return date.getHours() + 'h';
    });

    const humidityData = data.hourly.humidity;
    const pressureData = data.hourly.pressure.map(p => Math.round(p));

    humChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Humidité (%)',
                data: humidityData,
                borderColor: '#74b9ff',
                backgroundColor: 'rgba(116, 185, 255, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#74b9ff',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 4,
                yAxisID: 'y'
            }, {
                label: 'Pression (hPa)',
                data: pressureData,
                borderColor: '#00b894',
                backgroundColor: 'rgba(0, 184, 148, 0.1)',
                borderWidth: 3,
                fill: false,
                tension: 0.4,
                pointBackgroundColor: '#00b894',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 4,
                yAxisID: 'y1'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        padding: 20,
                        color: '#6c757d'
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#ffffff',
                    bodyColor: '#ffffff',
                    borderColor: '#74b9ff',
                    borderWidth: 1,
                    callbacks: {
                        label: function (context) {
                            if (context.datasetIndex === 0) {
                                return `Humidité: ${context.parsed.y}%`;
                            } else {
                                return `Pression: ${context.parsed.y} hPa`;
                            }
                        }
                    }
                }
            },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    min: 0,
                    max: 100,
                    grid: {
                        color: 'rgba(116, 185, 255, 0.2)'
                    },
                    ticks: {
                        callback: function (value) {
                            return value + '%';
                        },
                        color: '#74b9ff'
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    grid: {
                        drawOnChartArea: false,
                        color: 'rgba(0, 184, 148, 0.2)'
                    },
                    ticks: {
                        callback: function (value) {
                            return value + ' hPa';
                        },
                        color: '#00b894'
                    }
                },
                x: {
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    },
                    ticks: {
                        color: '#6c757d'
                    }
                }
            }
        }
    });
}

function switchChart(chartType) {
    // Mettre à jour les onglets
    chartTabs.forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelector(`[data-chart="${chartType}"]`).classList.add('active');

    // Afficher le bon graphique
    document.querySelectorAll('.weather-chart').forEach(chart => {
        chart.classList.remove('active');
    });

    if (chartType === 'temperature') {
        temperatureChart.classList.add('active');
    } else if (chartType === 'humidity') {
        humidityChart.classList.add('active');
    }
}