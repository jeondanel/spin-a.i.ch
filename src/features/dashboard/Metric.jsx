import Icon from '../../components/Icon'
import { sensorHref } from './sensorRoute'

export default function Metric({ data, linkToHistory = false }) {
  const [icon, label, value, unit, hint, sensor, tone] = data
  const clickable = linkToHistory && sensor
  const content = (
    <>
      <div className="metric-top">
        <span className={'icon-tile ' + tone}><Icon name={icon} size={19} /></span>
        {clickable && <span className="trend-icon"><Icon name="trend" size={17} /></span>}
      </div>
      <h3>{label}</h3>
      <div className="reading">{value}<span>{unit}</span></div>
      <p>{hint}</p>
    </>
  )
  return clickable
    ? <a className="card metric metric-link" href={sensorHref(sensor)} aria-label={'View ' + label.toLowerCase() + ' history'}>{content}</a>
    : <article className="card metric">{content}</article>
}
