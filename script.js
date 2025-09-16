const apiKey = "c8e70c347d280a54061c0dd94358ce04";

// Get weather for searched city
function getWeather() {
  const city = document.getElementById("cityInput").value.trim();
  if (!city) return showError("Please enter a city name");
  fetchWeather(city);
}

// Get weather using geolocation
function getLocationWeather() {
  if (!navigator.geolocation) {
    showError("Geolocation not supported by your browser.");
    return;
  }
  navigator.geolocation.getCurrentPosition(
    position => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      fetchWeatherByCoords(lat, lon);
    },
    () => showError("Unable to retrieve your location.")
  );
}

// Fetch current weather by city
function fetchWeather(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
  fetch(url)
    .then(res => {
      if (!res.ok) throw new Error("City not found");
      return res.json();
    })
    .then(data => {
      displayWeather(data);
      fetchForecast(data.coord.lat, data.coord.lon);
    })
    .catch(err => showError(err.message));
}

// Fetch current weather by coordinates
function fetchWeatherByCoords(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  fetch(url)
    .then(res => res.json())
    .then(data => {
      displayWeather(data);
      fetchForecast(lat, lon);
    })
    .catch(err => showError("Failed to fetch location weather"));
}

// Display current weather
function displayWeather(data) {
  document.getElementById("weatherInfo").innerHTML = `
    <h2>${data.name}, ${data.sys.country}</h2>
    <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png" />
    <p><strong>${data.weather[0].main}</strong> - ${data.weather[0].description}</p>
    <p>🌡️ Temp: ${data.main.temp}°C</p>
    <p>💧 Humidity: ${data.main.humidity}%</p>
    <p>🌬️ Wind: ${data.wind.speed} m/s</p>
  `;
}

// Fetch and display 5-day forecast
function fetchForecast(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  fetch(url)
    .then(res => res.json())
    .then(data => {
      const forecastDiv = document.getElementById("forecastInfo");
      forecastDiv.innerHTML = "<h3>5-Day Forecast</h3>";

      const daily = {};

      data.list.forEach(item => {
        const date = item.dt_txt.split(" ")[0];
        if (!daily[date] && item.dt_txt.includes("12:00:00")) {
          daily[date] = item;
        }
      });

      Object.keys(daily).slice(0, 5).forEach(date => {
        const item = daily[date];
        forecastDiv.innerHTML += `
          <div class="forecast-day">
            <p><strong>${new Date(date).toDateString()}</strong></p>
            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png" />
            <p>${item.weather[0].main} - ${item.weather[0].description}</p>
            <p>🌡️ ${item.main.temp}°C</p>
          </div>
        `;
      });
    });
}

// Show error messages
function showError(message) {
  document.getElementById("weatherInfo").innerHTML = `<p style="color:red;">${message}</p>`;
  document.getElementById("forecastInfo").innerHTML = "";
}
