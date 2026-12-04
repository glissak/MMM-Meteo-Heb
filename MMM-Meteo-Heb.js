'use strict';

Module.register('MMM-Meteo-Heb', {
  defaults: {
    lat: null,
    lon: null,
    days: 4,                  // jours de prévision, à partir de demain
    hours: 5,                 // hourly forecast rows, starting next hour; 0 hides the table and its title
    updateInterval: 10 * 60   // en secondes
  },

  getStyles() {
    return ['weather-icons.css', this.file('MMM-Meteo-Heb.css')];
  },

  start() {
    this.weather = null;
    this.load();
    setInterval(() => this.load(), this.config.updateInterval * 1000);
  },

  // Open-Meteo : gratuit, sans clé ; un seul appel pour la météo actuelle et les prévisions
  async load() {
    const params = new URLSearchParams({
      latitude: this.config.lat,
      longitude: this.config.lon,
      current: 'temperature_2m,apparent_temperature,weather_code,wind_speed_10m,is_day,relative_humidity_2m,precipitation',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset',
      timezone: 'auto',
      forecast_days: this.config.days + 1
    });
    if (this.config.hours > 0) {
      params.set('hourly', 'temperature_2m,weather_code,relative_humidity_2m,precipitation,is_day');
      params.set('forecast_hours', this.config.hours + 1);   // the list starts at the current hour, which is skipped
    }
    try {
      const response = await fetch('https://api.open-meteo.com/v1/forecast?' + params);
      if (!response.ok) throw new Error('Open-Meteo ' + response.status);
      const weather = await response.json();
      const forecast = (w) => JSON.stringify([w && w.daily, w && w.hourly]);
      const changed = forecast(weather) !== forecast(this.weather);
      this.weather = weather;
      this.updateDom(changed ? 800 : 0);
    } catch (error) {
      // On garde l'affichage précédent ; nouvel essai au prochain intervalle
      Log.error('[MMM-Meteo-Heb] ' + error.message);
    }
  },

  getDom() {
    const wrapper = MET_el('div', 'MET');
    if (!this.weather) {
      wrapper.appendChild(MET_el('div', 'dimmed small', 'מזג אוויר…'));
      return wrapper;
    }

    const now = this.weather.current;
    const info = MET_info(now.weather_code, now.is_day === 1);

    const current = MET_el('div', 'MET_current');
    current.style.setProperty('--MET-color', info.color);
    const line = MET_el('div', 'MET_now');
    // Weather icon with the next sun event (sunrise or sunset) under it
    const side = MET_el('div', 'MET_side');
    side.appendChild(MET_el('span', 'MET_icon wi ' + info.icon));
    const sun = MET_sun(this.weather.daily, now.time);
    if (sun) {
      const sunLine = MET_el('div', 'MET_sun');
      sunLine.appendChild(MET_el('i', 'wi ' + sun.icon));
      sunLine.appendChild(MET_el('span', '', sun.time));
      side.appendChild(sunLine);
    }
    line.appendChild(side);
    const main = MET_el('div', 'MET_main');
    main.appendChild(MET_el('div', 'MET_temp', now.temperature_2m.toFixed(1) + '°'));
    main.appendChild(MET_el('div', 'MET_cond', 'מרגיש כמו ' + now.apparent_temperature.toFixed(1) + '°'));
    line.appendChild(main);
    current.appendChild(line);

    // One badge per detail: [icon, text, icon color]. Add a row here to add a badge.
    const badges = [
      ['wi-strong-wind', Math.round(now.wind_speed_10m) + ' קמ"ש'],
      ['wi-humidity', Math.round(now.relative_humidity_2m) + '%'],
      ['wi-umbrella', now.precipitation.toFixed(1) + ' מ"מ', MET_RAIN]
    ];
    const row = MET_el('div', 'MET_badges');
    for (const [icon, text, color] of badges) {
      const badge = MET_el('span', 'MET_badge');
      const glyph = MET_el('i', 'wi ' + icon);
      if (color) glyph.style.color = color;
      badge.appendChild(glyph);
      badge.appendChild(MET_el('span', '', text));
      row.appendChild(badge);
    }
    current.appendChild(row);
    wrapper.appendChild(current);

    const days = MET_days(this.weather.daily, this.config.days);
    if (days.length) {
      const list = MET_el('div', 'MET_days');
      list.appendChild(MET_el('div', 'MET_label', days.length + ' הימים הקרובים'));
      for (const day of days) {
        const row = MET_el('div', 'MET_day');
        row.style.setProperty('--MET-color', day.info.color);
        row.appendChild(MET_el('span', 'MET_dayName', day.name));
        row.appendChild(MET_el('span', 'MET_dayIcon wi ' + day.info.icon));
        row.appendChild(MET_el('span', 'MET_min', day.min + '°'));
        const track = MET_el('span', 'MET_track');
        const bar = MET_el('i', '');
        // La barre va de la minimale à la maximale du jour, sur l'échelle commune à tous les jours ;
        // le dégradé couvre toute l'échelle, chaque barre n'en montre que sa portion
        bar.style.left = day.left * 100 + '%';
        bar.style.width = day.width * 100 + '%';
        bar.style.backgroundSize = 100 / day.width + '% 100%';
        bar.style.backgroundPosition = (day.width < 1 ? day.left / (1 - day.width) * 100 : 0) + '% 0';
        track.appendChild(bar);
        row.appendChild(track);
        row.appendChild(MET_el('span', 'MET_max', day.max + '°'));
        list.appendChild(row);
      }
      wrapper.appendChild(list);
    }

    const hours = MET_hours(this.weather.hourly, now.time, this.config.hours);
    if (hours.length) {
      const list = MET_el('div', 'MET_hours');
      list.appendChild(MET_el('div', 'MET_label', hours.length + ' השעות הקרובות'));
      const table = MET_el('div', 'MET_hourTable');
      for (const hour of hours) {
        table.appendChild(MET_el('span', 'MET_hourTime', hour.time));
        const icon = MET_el('span', 'MET_dayIcon wi ' + hour.info.icon);
        icon.style.setProperty('--MET-color', hour.info.color);
        table.appendChild(icon);
        table.appendChild(MET_el('span', 'MET_hourTemp', hour.temp + '°'));
        for (const [glyph, text] of [['wi-humidity', hour.humidity + '%'], ['wi-umbrella', hour.rain + ' מ"מ']]) {
          const cell = MET_el('span', 'MET_hourCell');
          cell.appendChild(MET_el('i', 'wi ' + glyph));
          cell.appendChild(MET_el('span', '', text));
          table.appendChild(cell);
        }
      }
      list.appendChild(table);
      wrapper.appendChild(list);
    }
    return wrapper;
  }
});


