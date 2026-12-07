import Dialog from '../../components/Dialog'
import { useState } from 'react'
import Icon from '../../components/Icon'
import { Badge } from '../../components/ui'
import { dateTime } from '../../lib/formatDate'

export default function PhotoDialog({ photos, initialIndex, onClose }) {
  const [index, setIndex] = useState(initialIndex)
  const photo = photos[index]

  function step(offset) {
    setIndex((current) => Math.max(0, Math.min(photos.length - 1, current + offset)))
  }

  function handleKeyDown(event) {
    if (photos.length < 2 || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      step(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }

  return (
    <Dialog title={photo.sample ? 'Sample spinach photo' : 'Camera Capture'} onClose={onClose} onKeyDown={handleKeyDown}>
      <img className="modal-photo" src={photo.image} alt={photo.stage ? 'Spinach camera capture · ' + photo.stage : 'Spinach camera capture'} />
      {photos.length > 1 && (
        <div className="photo-navigation" role="group" aria-label="Photo navigation">
          <button type="button" className="icon-button" aria-label="Previous photo" aria-disabled={index === 0} onClick={() => step(-1)}><Icon name="back" /></button>
          <span aria-live="polite">Photo {index + 1} of {photos.length}</span>
          <button type="button" className="icon-button" aria-label="Next photo" aria-disabled={index === photos.length - 1} onClick={() => step(1)}><Icon name="arrow" /></button>
        </div>
      )}
      {!photo.sample && <p>{dateTime(photo.date)}</p>}
      <div className="inline">
        {photo.health && <Badge>{photo.health}</Badge>}
        {photo.stage && <Badge tone="neutral">{photo.stage}</Badge>}
      </div>
    </Dialog>
  )
}
