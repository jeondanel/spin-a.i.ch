import process from 'node:process'
import { createWeatherHandler } from '../server/openWeather.js'

export default createWeatherHandler(process.env)
