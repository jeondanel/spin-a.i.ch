import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { createWeatherHandler } from './server/openWeather.js'

function weatherEndpoint() {
  function register(server) {
    const { mode, envDir } = server.config
    let configuration
    let handler

    server.middlewares.use((req, res, next) => {
      if (req.url?.split('?', 1)[0] !== '/api/weather') return next()

      const env = loadEnv(mode, envDir, 'OPENWEATHER_')
      const nextConfiguration = [env.OPENWEATHER_API_KEY, env.OPENWEATHER_CITY, env.OPENWEATHER_LAT, env.OPENWEATHER_LON]
      if (!configuration || nextConfiguration.some((value, index) => value !== configuration[index])) {
        configuration = nextConfiguration
        handler = createWeatherHandler(env)
      }
      return handler(req, res)
    })
  }

  return { name: 'spin-weather', configureServer: register, configurePreviewServer: register }
}

export default defineConfig({
  devtools: { apply: 'serve' },
  plugins: [react(), weatherEndpoint()],
})
