import Icon from '../components/Icon'
import { Badge } from '../components/ui'
import { batchName } from '../features/batches/batch'
import Trends from '../features/dashboard/Trends'
import { latestReading, sensors, trendSeries } from '../features/dashboard/sensorData'

export default function SensorHistory({ sensor, batch, onBack, readings, sample }) {
  const metric = trendSeries[sensor]
  const data = sensors.find((item) => item[5] === sensor)
  const [icon, , placeholder, unit, , , tone] = data

  return (
    <>
      <button className="text-button back" onClick={onBack}><Icon name="back" size={16} /> Dashboard</button>
      <div className="page-heading">
        <div><h1>{metric.label}</h1><p>{batch ? batchName(batch) : 'Pre-cooling monitoring'}</p></div>
        {sample && <Badge tone="neutral">Sample readings</Badge>}
      </div>
      <article className="card metric sensor-current">
        <span className={'icon-tile ' + tone}><Icon name={icon} size={19} /></span>
        <div><h3>{sample ? 'Latest sample reading' : 'Latest reading'}</h3><div className="reading">{latestReading(readings, sensor) ?? placeholder}<span>{unit}</span></div></div>
      </article>
      <Trends title="Sensor History" sensor={sensor} readings={readings} sample={sample} />
    </>
  )
}
