import Dialog from '../../components/Dialog'
import { Badge } from '../../components/ui'
import { dateTime } from '../../lib/formatDate'

export default function PhotoDialog({ photo, onClose }) {
  return (
    <Dialog title={photo.sample ? 'Sample spinach photo' : 'Camera Capture'} onClose={onClose}>
      <img className="modal-photo" src={photo.image} alt={photo.stage ? 'Spinach camera capture · ' + photo.stage : 'Spinach camera capture'} />
      {!photo.sample && <p>{dateTime(photo.date)}</p>}
      <div className="inline">
        {photo.health && <Badge>{photo.health}</Badge>}
        {photo.stage && <Badge tone="neutral">{photo.stage}</Badge>}
      </div>
    </Dialog>
  )
}
