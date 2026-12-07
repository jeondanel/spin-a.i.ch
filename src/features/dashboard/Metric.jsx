import Icon from '../../components/Icon'

export default function Metric({ data, onTrend }) {
  const [icon, label, value, unit, hint, tab, tone] = data
  return <article className="card metric">
    <div className="metric-top"><span className={'icon-tile ' + tone}><Icon name={icon} size={19} /></span>{tab && onTrend && <button className="trend-button" aria-label={'View trend for ' + label} onClick={() => onTrend(tab)}><Icon name="trend" size={17} /></button>}</div>
    <h3>{label}</h3><div className="reading">{value}<span>{unit}</span></div><p>{hint}</p>
  </article>
}
