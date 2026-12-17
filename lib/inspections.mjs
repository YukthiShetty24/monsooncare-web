export const categories = ['Leaning sapling', 'Damaged support', 'Waterlogging', 'Soil erosion', 'Other']
export const priorities = ['Low', 'Medium', 'High']
export const statuses = ['Open', 'In progress', 'Resolved']
export const blank = {
  location: '', title: '', category: 'Other', priority: 'Medium',
  status: 'Open', note: '', action: '', assignee: '',
}

export const sampleNote = 'Two saplings near the east gate are leaning after heavy rain. One support tie has snapped.'

export const sampleDraft = {
  title: 'Leaning saplings and broken tie',
  category: 'Leaning sapling',
  priority: 'Medium',
  action: 'Check both saplings and replace the damaged support tie if needed.',
}

export const examples = [
  ['Leaning saplings near gate', 'East Gate', 'Leaning sapling', 'High', 'Open', sampleNote, 'Inspect and reset supports.', ''],
  ['Water pooling along walkway', 'Library Walk', 'Waterlogging', 'Medium', 'In progress', 'Water has pooled at the base of three saplings by the ramp.', 'Check drainage near the ramp.', 'Grounds team'],
  ['Loose support ties', 'Courtyard', 'Damaged support', 'Low', 'Open', 'Support ties are loose on the row of saplings beside the courtyard.', 'Check the ties and adjust as needed.', ''],
  ['Soil washed away near beds', 'South Garden', 'Soil erosion', 'Medium', 'Resolved', 'Rain exposed the soil around one sapling beside the garden beds.', 'Inspect the bed and restore displaced soil.', 'Grounds team'],
].map(([title, location, category, priority, status, note, action, assignee], index) => ({
  id: String(index + 1), title, location, category, priority, status, note, action, assignee,
  createdAt: Date.UTC(2026, 11, 9 - index, 10),
}))

export function validate(record) {
  const limits = { title: 100, location: 100, note: 1500, action: 500, assignee: 100 }
  for (const [field, limit] of Object.entries(limits)) {
    if (record[field].trim().length > limit) return `Keep ${field} within ${limit} characters.`
  }
  if (!record.title.trim() || !record.location.trim() || !record.note.trim()) {
    return 'Enter a location, title, and field note.'
  }
  return ''
}
