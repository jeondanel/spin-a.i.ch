import Icon from './Icon'

export function Button({ icon, children, variant = '', ...props }) {
  return <button className={'button ' + variant} {...props}>{icon && <Icon name={icon} size={16} />}{children}</button>
}

export function Badge({ children, tone = 'green', dot = false }) {
  return <span className={'badge ' + tone}>{dot && <i />}{children}</span>
}

export function Pills({ items, value, onChange }) {
  return <div className="pills">{items.map((item) => <button key={item} aria-pressed={item === value} className={item === value ? 'selected' : ''} onClick={() => onChange(item)}>{item}</button>)}</div>
}

export function Empty({ icon = 'photo', children }) {
  return <div className="card empty"><span className="icon-tile green"><Icon name={icon} /></span><p>{children}</p></div>
}
