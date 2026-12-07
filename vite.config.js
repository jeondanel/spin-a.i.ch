import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { createWeatherHandler } from './server/openWeather.js'
import { createAuthHandler } from './server/auth.js'

function localEndpoints() {
  function register(server) {
    const { mode, envDir } = server.config
    let configuration
    let handler
    const authEnv = loadEnv(mode, envDir, ['DASHBOARD_', 'SUPABASE_', 'VITE_SUPABASE_URL'])
    const auth = createAuthHandler(authEnv, { local: true })

    server.middlewares.use((req, res, next) => {
      const path = req.url?.split('?', 1)[0]
      if (path === '/api/auth') return auth(req, res)
      if (path !== '/api/weather') return next()

      const env = loadEnv(mode, envDir, 'OPENWEATHER_')
      const nextConfiguration = [env.OPENWEATHER_API_KEY, env.OPENWEATHER_CITY, env.OPENWEATHER_LAT, env.OPENWEATHER_LON]
      if (!configuration || nextConfiguration.some((value, index) => value !== configuration[index])) {
        configuration = nextConfiguration
        handler = createWeatherHandler(env)
      }
      return handler(req, res)
    })
  }

  return { name: 'spin-local-api', configureServer: register, configurePreviewServer: register }
}

export default defineConfig({
  devtools: { apply: 'serve' },
  plugins: [react(), localEndpoints()],
})
