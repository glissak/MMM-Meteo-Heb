// node test.js : vérifie les codes météo et le placement des barres de température
const assert = require('assert');
global.Module = { register() {} };
const { MET_info, MET_days, MET_sun, MET_hours } = require('./MMM-Meteo-Heb.js');

const hourly = {
  time: ['2026-12-04T13:00', '2026-12-04T14:00', '2026-12-04T15:00', '2026-12-04T16:00'],
  weather_code: [61, 3, 0, 0], is_day: [1, 1, 1, 0],
  temperature_2m: [15.5, 15, 14.26, 13], relative_humidity_2m: [77, 70.4, 66, 60], precipitation: [0.1, 0, 0, 0]
};
const nextHours = MET_hours(hourly, '2026-12-04T13:15', 2);
assert.deepStrictEqual(nextHours.map((h) => [h.time, h.temp, h.humidity, h.rain]), [['14:00', '15.0', 70, '0.0'], ['15:00', '14.3', 66, '0.0']]);   // current hour skipped
assert.strictEqual(MET_hours(hourly, '2026-12-04T13:00', 5).length, 3);          // exactly on the hour: that hour is skipped too
assert.strictEqual(MET_hours(hourly, '2026-12-04T13:15', 5)[2].info.icon, 'wi-night-clear');
assert.deepStrictEqual(MET_hours(hourly, '2026-12-04T13:15', 0), []);            // 0 hides the table
assert.deepStrictEqual(MET_hours(undefined, '2026-12-04T13:15', 5), []);

const sunTimes = { sunrise: ['2026-12-04T06:24', '2026-12-05T06:25'], sunset: ['2026-12-04T16:36', '2026-12-05T16:36'] };
assert.deepStrictEqual(MET_sun(sunTimes, '2026-12-04T05:00'), { icon: 'wi-sunrise', time: '06:24' });   // before sunrise
assert.deepStrictEqual(MET_sun(sunTimes, '2026-12-04T12:15'), { icon: 'wi-sunset', time: '16:36' });    // daytime
assert.deepStrictEqual(MET_sun(sunTimes, '2026-12-04T20:00'), { icon: 'wi-sunrise', time: '06:25' });   // after sunset: tomorrow
assert.strictEqual(MET_sun({}, '2026-12-04T12:15'), null);

assert.strictEqual(MET_info(0, true).icon, 'wi-day-sunny');
assert.strictEqual(MET_info(0, false).icon, 'wi-night-clear');
assert.strictEqual(MET_info(63).text, 'גשם');
assert.strictEqual(MET_info(81).text, 'ממטרים');
assert.strictEqual(MET_info(99).text, 'סופת רעמים');
assert.strictEqual(MET_info(1234).icon, 'wi-na');

const days = MET_days({
  time: ['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20', '2026-11-21'],
  weather_code: [3, 61, 63, 61, 2, 0],
  temperature_2m_min: [9, 11.6, 11.0, 11.5, 9.1, 8],
  temperature_2m_max: [14, 15.6, 17.9, 16.4, 16.6, 15]
}, 4);
assert.deepStrictEqual(days.map((d) => d.name), ['ג׳', 'ד׳', 'ה׳', 'ו׳']);   // aujourd'hui ignoré
assert.deepStrictEqual(days.map((d) => [d.min, d.max]), [[12, 16], [11, 18], [12, 16], [9, 17]]);
assert.strictEqual(days[3].left, 0);                       // vendredi a la plus basse minimale
assert.strictEqual(days[1].left, 2 / 9);                  // mercredi : 11 → 18 sur l'échelle 9 → 18
assert.strictEqual(days[1].left + days[1].width, 1);       // il a la plus haute maximale
assert.deepStrictEqual(MET_days(undefined, 4), []);
assert.strictEqual(MET_days({ time: ['2026-12-04', '2026-12-05'], weather_code: [0, 0], temperature_2m_min: [1, 1], temperature_2m_max: [2, 2] }, 1)[0].name, 'ש׳');   // Saturday is shortened
console.log('ok');
