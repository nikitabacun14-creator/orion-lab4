// Лабораторная работа 4. Асинхронный JS
// Данные берём с открытого API проекта Where the ISS at:
// https://api.wheretheiss.at/v1/satellites/25544
// Ответ — JSON с координатами, высотой и скоростью станции.

var API_URL = 'https://api.wheretheiss.at/v1/satellites/25544';
var REFRESH_TIME = 15000; // автообновление раз в 15 секунд

// координаты Омска — нужны для расчёта расстояния
var OMSK = { lat: 54.9885, lon: 73.3242 };

var statusEl = document.getElementById('status');
var refreshBtn = document.getElementById('refreshBtn');
var updatedEl = document.getElementById('updated');

var latEl = document.getElementById('lat');
var lonEl = document.getElementById('lon');
var altEl = document.getElementById('alt');
var speedEl = document.getElementById('speed');
var visibilityEl = document.getElementById('visibility');
var distanceEl = document.getElementById('distance');

var timerId = null;

// расстояние между двумя точками на сфере (формула гаверсинуса), в километрах
function getDistance(lat1, lon1, lat2, lon2) {
    var R = 6371; // радиус Земли, км
    var toRad = Math.PI / 180;

    var dLat = (lat2 - lat1) * toRad;
    var dLon = (lon2 - lon1) * toRad;

    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);

    var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
}

function formatNumber(value, digits) {
    return Number(value).toFixed(digits).replace('.', ',');
}

function showStatus(text, isError) {
    statusEl.textContent = text;
    if (isError) {
        statusEl.classList.add('status--error');
    } else {
        statusEl.classList.remove('status--error');
    }
}

function showData(data) {
    var lat = Number(data.latitude);
    var lon = Number(data.longitude);

    latEl.textContent = formatNumber(lat, 2) + '°';
    lonEl.textContent = formatNumber(lon, 2) + '°';
    altEl.textContent = formatNumber(data.altitude, 1);
    speedEl.textContent = formatNumber(data.velocity, 0);
    visibilityEl.textContent = data.visibility === 'daylight' ? 'день' : 'тень';

    distanceEl.textContent = getDistance(lat, lon, OMSK.lat, OMSK.lon).toLocaleString('ru-RU');

    var date = new Date(data.timestamp * 1000);
    updatedEl.textContent = date.toLocaleTimeString('ru-RU');
}

// основная функция: запрос к API и обновление страницы
async function loadIssPosition() {
    refreshBtn.disabled = true;
    showStatus('Загружаю данные...', false);

    try {
        var response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Сервер ответил кодом ' + response.status);
        }

        var data = await response.json();
        showData(data);
        showStatus('Данные получены. Обновление каждые 15 секунд.', false);
    } catch (error) {
        // сюда попадаем и при ошибке сети, и при ошибке разбора JSON
        console.error(error);
        showStatus('Не удалось получить данные: ' + error.message + '. Проверьте интернет и нажмите «Обновить».', true);
    } finally {
        refreshBtn.disabled = false;
    }
}

function startAutoRefresh() {
    if (timerId !== null) {
        clearInterval(timerId);
    }
    timerId = setInterval(function () {
        loadIssPosition();
    }, REFRESH_TIME);
}

refreshBtn.addEventListener('click', function () {
    loadIssPosition();
    startAutoRefresh(); // после ручного обновления заново запускаем таймер
});

// первый запрос сразу при открытии страницы
loadIssPosition();
startAutoRefresh();
