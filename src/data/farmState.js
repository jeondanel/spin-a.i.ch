export const initialFarm = { batch: null, records: [], events: [], nextId: 1 }
const demoEvents = new Set(['one', 'two', 'three', 'four', 'five'])

export function loadFarm(farm) {
  const { batch, records, events, nextId } = farm
  // Preserve user-created records and drop the seeded demo entries from older installs.
  return {
    batch: batch?.sample ? null : batch,
    records: records.filter((record) => !record.sample),
    events: events.filter((event) => !demoEvents.has(event.id) && event.title !== 'Demo photo received'),
    nextId: batch?.sample && nextId === 2 && records.every((record) => record.sample) ? 1 : nextId,
  }
}
