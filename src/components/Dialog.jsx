import { useEffect, useId, useRef } from 'react'
import Icon from './Icon'

export default function Dialog({ title, children, onClose, onKeyDown }) {
  const ref = useRef(null)
  const titleId = useId()
  useEffect(() => { ref.current.showModal() }, [])
  return <dialog ref={ref} aria-labelledby={titleId} onCancel={onClose} onKeyDown={onKeyDown} onClick={(event) => { if (event.target === event.currentTarget) onClose() }}><div className="modal"><div className="modal-header"><h2 id={titleId}>{title}</h2><button className="icon-button" aria-label="Close dialog" onClick={onClose}><Icon name="close" /></button></div>{children}</div></dialog>
}