function MET_el(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

// Codes météo WMO d'Open-Meteo → texte, icône (Weather Icons, fournie avec MagicMirror) et couleur
const MET_SUN = '#ffd60a', MET_NIGHT = '#b9a8ff', MET_CLOUD = '#b9c4d6', MET_RAIN = '#5ac8fa';
function MET_info(code, isDay = true) {
  const pick = (day, night) => (isDay ? day : night);
  if (code === 0) return { text: 'בהיר', icon: pick('wi-day-sunny', 'wi-night-clear'), color: pick(MET_SUN, MET_NIGHT) };
  if (code === 1) return { text: 'בהיר חלקית', icon: pick('wi-day-sunny-overcast', 'wi-night-alt-partly-cloudy'), color: pick(MET_SUN, MET_NIGHT) };
  if (code === 2) return { text: 'מעונן חלקית', icon: pick('wi-day-cloudy', 'wi-night-alt-cloudy'), color: pick(MET_CLOUD, MET_NIGHT) };
  if (code === 3) return { text: 'מעונן', icon: 'wi-cloudy', color: MET_CLOUD };
  if (code === 45 || code === 48) return { text: 'ערפל', icon: 'wi-fog', color: '#9aa4b2' };
  if (code >= 51 && code <= 57) return { text: 'טפטוף', icon: 'wi-sprinkle', color: MET_RAIN };
  if (code >= 61 && code <= 67) return { text: code === 65 ? 'גשם כבד' : 'גשם', icon: 'wi-rain', color: MET_RAIN };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { text: 'שלג', icon: 'wi-snow', color: '#e6f2ff' };
  if (code >= 80 && code <= 82) return { text: 'ממטרים', icon: 'wi-showers', color: MET_RAIN };
  if (code >= 95 && code <= 99) return { text: 'סופת רעמים', icon: code === 95 ? 'wi-thunderstorm' : 'wi-storm-showers', color: '#bf5af2' };
  return { text: '', icon: 'wi-na', color: MET_CLOUD };
}

// Prévisions à partir de demain, avec la position de chaque barre sur l'échelle commune des températures
function MET_days(daily, count) {
  if (!daily || !daily.time) return [];
  const days = daily.time.slice(1, count + 1).map((date, i) => ({
    name: new Date(date + 'T12:00').toLocaleDateString('he-IL', { weekday: 'short' }).replace('יום ', '').replace('שבת', 'ש׳'),
    info: MET_info(daily.weather_code[i + 1]),
    min: Math.round(daily.temperature_2m_min[i + 1]),
    max: Math.round(daily.temperature_2m_max[i + 1])
  }));
  const lo = Math.min(...days.map((d) => d.min)), hi = Math.max(...days.map((d) => d.max));
  const span = Math.max(1, hi - lo);
  for (const d of days) {
    d.left = (d.min - lo) / span;
    d.width = Math.max(0.04, (d.max - d.min) / span);
  }
  return days;
}

// Next sun event: sunrise until it happens, then sunset, then tomorrow's sunrise.
// `now` and the daily times are local ISO strings from the same Open-Meteo answer, so they compare as text.
// ponytail: `now` is the API's time (15-minute steps) and the module redraws only on load, so the switch can lag ~25 minutes.
function MET_sun(daily, now) {
  if (!daily || !daily.sunrise || !daily.sunset) return null;
  const hour = (iso) => iso.slice(11, 16);
  if (now < daily.sunrise[0]) return { icon: 'wi-sunrise', time: hour(daily.sunrise[0]) };
  if (now < daily.sunset[0]) return { icon: 'wi-sunset', time: hour(daily.sunset[0]) };
  return { icon: 'wi-sunrise', time: hour(daily.sunrise[1] || daily.sunrise[0]) };
}

// Hourly forecast: the first `count` hours after `now` (local ISO strings from the same answer, compared as text)
function MET_hours(hourly, now, count) {
  if (!hourly || !hourly.time || !(count > 0)) return [];
  return hourly.time
    .map((time, i) => ({
      iso: time,
      time: time.slice(11, 16),
      info: MET_info(hourly.weather_code[i], hourly.is_day[i] === 1),
      temp: hourly.temperature_2m[i].toFixed(1),
      humidity: Math.round(hourly.relative_humidity_2m[i]),
      rain: hourly.precipitation[i].toFixed(1)
    }))
    .filter((hour) => hour.iso > now)
    .slice(0, count);
}

if (typeof module !== 'undefined') module.exports = { MET_info, MET_days, MET_sun, MET_hours };
