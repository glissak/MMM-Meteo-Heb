# MMM-Meteo-Heb

A [MagicMirror²](https://magicmirror.builders) module that shows the current weather and the next days in Hebrew, right to left, with one temperature range bar per day. Data comes from [Open-Meteo](https://open-meteo.com): free, no API key, no account.

This is a Hebrew version of [MMM-Meteo](https://github.com/FabienBounoir/MMM-Meteo) by Fabien Bounoir (MIT). It is maintained separately and does not track the original.

## What is different from the original

- All texts are in Hebrew, for example `מרגיש כמו 14.0°`.
- The current weather shows the icon with the next sunrise or sunset under it, the temperature with one decimal, and three badges: wind, humidity and precipitation.
- An hourly forecast table can be shown under the daily forecast (`hours` option).
- Day names are short Hebrew names (`א׳` to `ו׳`, and `ש׳` for Saturday).
- The layout is right to left: day name on the right, maximum temperature on the left, and the bar runs from cold on the right to warm on the left.
- The module is narrower (as wide as the three badges instead of 19em), with smaller columns and fonts in the forecast table.
- There is no title above the current weather.

## Installation

```sh
cd ~/MagicMirror/modules
git clone https://github.com/glissak/MMM-Meteo-Heb.git
```

No `npm install` is needed (Node 18 or later).

## Configuration

```js
{
	module: "MMM-Meteo-Heb",
	position: "top_left",
	config: {
		lat: 32.0853,
		lon: 34.7818,
		days: 4
	}
},
```

To find your coordinates, right-click the place in Google Maps; the first line of the menu shows them.

| Option | Default | Description |
| --- | --- | --- |
| `lat` | none | Latitude (required) |
| `lon` | none | Longitude (required) |
| `days` | `4` | Number of forecast days, starting tomorrow (up to 15) |
| `hours` | `5` | Number of hourly forecast rows, starting next hour; `0` hides the table and its title |
| `updateInterval` | `600` | Refresh interval, in seconds |

If Open-Meteo does not answer, the module keeps the last display and tries again at the next interval.

## Test

```sh
node test.js
```

## License

MIT. See [LICENSE](LICENSE), which keeps the original author's copyright notice.
