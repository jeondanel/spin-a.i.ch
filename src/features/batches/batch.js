export const batchName = (batch) => batch.id > 0 ? 'Batch ' + batch.id : batch.id === 0 ? 'Pilot Batch' : 'Trial Batch'
export const hours = (batch) => Math.max(0, (new Date(batch.end || (batch.sample ? '2026-12-07T10:00:00' : Date.now())) - new Date(batch.start)) / 3600000)
export const batchDay = (batch) => Math.floor(hours(batch) / 24) + 1
