const openWeather = 'https://api.openweathermap.org'
const refreshMs = 10 * 60 * 1000

async function requestWeather(path, params, key) {
  const url = new URL(path, openWeather)
  url.search = new URLSearchParams({ ...params, appid: key })
  const response = await fetch(url, { signal: AbortSignal.timeout(7000) })
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error('OpenWeather did not accept the API key.')
    }
    if (response.status === 429) throw new Error('OpenWeather request limit reached. Try again later.')
    throw new Error('OpenWeather is temporarily unavailable.')
  }
  return response.json()
}

async function resolveLocation({ city, lat, lon, key }) {
  if (lat || lon) {
    const latitude = Number(lat)
    const longitude = Number(lon)
    if (!lat || !lon || !Number.isFinite(latitude) || !Number.isFinite(longitude) ||
        Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
      throw new Error('Set a valid latitude and longitude for the farm.')
    }
    return { lat: latitude, lon: longitude, label: city }
  }

  const [result] = await requestWeather('/geo/1.0/direct', { q: city, limit: 1 }, key)
  if (!result) throw new Error('OpenWeather could not find the configured farm location.')
  return { lat: result.lat, lon: result.lon, label: [result.name, result.country].filter(Boolean).join(', ') }
}

async function getConditions(location, key) {
  const params = { lat: location.lat, lon: location.lon, units: 'metric' }
  const [current, forecast] = await Promise.all([
    requestWeather('/data/2.5/weather', params, key),
    requestWeather('/data/2.5/forecast', { ...params, cnt: 8 }, key).catch(() => null),
  ])
  const temperature = current.main?.temp
  const humidity = current.main?.humidity
  if (!Number.isFinite(temperature) || !Number.isFinite(humidity)) {
    throw new Error('OpenWeather returned incomplete conditions.')
  }

  const now = Math.floor(Date.now() / 1000)
  const chances = (forecast?.list ?? [])
    .filter(({ dt, pop }) => dt >= now && dt <= now + 86400 && Number.isFinite(pop))
    .map(({ pop }) => pop)
  return {
    location: location.label || [current.name, current.sys?.country].filter(Boolean).join(', '),
    temperature,
    humidity,
    condition: current.weather?.[0]?.description || 'Current conditions',
    precipitation: (current.rain?.['1h'] ?? 0) + (current.snow?.['1h'] ?? 0),
    windSpeed: Number.isFinite(current.wind?.speed) ? current.wind.speed : null,
    precipitationChance: chances.length ? Math.round(Math.max(...chances) * 100) : null,
  }
}

export function createWeatherHandler(env) {
  const config = {
    key: env.OPENWEATHER_API_KEY?.trim(),
    city: env.OPENWEATHER_CITY?.trim(),
    lat: env.OPENWEATHER_LAT?.trim(),
    lon: env.OPENWEATHER_LON?.trim(),
  }
  let location
  let cached
  let expiresAt = 0
  let pending
  let retryAt = 0
  let lastError

  async function refresh() {
    location ??= await resolveLocation(config)
    cached = await getConditions(location, config.key)
    expiresAt = Date.now() + refreshMs
    return cached
  }

  return async function weatherHandler(req, res) {
    function send(status, body) {
      res.statusCode = status
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      const cacheable = status === 200 && !body.stale
      res.setHeader('Cache-Control', cacheable ? 'public, max-age=60' : 'no-store')
      if (cacheable) res.setHeader('Vercel-CDN-Cache-Control', 's-maxage=300, stale-while-revalidate=60')
      res.end(JSON.stringify(body))
    }

    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET')
      return send(405, { error: 'Method not allowed.' })
    }
    if (req.url?.includes('?')) return send(400, { error: 'The weather endpoint uses the configured farm location.' })
    if (!config.key) return send(503, { error: 'OpenWeather API key is missing.' })
    if (!config.city && !config.lat && !config.lon) {
      return send(503, { error: 'Farm weather location is not configured.' })
    }
    if (Date.now() < expiresAt) return send(200, cached)
    if (Date.now() < retryAt) {
      return cached ? send(200, { ...cached, stale: true }) : send(502, { error: lastError })
    }

    try {
      pending ??= refresh().finally(() => { pending = undefined })
      return send(200, await pending)
    } catch (error) {
      // Network errors may include the upstream URL. Return only predefined messages.
      const safeMessages = [
        'OpenWeather did not accept the API key.',
        'OpenWeather request limit reached. Try again later.',
        'OpenWeather is temporarily unavailable.',
        'Set a valid latitude and longitude for the farm.',
        'OpenWeather could not find the configured farm location.',
        'OpenWeather returned incomplete conditions.',
      ]
      lastError = safeMessages.includes(error.message) ? error.message : 'OpenWeather is temporarily unavailable.'
      retryAt = Date.now() + 30_000
      if (cached) return send(200, { ...cached, stale: true })
      return send(502, { error: lastError })
    }
  }
}
