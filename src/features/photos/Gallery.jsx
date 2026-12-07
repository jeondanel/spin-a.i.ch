import { Badge, Empty } from '../../components/ui'
import { dateTime } from '../../lib/formatDate'

export function Photo({ photo, onOpen }) {
  return <button className="photo-card card" onClick={() => onOpen(photo)}>
    <img src={photo.image} alt={photo.stage ? 'Spinach camera capture · ' + photo.stage : 'Spinach camera capture'} />
    <span className="photo-info">
      <strong>{photo.sample ? photo.stage : dateTime(photo.date)}</strong>
      <span className="photo-tags">
        {photo.health && <Badge>{photo.health}</Badge>}
        {photo.sample ? <Badge tone="neutral">Sample photo</Badge> : photo.stage && <Badge tone="neutral">{photo.stage}</Badge>}
      </span>
    </span>
  </button>
}

export default function Gallery({ photos, onOpen }) {
  return photos.length ? <div className="gallery">{photos.map((photo) => <Photo key={photo.id} photo={photo} onOpen={() => onOpen(photo, photos)} />)}</div> : <Empty>No photos for this batch yet.</Empty>
}
