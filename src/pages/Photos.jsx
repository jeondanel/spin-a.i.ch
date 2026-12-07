import { useState } from 'react'
import Icon from '../components/Icon'
import { Badge, Pills } from '../components/ui'
import { dateLabel } from '../lib/formatDate'
import { batchName } from '../features/batches/batch'
import Gallery from '../features/photos/Gallery'
import { sampleCurrentPhotos, samplePhotoFolders } from '../data/photoPreview'

const [currentTab, stoppedTab, harvestedTab] = ['Current Batch', 'Stopped Batches', 'Harvested Batches']
const folderName = (batch) => batch.sample ? batch.name : batchName(batch)

function FolderList({ batches, onOpen }) {
  return (
    <div className="gallery">
      {batches.map((batch) => (
        <button className="card folder-card" key={batch.id} onClick={() => onOpen(batch)}>
          <span className="icon-tile green"><Icon name="folder" /></span>
          <div>
            <strong>{folderName(batch)}</strong>
            <p>{batch.photos.length} {batch.photos.length === 1 ? 'photo' : 'photos'}</p>
            {batch.sample
              ? <Badge tone="neutral">Sample batch</Badge>
              : <Badge tone="neutral">{dateLabel(batch.start)}{batch.end ? ' – ' + dateLabel(batch.end) : ' · In progress'}</Badge>}
          </div>
          <Icon name="chevron" size={16} />
        </button>
      ))}
    </div>
  )
}

export default function Photos({ batch, records, onOpen }) {
  const [photoTab, setPhotoTab] = useState(currentTab)
  const [folderId, setFolderId] = useState(null)
  const status = photoTab === stoppedTab ? 'Stopped' : 'Harvested'
  const archive = records.filter((record) => record.status === status)
  const folders = archive.some((record) => record.photos.length)
    ? archive
    : [...archive, samplePhotoFolders[status]]
  const folder = folders.find((record) => record.id === folderId)
  const currentPhotos = batch?.photos.length ? batch.photos : sampleCurrentPhotos

  function selectTab(tab) {
    setPhotoTab(tab)
    setFolderId(null)
  }

  return (
    <>
      <div className="page-heading"><div><h1>Photos</h1><p>Follow your spinach crop from seedling to harvest.</p></div></div>
      <Pills items={[currentTab, stoppedTab, harvestedTab]} value={photoTab} onChange={selectTab} />
      {photoTab === currentTab && (
        <>
          {currentPhotos === sampleCurrentPhotos && <p className="section-meta">Sample photos · No current batch captures yet.</p>}
          <Gallery photos={currentPhotos} onOpen={onOpen} />
        </>
      )}
      {photoTab !== currentTab && (folder ? (
        <>
          <button className="text-button back" onClick={() => setFolderId(null)}><Icon name="back" size={16} /> Back to folders</button>
          <h2>{folderName(folder)}</h2>
          <Gallery photos={folder.photos} onOpen={onOpen} />
        </>
      ) : (
        <FolderList
          batches={folders}
          onOpen={(record) => setFolderId(record.id)}
        />
      ))}
    </>
  )
}
