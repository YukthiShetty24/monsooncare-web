'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useRef, useState } from 'react'
import { ClipboardPenLine, Sparkles, Trash2 } from 'lucide-react'
import { blank, categories, priorities, sampleDraft, sampleNote, statuses, validate } from '../lib/inspections.mjs'
import { useInspections } from './store'

function Field({ label, name, value, change, options, maxLength, multiline, required, placeholder }) {
  const props = { name, value, onChange: change, required, placeholder, maxLength }
  return <label className="field"><span>{label}</span>
    {options ? <select {...props}>{options.map(option => <option key={option}>{option}</option>)}</select> :
      multiline ? <textarea {...props} rows={4} /> : <input {...props} />}
  </label>
}

function Editor({ original }) {
  const router = useRouter()
  const { save, remove } = useInspections()
  const [record, setRecord] = useState(() => original ?? { ...blank })
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')
  const [draftMessage, setDraftMessage] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const editVersion = useRef(0)

  function change({ target }) {
    editVersion.current += 1
    setRecord(current => ({ ...current, [target.name]: target.value }))
    setFormError('')
  }

  function useExample() {
    editVersion.current += 1
    setRecord(current => ({ ...current, ...sampleDraft, location: 'East Gate', note: sampleNote }))
    setDraftMessage({ text: 'Sample draft loaded. Review the fields before saving.' })
  }

  async function generateDraft() {
    if (!record.location.trim() || record.note.trim().length < 15) {
      setDraftMessage({ error: true, text: 'Enter a location and at least 15 characters of field notes.' })
      return
    }
    const version = editVersion.current
    setDraftMessage(null)
    setBusy(true)
    try {
      const response = await fetch('/api/draft', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location: record.location, note: record.note }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Draft generation failed.')
      if (editVersion.current !== version) {
        setDraftMessage({ text: 'The report changed while Gemini was drafting. Generate a fresh draft to use your latest edits.' })
        return
      }
      setRecord(current => ({ ...current, ...result }))
      setDraftMessage({ text: 'Gemini draft ready. Review the suggested fields before saving.' })
    } catch (error) {
      setDraftMessage({ error: true, text: error.message })
    } finally {
      setBusy(false)
    }
  }

  function submit(event) {
    event.preventDefault()
    const error = validate(record)
    setFormError(error)
    if (!error && save(Object.fromEntries(Object.entries(record).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value])))) {
      router.push('/inspections?notice=saved')
    }
  }

  const fields = name => ({ name, value: record[name], change })
  return <>
    <div className="page-heading"><div><h1>{original ? 'Edit inspection' : 'New inspection'}</h1><p>Capture a field observation and plan the follow-up.</p></div><Link className="button secondary" href="/inspections">Back to inspections</Link></div>
    <form className="editor" onSubmit={submit}>
      <div className="panel form-panel">
        <div className="form-heading"><span className="stat-icon green"><ClipboardPenLine size={19} /></span><div><h2>Field observation</h2><p>Describe what you saw and where.</p></div></div>
        <Field label="Location" {...fields('location')} required maxLength={100} placeholder="e.g. East Gate" />
        <Field label="Field note" {...fields('note')} required multiline maxLength={1500} placeholder="e.g. Two saplings near the east gate are leaning after heavy rain." />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Report title" {...fields('title')} required maxLength={100} placeholder="Short summary" />
          <Field label="Issue type" {...fields('category')} options={categories} />
          <Field label="Priority" {...fields('priority')} options={priorities} />
          <Field label="Status" {...fields('status')} options={statuses} />
        </div>
        <Field label="Assigned to" {...fields('assignee')} maxLength={100} placeholder="Optional" />
        <Field label="Suggested follow-up" {...fields('action')} multiline maxLength={500} placeholder="Optional" />
        {formError && <p className="feedback error" role="alert">{formError}</p>}
        <div className="form-actions">
          <button type="submit" className="button primary" disabled={busy}>Save inspection</button>
          {original && <button className="button danger" type="button" onClick={() => setConfirmDelete(true)}><Trash2 size={16} /> Delete</button>}
        </div>
        {confirmDelete && <div className="feedback error" role="group" aria-label="Confirm deletion">
          <p>Delete this inspection?</p>
          <div className="flex flex-wrap gap-2 mt-2"><button type="button" className="button danger" onClick={() => { if (remove(original.id)) router.push('/inspections?notice=deleted') }}>Delete inspection</button><button type="button" className="button secondary" onClick={() => setConfirmDelete(false)}>Cancel</button></div>
        </div>}
      </div>
      <aside className="panel ai-panel">
        <span className="stat-icon green"><Sparkles size={20} /></span>
        <h2>Draft with Gemini</h2>
        <p>Turn your location and field note into an editable title, issue type, priority, and follow-up.</p>
        <button type="button" className="button primary" onClick={generateDraft} disabled={busy}><Sparkles size={16} />{busy ? 'Generating…' : 'Generate draft'}</button>
        {!original && <button type="button" className="button secondary" onClick={useExample} disabled={busy}>Load sample draft</button>}
        {draftMessage && <p role={draftMessage.error ? 'alert' : 'status'} className={`feedback ${draftMessage.error ? 'error' : 'success'}`}>{draftMessage.text}</p>}
        <small>Generating a draft sends the field note and location to Gemini. Review suggestions before saving.</small>
      </aside>
    </form>
  </>
}

export function ReportForm() {
  const id = useSearchParams().get('edit')
  const { records, ready } = useInspections()
  if (!ready) return <p role="status">Loading report…</p>
  const original = records.find(item => item.id === id)
  if (id && !original) return <div className="panel empty"><p>Inspection not found.</p><Link href="/inspections" className="button secondary">Back to inspections</Link></div>
  return <Editor key={id ?? 'new'} original={original} />
}
