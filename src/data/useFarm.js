import { useEffect, useState } from 'react'
import { initialFarm, loadFarm } from './farmState'
import { batchName } from '../features/batches/batch'
import useStored from '../hooks/useStored'

export default function useFarm() {
  const [farm, setFarm] = useStored('spin-farm-v1', initialFarm, loadFarm)
  const [message, setMessage] = useState('')
  const { batch } = farm

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(''), 4500)
    return () => clearTimeout(timer)
  }, [message])

  function updateFarm(changes, title, description) {
    const event = { id: crypto.randomUUID(), date: new Date().toISOString(), type: 'User action', title, description }
    setFarm((previous) => ({ ...previous, ...changes(previous), events: [event, ...previous.events] }))
    setMessage(title)
  }

  function startMonitoring() {
    const start = new Date().toISOString()
    updateFarm((previous) => ({
      batch: { id: previous.nextId, start, photos: [] },
      nextId: previous.nextId + 1,
    }), 'Monitoring started', 'A new spinach batch was opened.')
  }

  function finishMonitoring(status, notes) {
    if (!batch) return
    const end = new Date().toISOString()
    const title = status === 'Harvested' ? 'Batch marked as harvested' : 'Monitoring stopped'
    updateFarm((previous) => ({
      batch: null,
      records: [{ ...previous.batch, end, status, notes: notes.trim() }, ...previous.records],
    }), title, batchName(batch))
  }

  function deleteRecord(record) {
    updateFarm((previous) => ({
      records: previous.records.filter((item) => item.id !== record.id),
    }), 'Batch record deleted', batchName(record))
  }

  function clearBatches() {
    updateFarm(() => ({ batch: null, records: [], nextId: 1 }), 'Batches cleared', 'Removed all batch records and stopped any active monitoring in this browser.')
  }

  return { ...farm, message, startMonitoring, finishMonitoring, deleteRecord, clearBatches }
}
