import Icon from '../components/Icon'
import { Badge } from '../components/ui'
import { batchName } from '../features/batches/batch'
import Trends from '../features/dashboard/Trends'
import { preCoolingSensors, sensors, trendSeries } from '../features/dashboard/sensorData'

export default function SensorHistory({ sensor, batch, onBack }) {
  const metric = trendSeries[sensor]
  const sample = batch ? batch.sample : preCoolingSensors.some((item) => item[5] === sensor)
  const data = sensors.find((item) => item[5] === sensor)
  const [icon, , value, unit, , , tone] = data

  return (
    <>
      <button className="text-button back" onClick={onBack}><Icon name="back" size={16} /> Dashboard</button>
      <div className="page-heading">
        <div><h1>{metric.label}</h1><p>{batch ? batchName(batch) : 'Pre-cooling monitoring'}</p></div>
        {sample && <Badge tone="neutral">Sample readings</Badge>}
      </div>
      <article className="card metric sensor-current">
        <span className={'icon-tile ' + tone}><Icon name={icon} size={19} /></span>
        <div><h3>Latest reading</h3><div className="reading">{sample ? value : '—'}<span>{unit}</span></div></div>
      </article>
      <Trends title="Sensor History" metric={metric} sample={sample} />
    </>
  )
}
