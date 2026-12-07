import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { createWeatherHandler } from './server/openWeather.js'

function weatherEndpoint(mode) {
  const env = loadEnv(mode, process.cwd(), 'OPENWEATHER_')
  const handler = createWeatherHandler(env)

  function register(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url?.split('?', 1)[0] !== '/api/weather') return next()
      return handler(req, res)
    })
  }

  return { name: 'spin-weather', configureServer: register, configurePreviewServer: register }
}

export default defineConfig(({ mode }) => ({
  devtools: { apply: 'serve' },
  plugins: [react(), weatherEndpoint(mode)],
}))
