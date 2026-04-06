import express from 'express';
import fetch from 'node-fetch';
import { default as countriesData } from 'world-countries';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

const API_KEY = '65fdbcbb204a117813b3776254d595f0';

// ── HOME ──────────────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.render('home');
});

// ── WEATHER: user submits a city name ─────────────────────────────────────────
app.post('/weather', async (req, res) => {
  let city = req.body.city;
  try {
    let url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=imperial`;
    let response = await fetch(url);
    let data = await response.json();
    res.render('weather', { data, city });
  } catch (err) {
    res.status(500).send('Error fetching weather: ' + err.message);
  }
});

// ── COUNTRIES: list all countries ─────────────────────────────────────────────
app.get('/countries', (req, res) => {
  let countries = countriesData.map(c => ({
    name: c.name.common,
    capital: c.capital ? c.capital[0] : 'N/A',
    region: c.region,
    population: c.population,
    flag: c.flag
  }));
  countries.sort((a, b) => a.name.localeCompare(b.name));
  res.render('countries', { countries });
});

// ── COUNTRY DETAIL: user picks a country ──────────────────────────────────────
app.post('/country', (req, res) => {
  let selectedName = req.body.country;
  let found = countriesData.find(c => c.name.common === selectedName);
  let country = {
    name: found.name.common,
    capital: found.capital ? found.capital[0] : 'N/A',
    region: found.region,
    subregion: found.subregion || 'N/A',
    population: found.population ? found.population.toLocaleString() : 'N/A',
    flag: found.flag,
    languages: found.languages ? Object.values(found.languages).join(', ') : 'N/A',
    currencies: found.currencies ? Object.values(found.currencies).map(c => c.name).join(', ') : 'N/A',
    area: found.area ? found.area.toLocaleString() + ' km²' : 'N/A'
  };
  res.render('country', { country });
});

app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});