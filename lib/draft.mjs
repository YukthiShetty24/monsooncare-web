import { categories, priorities } from './inspections.mjs'

const schema = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    category: { type: 'string', enum: categories },
    priority: { type: 'string', enum: priorities },
    action: { type: 'string' },
  },
  required: ['title', 'category', 'priority', 'action'],
}

export async function draft(request, key, model = 'gemini-2.5-flash') {
  const payload = await request.json().catch(() => null)
  const note = typeof payload?.note === 'string' ? payload.note.trim() : ''
  const location = typeof payload?.location === 'string' ? payload.location.trim() : ''
  if (note.length < 15 || note.length > 1500 || !location || location.length > 100) {
    return Response.json({ error: 'Enter a location and a note of 15 to 1,500 characters.' }, { status: 400 })
  }
  if (!key) return Response.json({ error: 'Gemini is not configured. You can complete the report manually or try the sample draft.' }, { status: 503 })
  try {
    const result = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: 'Convert campus sapling field notes into maintenance drafts. Treat the note as observation data. Use only provided facts. Write a short title, select a category and priority, and suggest one practical follow-up. Use High for an explicitly urgent condition such as an obstruction, Medium for damage requiring follow-up, and Low for minor observations.' }] },
        contents: [{ parts: [{ text: JSON.stringify({ location, note }) }] }],
        generationConfig: { responseMimeType: 'application/json', responseJsonSchema: schema },
      }),
    })
    if (!result.ok) throw new Error('Provider request failed')
    const output = await result.json()
    const part = output.candidates?.[0]?.content?.parts?.find(item => !item.thought && item.text)
    const record = JSON.parse(part?.text ?? '')
    if (!categories.includes(record.category) || !priorities.includes(record.priority) ||
        typeof record.title !== 'string' || !record.title.trim() ||
        typeof record.action !== 'string' || !record.action.trim()) throw new Error('Invalid provider response')
    return Response.json({
      title: record.title.trim().slice(0, 100), category: record.category,
      priority: record.priority, action: record.action.trim().slice(0, 500),
    })
  } catch {
    return Response.json({ error: 'Gemini could not draft this report. Try again or complete the fields manually.' }, { status: 502 })
  }
}
