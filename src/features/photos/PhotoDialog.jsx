import Dialog from '../../components/Dialog'
import { Badge } from '../../components/ui'
import { dateTime } from '../../lib/formatDate'

export default function PhotoDialog({ photo, onClose }) {
  return (
    <Dialog title="Camera Capture" onClose={onClose}>
      <img className="modal-photo" src={photo.image} alt={photo.stage ? 'Spinach camera capture · ' + photo.stage : 'Spinach camera capture'} />
      <p>{dateTime(photo.date)}</p>
      <div className="inline">
        <Badge>{photo.health}</Badge>
        <Badge tone="neutral">{photo.stage}</Badge>
      </div>
    </Dialog>
  )
}
