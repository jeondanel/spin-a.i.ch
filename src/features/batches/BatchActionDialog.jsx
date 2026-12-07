import { useState } from 'react'
import Dialog from '../../components/Dialog'
import { Button } from '../../components/ui'
import { batchName } from './batch'

const titles = {
  start: 'Start monitoring',
  harvest: 'Mark as harvested',
  stop: 'Stop monitoring',
  delete: 'Delete batch record',
}

export default function BatchActionDialog({ action, record, onCancel, onConfirm }) {
  const [notes, setNotes] = useState('')
  const ending = action === 'harvest' || action === 'stop'

  function submit(event) {
    event.preventDefault()
    onConfirm(notes)
  }

  return (
    <Dialog title={titles[action]} onClose={onCancel}>
      <form onSubmit={submit}>
        {action === 'start' && <p>Start a new spinach batch from seedling to harvest. Verify the water temperature before planting.</p>}
        {action === 'delete' && <p>Remove {batchName(record)} and its photos from this browser’s batch history?</p>}
        {ending && (
          <label>
            Batch notes (optional)
            <textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Add observations for the batch record" />
          </label>
        )}
        <div className="modal-actions">
          <Button type="button" onClick={onCancel}>Cancel</Button>
          <Button type="submit" variant={action === 'delete' || action === 'stop' ? 'danger' : 'primary'}>{titles[action]}</Button>
        </div>
      </form>
    </Dialog>
  )
}
