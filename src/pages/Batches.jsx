import Icon from '../components/Icon'
import { Badge, Button, Empty } from '../components/ui'
import { dateLabel } from '../lib/formatDate'
import { batchDay, batchName } from '../features/batches/batch'
import Record from './Record'
import { recordHref } from '../app/routes'

export default function Batches({ records, record, navigate, onOpen, onDelete }) {
  if (record) return <Record key={record.id} batch={record} onBack={() => navigate('/batches')} onOpen={onOpen} />

  return (
    <>
      <div className="page-heading">
        <div><h1>Batches</h1><p>Review harvests, past monitoring sessions, and crop performance.</p></div>
      </div>
      {records.map((item) => (
        <article className="card batch-list" key={item.id}>
          <div>
            <div className="inline">
              <h2>{batchName(item)}</h2>
              <Badge tone={item.status === 'Stopped' ? 'red' : 'green'}>{item.status}</Badge>
            </div>
            <p>{dateLabel(item.start)} – {dateLabel(item.end)} · Lasted to Day {batchDay(item)}</p>
            <p>{item.notes || 'No notes recorded.'}</p>
          </div>
          <div className="inline">
            <Button onClick={() => navigate(recordHref(item))}>View record <Icon name="arrow" size={16} /></Button>
            <Button icon="trash" variant="danger" onClick={() => onDelete(item)}>Delete</Button>
          </div>
        </article>
      ))}
      {!records.length && <Empty icon="folder">No completed batch records yet.</Empty>}
    </>
  )
}
