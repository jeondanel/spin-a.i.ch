import Icon from '../components/Icon'
import { Badge } from '../components/ui'
import { batchName } from '../features/batches/batch'
import Trends from '../features/dashboard/Trends'
import { dailySensorReadings, sensors, trendSeries } from '../features/dashboard/sensorData'

export default function SensorHistory({ sensor, batch, onBack, readings, sample }) {
  const metric = trendSeries[sensor]
  const data = sensors.find((item) => item[5] === sensor)
  const [icon, , placeholder, unit, , , tone] = data
  const daily = dailySensorReadings(readings, sensor)

  return (
    <>
      <button className="text-button back" onClick={onBack}><Icon name="back" size={16} /> Dashboard</button>
      <div className="page-heading">
        <div><h1>{metric.label}</h1><p>{batch ? batchName(batch) : 'Pre-cooling monitoring'}</p></div>
        {sample && <Badge tone="neutral">Sample readings</Badge>}
      </div>
      <section className="sensor-days" aria-label="Latest reading for each day">
        {daily.map(({ label, values }) => (
          <article className="card metric sensor-current" key={label}>
            <span className={'icon-tile ' + tone}><Icon name={icon} size={19} /></span>
            <div><h3>{label}</h3><div className="reading">{values[sensor] ?? placeholder}<span>{unit}</span></div></div>
          </article>
        ))}
      </section>
      <Trends title="Three-day Sensor History" sensor={sensor} readings={daily} sample={sample} />
    </>
  )
}
