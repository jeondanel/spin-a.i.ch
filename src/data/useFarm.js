import { useEffect, useState } from 'react'
import { initialFarm } from './demoFarm'
import { batchName } from '../features/batches/batch'
import useStored from '../hooks/useStored'

export default function useFarm() {
  const [farm, setFarm] = useStored('spin-farm-v1', initialFarm)
  const [message, setMessage] = useState('')
  const { batch, pending } = farm

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(''), 4500)
    return () => clearTimeout(timer)
  }, [message])

  useEffect(() => {
    if (!pending || !batch?.sample) return
    const timer = setTimeout(() => {
      const date = new Date().toISOString()
      const capture = { ...batch.photos[0], id: crypto.randomUUID(), date }
      const event = {
        id: crypto.randomUUID(), date, type: 'System',
        title: 'Demo photo received', description: batchName(batch),
      }
      setFarm((previous) => {
        if (previous.batch?.id !== batch.id || !previous.pending) return previous
        return {
          ...previous,
          batch: { ...previous.batch, photos: [capture, ...previous.batch.photos] },
          pending: false,
          events: [event, ...previous.events],
        }
      })
      setMessage(event.title)
    }, 4200)
    return () => clearTimeout(timer)
  }, [batch, pending, setFarm])

  function updateFarm(changes, title, description) {
    const event = { id: crypto.randomUUID(), date: new Date().toISOString(), type: 'User action', title, description }
    setFarm((previous) => ({ ...previous, ...changes(previous), events: [event, ...previous.events] }))
    setMessage(title)
  }

  function startMonitoring() {
    const start = new Date().toISOString()
    updateFarm((previous) => ({
      batch: { id: previous.nextId, start, sample: false, photos: [] },
      nextId: previous.nextId + 1,
      pending: false,
    }), 'Monitoring started', 'A new spinach batch was opened.')
  }

  function finishMonitoring(status, notes) {
    if (!batch) return
    const end = new Date().toISOString()
    const title = status === 'Harvested' ? 'Batch marked as harvested' : 'Monitoring stopped'
    updateFarm((previous) => ({
      batch: null,
      pending: false,
      records: [{ ...previous.batch, end, status, notes: notes.trim() }, ...previous.records],
    }), title, batchName(batch))
  }

  function deleteRecord(record) {
    updateFarm((previous) => ({
      records: previous.records.filter((item) => item.id !== record.id),
    }), 'Batch record deleted', batchName(record))
  }

  function togglePhotoRequest() {
    if (!batch) return
    updateFarm((previous) => ({ pending: !previous.pending }), pending ? 'Photo request canceled' : 'Photo requested', batchName(batch))
  }

  return { ...farm, message, startMonitoring, finishMonitoring, deleteRecord, togglePhotoRequest }
}
