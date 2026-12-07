export const dateLabel = (date) => new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
export const timeLabel = (date) => new Date(date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
export const dateTime = (date) => dateLabel(date) + ' · ' + timeLabel(date)
