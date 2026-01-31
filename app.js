// Wanderlust Travel Planner - Main Application
document.addEventListener('DOMContentLoaded', function() {
    console.log('Wanderlust Travel Planner initialized');
    
    // Current state
    const appState = {
        selectedCountry: null,
        selectedCity: null,
        selectedYear: new Date().getFullYear(),
        countries: [],
        savedPlans: JSON.parse(localStorage.getItem('wanderlustPlans')) || []
    };
    
    // API Configuration
    const API_CONFIG = {
        HOLIDAYS: 'https://date.nager.at/api/v3',
        WEATHER: 'https://api.open-meteo.com/v1/forecast',
        CURRENCY: 'https://api.exchangerate-api.com/v4/latest/USD',
        COUNTRIES: 'https://restcountries.com/v3.1/all'
    };
    
    // DOM Elements
    const elements = {
        // Navigation
        navLinks: document.querySelectorAll('.nav-link'),
        
        // Dashboard
        countrySelect: document.getElementById('country-select'),
        citySelect: document.getElementById('city-select'),
        yearSelect: document.getElementById('year-select'),
        loadDataBtn: document.getElementById('load-data-btn'),
        countryFlag: document.getElementById('country-flag'),
        countryInfo: document.getElementById('country-info'),
        
        // Stats
        countriesCount: document.getElementById('countries-count'),
        holidaysCount: document.getElementById('holidays-count'),
        eventsCount: document.getElementById('events-count'),
        plansCount: document.getElementById('plans-count'),
        
        // Quick stats
        holidayStat: document.getElementById('holiday-stat'),
        eventStat: document.getElementById('event-stat'),
        weatherStat: document.getElementById('weather-stat'),
        weatherLocation: document.getElementById('weather-location'),
        currencyStat: document.getElementById('currency-stat'),
        currencyLabel: document.getElementById('currency-label'),
        
        // Views
        views: document.querySelectorAll('.view'),
        
        // Currency
        amountFrom: document.getElementById('amount-from'),
        currencyFrom: document.getElementById('currency-from'),
        amountTo: document.getElementById('amount-to'),
        currencyTo: document.getElementById('currency-to'),
        swapCurrencies: document.getElementById('swap-currencies'),
        convertBtn: document.getElementById('convert-btn'),
        conversionText: document.getElementById('conversion-text'),
        rateInfo: document.getElementById('rate-info'),
        popularCurrencies: document.getElementById('popular-currencies'),
        
        // Loading
        loadingOverlay: document.getElementById('loading-overlay')
    };
    
    // Time display
    function updateCurrentTime() {
        const now = new Date();
        const options = { 
            weekday: 'short', 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        const timeString = now.toLocaleDateString('en-US', options);
        
        const timeElement = document.getElementById('current-time');
        if (timeElement) {
            timeElement.textContent = timeString;
        }
    }
    
    // Initialize routing
    function initRouting() {
        // Handle nav clicks
        elements.navLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const targetView = this.getAttribute('href').substring(1);
                
                // Update active nav
                elements.navLinks.forEach(l => l.classList.remove('active'));
                this.classList.add('active');
                
                // Show target view
                elements.views.forEach(view => view.classList.remove('active'));
                document.getElementById(`${targetView}-view`).classList.add('active');
                
                // Update URL hash
                window.location.hash = targetView;
            });
        });
        
        // Handle initial hash
        if (window.location.hash) {
            const hash = window.location.hash.substring(1);
            const navLink = document.querySelector(`.nav-link[href="#${hash}"]`);
            if (navLink) {
                navLink.click();
            }
        }
    }
    
    // Load countries
    async function loadCountries() {
        try {
            showLoading();
            
            // Try to load from API
            const response = await fetch(API_CONFIG.COUNTRIES);
            const countries = await response.json();
            
            // Process and sort countries
            const processedCountries = countries
                .map(country => ({
                    code: country.cca2,
                    name: country.name.common,
                    capital: country.capital ? country.capital[0] : 'N/A',
                    population: country.population,
                    region: country.region,
                    flag: country.flags.png
                }))
                .sort((a, b) => a.name.localeCompare(b.name));
            
            appState.countries = processedCountries;
            
            // Populate dropdown
            elements.countrySelect.innerHTML = '<option value="">Select Country</option>';
            processedCountries.forEach(country => {
                const option = document.createElement('option');
                option.value = country.code;
                option.textContent = `${country.name} (${country.code})`;
                elements.countrySelect.appendChild(option);
            });
            
            // Update stats
            elements.countriesCount.textContent = `${processedCountries.length}+`;
            
            console.log(`Loaded ${processedCountries.length} countries`);
            
        } catch (error) {
            console.error('Error loading countries:', error);
            
            // Fallback to hardcoded countries
            const fallbackCountries = [
                {code: 'US', name: 'United States', capital: 'Washington D.C.', population: 331002651, region: 'Americas'},
                {code: 'GB', name: 'United Kingdom', capital: 'London', population: 67886011, region: 'Europe'},
                {code: 'FR', name: 'France', capital: 'Paris', population: 65273511, region: 'Europe'},
                {code: 'DE', name: 'Germany', capital: 'Berlin', population: 83783942, region: 'Europe'},
                {code: 'IT', name: 'Italy', capital: 'Rome', population: 60461826, region: 'Europe'},
                {code: 'ES', name: 'Spain', capital: 'Madrid', population: 46754778, region: 'Europe'},
                {code: 'JP', name: 'Japan', capital: 'Tokyo', population: 126476461, region: 'Asia'},
                {code: 'CN', name: 'China', capital: 'Beijing', population: 1439323776, region: 'Asia'},
                {code: 'IN', name: 'India', capital: 'New Delhi', population: 1380004385, region: 'Asia'},
                {code: 'EG', name: 'Egypt', capital: 'Cairo', population: 102334404, region: 'Africa'},
                {code: 'BR', name: 'Brazil', capital: 'Brasília', population: 212559417, region: 'Americas'},
                {code: 'AU', name: 'Australia', capital: 'Canberra', population: 25499884, region: 'Oceania'},
                {code: 'CA', name: 'Canada', capital: 'Ottawa', population: 37742154, region: 'Americas'},
                {code: 'MX', name: 'Mexico', capital: 'Mexico City', population: 128932753, region: 'Americas'},
                {code: 'RU', name: 'Russia', capital: 'Moscow', population: 145934462, region: 'Europe'},
                {code: 'KR', name: 'South Korea', capital: 'Seoul', population: 51269185, region: 'Asia'},
                {code: 'SA', name: 'Saudi Arabia', capital: 'Riyadh', population: 34813871, region: 'Asia'},
                {code: 'AE', name: 'United Arab Emirates', capital: 'Abu Dhabi', population: 9890402, region: 'Asia'},
                {code: 'TR', name: 'Turkey', capital: 'Ankara', population: 84339067, region: 'Asia'},
                {code: 'ZA', name: 'South Africa', capital: 'Pretoria', population: 59308690, region: 'Africa'}
            ];
            
            appState.countries = fallbackCountries;
            elements.countrySelect.innerHTML = '<option value="">Select Country</option>';
            fallbackCountries.forEach(country => {
                const option = document.createElement('option');
                option.value = country.code;
                option.textContent = `${country.name} (${country.code})`;
                elements.countrySelect.appendChild(option);
            });
            
            elements.countriesCount.textContent = `${fallbackCountries.length}+`;
        } finally {
            hideLoading();
        }
    }
    
    // Handle country selection
    function initCountrySelection() {
        elements.countrySelect.addEventListener('change', function() {
            const countryCode = this.value;
            
            if (!countryCode) {
                elements.citySelect.innerHTML = '<option value="">Select a country first</option>';
                elements.citySelect.disabled = true;
                elements.loadDataBtn.disabled = true;
                elements.countryFlag.innerHTML = '';
                return;
            }
            
            // Find selected country
            const selectedCountry = appState.countries.find(c => c.code === countryCode);
            appState.selectedCountry = selectedCountry;
            
            // Load cities for this country
            loadCitiesForCountry(countryCode);
            
            // Load country flag
            if (selectedCountry.flag) {
                elements.countryFlag.innerHTML = `<img src="${selectedCountry.flag}" alt="${selectedCountry.name} flag">`;
            } else {
                // Use flagcdn if no flag in API
                elements.countryFlag.innerHTML = `<img src="https://flagcdn.com/w40/${countryCode.toLowerCase()}.png" alt="${selectedCountry.name} flag">`;
            }
            
            // Enable load button
            elements.loadDataBtn.disabled = false;
            
            // Update quick currency stat
            updateCurrencyStat(countryCode);
        });
        
        elements.yearSelect.addEventListener('change', function() {
            appState.selectedYear = this.value;
        });
        
        elements.loadDataBtn.addEventListener('click', loadDestinationData);
    }
    
    // Load cities for selected country
    function loadCitiesForCountry(countryCode) {
        // Common cities by country (simplified - in real app use geonames API)
        const cityMap = {
            'US': ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia'],
            'GB': ['London', 'Manchester', 'Birmingham', 'Liverpool', 'Glasgow', 'Edinburgh'],
            'FR': ['Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice', 'Strasbourg'],
            'DE': ['Berlin', 'Hamburg', 'Munich', 'Cologne', 'Frankfurt', 'Stuttgart'],
            'IT': ['Rome', 'Milan', 'Naples', 'Turin', 'Palermo', 'Florence'],
            'ES': ['Madrid', 'Barcelona', 'Valencia', 'Seville', 'Zaragoza', 'Malaga'],
            'JP': ['Tokyo', 'Yokohama', 'Osaka', 'Nagoya', 'Sapporo', 'Fukuoka'],
            'CN': ['Beijing', 'Shanghai', 'Guangzhou', 'Shenzhen', 'Chengdu', 'Wuhan'],
            'IN': ['New Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata'],
            'EG': ['Cairo', 'Alexandria', 'Giza', 'Shubra El-Kheima', 'Port Said', 'Suez'],
            'BR': ['São Paulo', 'Rio de Janeiro', 'Brasília', 'Salvador', 'Fortaleza', 'Belo Horizonte'],
            'AU': ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Canberra'],
            'CA': ['Toronto', 'Montreal', 'Vancouver', 'Calgary', 'Edmonton', 'Ottawa'],
            'MX': ['Mexico City', 'Guadalajara', 'Monterrey', 'Puebla', 'Tijuana', 'León'],
            'RU': ['Moscow', 'Saint Petersburg', 'Novosibirsk', 'Yekaterinburg', 'Kazan', 'Nizhny Novgorod'],
            'KR': ['Seoul', 'Busan', 'Incheon', 'Daegu', 'Daejeon', 'Gwangju'],
            'SA': ['Riyadh', 'Jeddah', 'Mecca', 'Medina', 'Dammam', 'Tabuk'],
            'AE': ['Dubai', 'Abu Dhabi', 'Sharjah', 'Al Ain', 'Ajman', 'Ras Al Khaimah'],
            'TR': ['Istanbul', 'Ankara', 'Izmir', 'Bursa', 'Antalya', 'Konya'],
            'ZA': ['Johannesburg', 'Cape Town', 'Durban', 'Pretoria', 'Port Elizabeth', 'Bloemfontein']
        };
        
        const defaultCities = ['Capital City', 'Major City 1', 'Major City 2', 'Major City 3'];
        const cities = cityMap[countryCode] || defaultCities;
        
        elements.citySelect.innerHTML = '<option value="">Select City</option>';
        cities.forEach(city => {
            const option = document.createElement('option');
            option.value = city;
            option.textContent = city;
            elements.citySelect.appendChild(option);
        });
        
        elements.citySelect.disabled = false;
        elements.citySelect.value = '';
    }
    
    // Load destination data
    async function loadDestinationData() {
        const countryCode = elements.countrySelect.value;
        const city = elements.citySelect.value;
        const year = elements.yearSelect.value;
        
        if (!countryCode || !city) {
            alert('Please select both a country and a city');
            return;
        }
        
        showLoading();
        
        appState.selectedCountry = appState.countries.find(c => c.code === countryCode);
        appState.selectedCity = city;
        appState.selectedYear = year;
        
        try {
            // Load country info
            await loadCountryInfo(countryCode);
            
            // Load holidays
            await loadHolidays(countryCode, year);
            
            // Load weather
            await loadWeather(countryCode, city);
            
            // Update all views
            updateAllViews();
            
            console.log('Destination data loaded successfully');
            
        } catch (error) {
            console.error('Error loading destination data:', error);
            alert('Error loading data. Please try again.');
        } finally {
            hideLoading();
        }
    }
    
    // Load country information
    async function loadCountryInfo(countryCode) {
        try {
            const response = await fetch(`https://restcountries.com/v3.1/alpha/${countryCode}`);
            const data = await response.json();
            const country = data[0];
            
            // Display country info
            const infoHTML = `
                <div class="info-item">
                    <h4>Capital</h4>
                    <p>${country.capital ? country.capital[0] : 'N/A'}</p>
                </div>
                <div class="info-item">
                    <h4>Population</h4>
                    <p>${country.population.toLocaleString()}</p>
                </div>
                <div class="info-item">
                    <h4>Region</h4>
                    <p>${country.region}</p>
                </div>
                <div class="info-item">
                    <h4>Language</h4>
                    <p>${country.languages ? Object.values(country.languages)[0] : 'N/A'}</p>
                </div>
                <div class="info-item">
                    <h4>Currency</h4>
                    <p>${country.currencies ? Object.values(country.currencies)[0].name : 'N/A'}</p>
                </div>
                <div class="info-item">
                    <h4>Timezone</h4>
                    <p>${country.timezones ? country.timezones[0] : 'N/A'}</p>
                </div>
            `;
            
            elements.countryInfo.innerHTML = infoHTML;
            
        } catch (error) {
            console.error('Error loading country info:', error);
            elements.countryInfo.innerHTML = '<p class="empty-state">Error loading country information</p>';
        }
    }
    
    // Load holidays
    async function loadHolidays(countryCode, year) {
        try {
            const response = await fetch(`${API_CONFIG.HOLIDAYS}/PublicHolidays/${year}/${countryCode}`);
            const holidays = await response.json();
            
            // Update holiday count
            elements.holidaysCount.textContent = holidays.length;
            elements.holidayStat.textContent = holidays.length;
            
            // Update holidays view
            updateHolidaysView(holidays);
            
            return holidays;
            
        } catch (error) {
            console.error('Error loading holidays:', error);
            elements.holidayStat.textContent = '0';
            return [];
        }
    }
    
    // Update holidays view
    function updateHolidaysView(holidays) {
        const holidaysContent = document.getElementById('holidays-content');
        
        if (!holidays || holidays.length === 0) {
            holidaysContent.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-alt"></i>
                    <h3>No Holidays Found</h3>
                    <p>No public holidays found for the selected country and year</p>
                </div>
            `;
            return;
        }
        
        let holidaysHTML = `
            <div class="view-controls">
                <h3>${holidays.length} Public Holidays in ${appState.selectedCountry.name} (${appState.selectedYear})</h3>
                <div class="controls">
                    <button class="btn-secondary" id="save-all-holidays">
                        <i class="fas fa-bookmark"></i> Save All Long Weekends
                    </button>
                </div>
            </div>
            <div class="holidays-list">
        `;
        
        holidays.forEach((holiday, index) => {
            const date = new Date(holiday.date);
            const isLongWeekend = isLongWeekendCheck(date, holidays);
            
            holidaysHTML += `
                <div class="holiday-item ${isLongWeekend ? 'long-weekend' : ''}">
                    <div class="holiday-date">
                        <div class="date-day">${date.getDate()}</div>
                        <div class="date-month">${date.toLocaleDateString('en-US', {month: 'short'})}</div>
                        <div class="date-year">${date.getFullYear()}</div>
                    </div>
                    <div class="holiday-info">
                        <h4>${holiday.localName}</h4>
                        <p class="holiday-enname">${holiday.name}</p>
                        <div class="holiday-tags">
                            <span class="tag ${holiday.fixed ? 'fixed' : 'movable'}">
                                ${holiday.fixed ? 'Fixed Date' : 'Variable Date'}
                            </span>
                            ${isLongWeekend ? '<span class="tag long-weekend-tag">Long Weekend</span>' : ''}
                        </div>
                    </div>
                    <div class="holiday-actions">
                        <button class="btn-icon save-holiday" data-index="${index}">
                            <i class="fas fa-bookmark"></i> Save
                        </button>
                    </div>
                </div>
            `;
        });
        
        holidaysHTML += `</div>`;
        holidaysContent.innerHTML = holidaysHTML;
        
        // Add event listeners to save buttons
        document.querySelectorAll('.save-holiday').forEach(button => {
            button.addEventListener('click', function() {
                const index = this.getAttribute('data-index');
                savePlan(holidays[index], 'holiday');
            });
        });
        
        // Add event listener to save all long weekends
        document.getElementById('save-all-holidays')?.addEventListener('click', function() {
            const longWeekends = holidays.filter((holiday, idx) => 
                isLongWeekendCheck(new Date(holiday.date), holidays)
            );
            
            longWeekends.forEach(holiday => {
                savePlan(holiday, 'long-weekend');
            });
            
            alert(`Saved ${longWeekends.length} long weekends to your plans!`);
        });
    }
    
    // Check if a holiday creates a long weekend
    function isLongWeekendCheck(date, holidays) {
        const dayOfWeek = date.getDay();
        return dayOfWeek === 5 || dayOfWeek === 1; // Friday or Monday
    }
    
    // Load weather
    async function loadWeather(countryCode, city) {
        try {
            // Get coordinates for the city (simplified - using capital coordinates)
            const country = appState.countries.find(c => c.code === countryCode);
            
            // For simplicity, use approximate coordinates
            const coordinates = {
                'US': { lat: 40.7128, lon: -74.0060 }, // New York
                'GB': { lat: 51.5074, lon: -0.1278 }, // London
                'FR': { lat: 48.8566, lon: 2.3522 }, // Paris
                'DE': { lat: 52.5200, lon: 13.4050 }, // Berlin
                'IT': { lat: 41.9028, lon: 12.4964 }, // Rome
                'ES': { lat: 40.4168, lon: -3.7038 }, // Madrid
                'JP': { lat: 35.6762, lon: 139.6503 }, // Tokyo
                'CN': { lat: 39.9042, lon: 116.4074 }, // Beijing
                'IN': { lat: 28.6139, lon: 77.2090 }, // New Delhi
                'EG': { lat: 30.0444, lon: 31.2357 }, // Cairo
                'BR': { lat: -23.5505, lon: -46.6333 }, // São Paulo
                'AU': { lat: -33.8688, lon: 151.2093 }, // Sydney
                'CA': { lat: 43.6532, lon: -79.3832 }, // Toronto
                'MX': { lat: 19.4326, lon: -99.1332 }, // Mexico City
                'RU': { lat: 55.7558, lon: 37.6173 }, // Moscow
                'KR': { lat: 37.5665, lon: 126.9780 }, // Seoul
                'SA': { lat: 24.7136, lon: 46.6753 }, // Riyadh
                'AE': { lat: 25.2048, lon: 55.2708 }, // Dubai
                'TR': { lat: 41.0082, lon: 28.9784 }, // Istanbul
                'ZA': { lat: -26.2041, lon: 28.0473 } // Johannesburg
            };
            
            const coords = coordinates[countryCode] || { lat: 0, lon: 0 };
            
            // Fetch weather data
            const response = await fetch(
                `${API_CONFIG.WEATHER}?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
            );
            
            const weatherData = await response.json();
            
            // Update weather stat
            const currentTemp = Math.round(weatherData.current.temperature_2m);
            elements.weatherStat.textContent = `${currentTemp}°C`;
            elements.weatherLocation.textContent = `${city}, ${countryCode}`;
            
            // Update weather view
            updateWeatherView(weatherData, city);
            
            return weatherData;
            
        } catch (error) {
            console.error('Error loading weather:', error);
            elements.weatherStat.textContent = '--°C';
            return null;
        }
    }
    
    // Update weather view
    function updateWeatherView(weatherData, city) {
        const weatherContent = document.getElementById('weather-content');
        
        if (!weatherData) {
            weatherContent.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-cloud-sun"></i>
                    <h3>Weather Data Unavailable</h3>
                    <p>Could not load weather data for ${city}</p>
                </div>
            `;
            return;
        }
        
        const current = weatherData.current;
        const daily = weatherData.daily;
        
        // Weather code to description mapping
        const weatherCodes = {
            0: 'Clear sky',
            1: 'Mainly clear',
            2: 'Partly cloudy',
            3: 'Overcast',
            45: 'Fog',
            48: 'Depositing rime fog',
            51: 'Light drizzle',
            53: 'Moderate drizzle',
            55: 'Dense drizzle',
            56: 'Light freezing drizzle',
            57: 'Dense freezing drizzle',
            61: 'Slight rain',
            63: 'Moderate rain',
            65: 'Heavy rain',
            66: 'Light freezing rain',
            67: 'Heavy freezing rain',
            71: 'Slight snow fall',
            73: 'Moderate snow fall',
            75: 'Heavy snow fall',
            77: 'Snow grains',
            80: 'Slight rain showers',
            81: 'Moderate rain showers',
            82: 'Violent rain showers',
            85: 'Slight snow showers',
            86: 'Heavy snow showers',
            95: 'Thunderstorm',
            96: 'Thunderstorm with slight hail',
            99: 'Thunderstorm with heavy hail'
        };
        
        const weatherDescription = weatherCodes[current.weather_code] || 'Unknown';
        
        let weatherHTML = `
            <div class="current-weather">
                <h3>Current Weather in ${city}</h3>
                <div class="weather-card current">
                    <div class="weather-main">
                        <div class="temp-large">${Math.round(current.temperature_2m)}°C</div>
                        <div class="weather-desc">${weatherDescription}</div>
                        <div class="weather-location">${city}</div>
                    </div>
                    <div class="weather-details">
                        <div class="detail">
                            <i class="fas fa-wind"></i>
                            <span>Wind: ${current.wind_speed_10m} km/h</span>
                        </div>
                        <div class="detail">
                            <i class="fas fa-temperature-high"></i>
                            <span>Feels like: ${Math.round(current.temperature_2m)}°C</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="forecast">
                <h3>7-Day Forecast</h3>
                <div class="forecast-cards">
        `;
        
        // Show next 7 days
        for (let i = 0; i < 7 && i < daily.time.length; i++) {
            const date = new Date(daily.time[i]);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            const maxTemp = Math.round(daily.temperature_2m_max[i]);
            const minTemp = Math.round(daily.temperature_2m_min[i]);
            const weatherCode = daily.weather_code[i];
            const description = weatherCodes[weatherCode] || 'Unknown';
            
            weatherHTML += `
                <div class="forecast-card">
                    <div class="forecast-day">${dayName}</div>
                    <div class="forecast-date">${date.getDate()}/${date.getMonth() + 1}</div>
                    <div class="forecast-icon">
                        <i class="fas fa-${getWeatherIcon(weatherCode)}"></i>
                    </div>
                    <div class="forecast-temp">
                        <span class="temp-max">${maxTemp}°</span>
                        <span class="temp-min">${minTemp}°</span>
                    </div>
                    <div class="forecast-desc">${description}</div>
                </div>
            `;
        }
        
        weatherHTML += `
                </div>
            </div>
            
            <div class="weather-actions">
                <button class="btn-secondary" id="save-weather-plan">
                    <i class="fas fa-bookmark"></i> Save This Weather Forecast
                </button>
            </div>
        `;
        
        weatherContent.innerHTML = weatherHTML;
        
        // Add event listener to save weather plan
        document.getElementById('save-weather-plan')?.addEventListener('click', function() {
            const weatherPlan = {
                type: 'weather',
                location: city,
                country: appState.selectedCountry.code,
                date: new Date().toISOString().split('T')[0],
                temperature: Math.round(current.temperature_2m),
                description: weatherDescription
            };
            
            savePlan(weatherPlan, 'weather');
        });
    }
    
    // Get weather icon based on weather code
    function getWeatherIcon(weatherCode) {
        if (weatherCode === 0) return 'sun';
        if (weatherCode <= 3) return 'cloud-sun';
        if (weatherCode <= 55) return 'cloud-rain';
        if (weatherCode <= 67) return 'cloud-rain';
        if (weatherCode <= 77) return 'snowflake';
        if (weatherCode <= 82) return 'cloud-showers-heavy';
        if (weatherCode <= 86) return 'snowflake';
        return 'bolt';
    }
    
    // Update currency stat
    async function updateCurrencyStat(countryCode) {
        try {
            // Get currency for country
            const response = await fetch(`https://restcountries.com/v3.1/alpha/${countryCode}`);
            const data = await response.json();
            const country = data[0];
            
            if (country.currencies) {
                const currencyCode = Object.keys(country.currencies)[0];
                const currencyName = country.currencies[currencyCode].name;
                
                // Get exchange rate
                const exchangeResponse = await fetch(API_CONFIG.CURRENCY);
                const exchangeData = await exchangeResponse.json();
                
                if (exchangeData.rates[currencyCode]) {
                    const rate = exchangeData.rates[currencyCode];
                    elements.currencyStat.textContent = `1 USD = ${rate.toFixed(2)} ${currencyCode}`;
                    elements.currencyLabel.textContent = currencyName;
                }
            }
        } catch (error) {
            console.error('Error updating currency stat:', error);
            elements.currencyStat.textContent = '--';
        }
    }
    
    // Initialize currency converter
    function initCurrencyConverter() {
        // Load popular currencies
        loadPopularCurrencies();
        
        // Convert on button click
        elements.convertBtn.addEventListener('click', convertCurrency);
        
        // Swap currencies
        elements.swapCurrencies.addEventListener('click', function() {
            const fromCurrency = elements.currencyFrom.value;
            const toCurrency = elements.currencyTo.value;
            
            elements.currencyFrom.value = toCurrency;
            elements.currencyTo.value = fromCurrency;
            
            convertCurrency();
        });
        
        // Convert on input change
        elements.amountFrom.addEventListener('input', convertCurrency);
        elements.currencyFrom.addEventListener('change', convertCurrency);
        elements.currencyTo.addEventListener('change', convertCurrency);
        
        // Initial conversion
        setTimeout(convertCurrency, 1000);
    }
    
    // Convert currency
    async function convertCurrency() {
        try {
            const fromCurrency = elements.currencyFrom.value;
            const toCurrency = elements.currencyTo.value;
            const amount = parseFloat(elements.amountFrom.value) || 0;
            
            if (amount <= 0) {
                elements.amountTo.value = '';
                elements.conversionText.textContent = 'Enter amount to convert';
                return;
            }
            
            // Fetch exchange rates
            const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${fromCurrency}`);
            const data = await response.json();
            
            if (!data.rates || !data.rates[toCurrency]) {
                throw new Error('Invalid currency');
            }
            
            const rate = data.rates[toCurrency];
            const convertedAmount = amount * rate;
            
            // Update UI
            elements.amountTo.value = convertedAmount.toFixed(2);
            elements.conversionText.textContent = `${amount} ${fromCurrency} = ${convertedAmount.toFixed(2)} ${toCurrency}`;
            elements.rateInfo.textContent = `1 ${fromCurrency} = ${rate.toFixed(4)} ${toCurrency} • Rates update daily`;
            
        } catch (error) {
            console.error('Error converting currency:', error);
            elements.conversionText.textContent = 'Error converting currency';
            elements.rateInfo.textContent = 'Please check your connection and try again';
        }
    }
    
    // Load popular currencies
    async function loadPopularCurrencies() {
        try {
            const response = await fetch(API_CONFIG.CURRENCY);
            const data = await response.json();
            
            const popularCodes = ['EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'EGP', 'AED', 'INR'];
            
            let currenciesHTML = '';
            
            popularCodes.forEach(code => {
                if (data.rates[code]) {
                    const rate = data.rates[code];
                    currenciesHTML += `
                        <div class="currency-item">
                            <div class="code">${code}</div>
                            <div class="name">${getCurrencyName(code)}</div>
                            <div class="rate">${rate.toFixed(2)}</div>
                        </div>
                    `;
                }
            });
            
            elements.popularCurrencies.innerHTML = currenciesHTML;
            
        } catch (error) {
            console.error('Error loading popular currencies:', error);
            elements.popularCurrencies.innerHTML = '<p>Error loading currency data</p>';
        }
    }
    
    // Get currency name from code
    function getCurrencyName(code) {
        const currencyNames = {
            'USD': 'US Dollar',
            'EUR': 'Euro',
            'GBP': 'British Pound',
            'JPY': 'Japanese Yen',
            'CAD': 'Canadian Dollar',
            'AUD': 'Australian Dollar',
            'CHF': 'Swiss Franc',
            'CNY': 'Chinese Yuan',
            'EGP': 'Egyptian Pound',
            'AED': 'UAE Dirham',
            'INR': 'Indian Rupee'
        };
        
        return currencyNames[code] || code;
    }
    
    // Save plan to localStorage
    function savePlan(item, type) {
        const plan = {
            id: Date.now(),
            type: type,
            data: item,
            savedAt: new Date().toISOString(),
            country: appState.selectedCountry?.code,
            city: appState.selectedCity
        };
        
        appState.savedPlans.push(plan);
        localStorage.setItem('wanderlustPlans', JSON.stringify(appState.savedPlans));
        
        // Update plans count
        updatePlansCount();
        
        // Show confirmation
        showNotification(`${type} saved to your plans!`);
        
        // Update plans view if visible
        if (document.getElementById('plans-view').classList.contains('active')) {
            updatePlansView();
        }
    }
    
    // Update plans view
    function updatePlansView() {
        const plansContent = document.getElementById('plans-content');
        
        if (appState.savedPlans.length === 0) {
            plansContent.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-bookmark"></i>
                    <h3>No Saved Plans Yet</h3>
                    <p>Start exploring and save holidays, events, or long weekends you like!</p>
                </div>
            `;
            return;
        }
        
        let plansHTML = `
            <div class="plans-header">
                <h3>${appState.savedPlans.length} Saved Plans</h3>
                <button class="btn-secondary" id="clear-all-plans">
                    <i class="fas fa-trash"></i> Clear All
                </button>
            </div>
            <div class="plans-grid">
        `;
        
        appState.savedPlans.forEach(plan => {
            const date = new Date(plan.savedAt);
            const dateString = date.toLocaleDateString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
            
            let title = '';
            let icon = '';
            let description = '';
            
            if (plan.type === 'holiday') {
                title = plan.data.localName || plan.data.name;
                icon = 'fas fa-calendar-alt';
                description = `Public Holiday • ${new Date(plan.data.date).toLocaleDateString()}`;
            } else if (plan.type === 'weather') {
                title = `Weather in ${plan.data.location}`;
                icon = 'fas fa-cloud-sun';
                description = `${plan.data.temperature}°C • ${plan.data.description}`;
            } else if (plan.type === 'long-weekend') {
                title = `Long Weekend: ${plan.data.localName}`;
                icon = 'fas fa-umbrella-beach';
                description = `Perfect for a mini-trip • ${new Date(plan.data.date).toLocaleDateString()}`;
            } else {
                title = `Saved ${plan.type}`;
                icon = 'fas fa-bookmark';
                description = `Saved on ${dateString}`;
            }
            
            plansHTML += `
                <div class="plan-card">
                    <div class="plan-header">
                        <div class="plan-icon">
                            <i class="${icon}"></i>
                        </div>
                        <div class="plan-title">
                            <h4>${title}</h4>
                            <p>${description}</p>
                        </div>
                        <button class="btn-icon delete-plan" data-id="${plan.id}">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="plan-meta">
                        <span><i class="fas fa-map-marker-alt"></i> ${plan.country || 'Unknown'}</span>
                        <span><i class="fas fa-clock"></i> ${dateString}</span>
                    </div>
                </div>
            `;
        });
        
        plansHTML += `
            </div>
        `;
        
        plansContent.innerHTML = plansHTML;
        
        // Add event listeners to delete buttons
        document.querySelectorAll('.delete-plan').forEach(button => {
            button.addEventListener('click', function() {
                const id = parseInt(this.getAttribute('data-id'));
                deletePlan(id);
            });
        });
        
        // Add event listener to clear all button
        document.getElementById('clear-all-plans')?.addEventListener('click', function() {
            if (confirm('Are you sure you want to delete all saved plans?')) {
                clearAllPlans();
            }
        });
    }
    
    // Delete a plan
    function deletePlan(id) {
        appState.savedPlans = appState.savedPlans.filter(plan => plan.id !== id);
        localStorage.setItem('wanderlustPlans', JSON.stringify(appState.savedPlans));
        updatePlansCount();
        updatePlansView();
        showNotification('Plan deleted');
    }
    
    // Clear all plans
    function clearAllPlans() {
        appState.savedPlans = [];
        localStorage.removeItem('wanderlustPlans');
        updatePlansCount();
        updatePlansView();
        showNotification('All plans cleared');
    }
    
    // Update plans count
    function updatePlansCount() {
        elements.plansCount.textContent = appState.savedPlans.length;
    }
    
    // Update all views
    function updateAllViews() {
        updatePlansView();
        // Other views are updated when data is loaded
    }
    
    // Show notification
    function showNotification(message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        `;
        
        // Style the notification
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: #10b981;
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            display: flex;
            align-items: center;
            gap: 10px;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
            z-index: 3000;
            animation: slideIn 0.3s ease;
        `;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
        
        // Add keyframes for animation
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }
    
    // Loading functions
    function showLoading() {
        elements.loadingOverlay.style.display = 'flex';
    }
    
    function hideLoading() {
        elements.loadingOverlay.style.display = 'none';
    }
    
    // Initialize everything
    function init() {
        console.log('Initializing Wanderlust Travel Planner...');
        
        // Update time
        updateCurrentTime();
        setInterval(updateCurrentTime, 60000);
        
        // Initialize routing
        initRouting();
        
        // Load countries
        loadCountries();
        
        // Initialize country selection
        initCountrySelection();
        
        // Initialize currency converter
        initCurrencyConverter();
        
        // Update plans count
        updatePlansCount();
        
        // Show initial view
        console.log('Application initialized successfully');
    }
    
    // Start the application
    init();
});