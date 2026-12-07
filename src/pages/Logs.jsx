import { Badge } from '../components/ui'
import { dateTime } from '../lib/formatDate'

const eventTones = {
  Alert: 'red',
  Cooling: 'teal',
  Misting: 'lime',
  System: 'blue',
  'User action': 'violet',
}
const eventTypes = ['All events', ...Object.keys(eventTones)]

export default function Logs({ events, filter, setFilter, query, setQuery }) {
  const search = query.trim().toLowerCase()
  const visibleEvents = events.filter((event) =>
    (filter === 'All events' || event.type === filter) &&
    (event.title + ' ' + event.description).toLowerCase().includes(search),
  )

  return (
    <>
      <div className="page-heading">
        <div><h1>System & Sensor Logs</h1><p>Review sensor alerts, automation cycles, and user actions.</p></div>
      </div>
      <section className="card log-card">
        <div className="log-controls">
          <label>
            Event type
            <select value={filter} onChange={(event) => setFilter(event.target.value)}>
              {eventTypes.map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>
          <label>
            Search events
            <input type="search" placeholder="Search logs" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th scope="col">Time</th><th scope="col">Type</th><th scope="col">Event</th><th scope="col">Details</th></tr></thead>
            <tbody>
              {visibleEvents.map((event) => (
                <tr key={event.id}>
                  <td data-label="Time">{dateTime(event.date)}</td>
                  <td data-label="Type"><Badge tone={eventTones[event.type] ?? 'neutral'} dot>{event.type}</Badge></td>
                  <td data-label="Event">{event.title}{event.sample && <small className="sample-event">Sample event</small>}</td>
                  <td data-label="Details">{event.description}</td>
                </tr>
              ))}
              {!visibleEvents.length && <tr><td colSpan="4">No matching events.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
