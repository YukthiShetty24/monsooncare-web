'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { ClipboardList, MapPin, Pencil, Plus, Search } from 'lucide-react'
import { statuses } from '../lib/inspections.mjs'
import { useInspections } from './store'

export function ReportTable({ rows, ready }) {
  if (!ready) return <p className="empty" role="status">Loading reports…</p>
  if (!rows.length) return <div className="empty"><ClipboardList size={24} /><p>No matching inspections.</p></div>
  return <table className="report-table">
    <thead><tr><th scope="col">Inspection</th><th scope="col">Priority</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Edit</span></th></tr></thead>
    <tbody>{rows.map(({ id, title, location, priority, status }) => <tr key={id}>
      <td><Link className="report-title" href={`/inspections/new?edit=${id}`}>{title}</Link><span className="report-location"><MapPin size={13} /> {location}</span></td>
      <td data-label="Priority"><span className={`chip priority-${priority.toLowerCase()}`}>{priority}</span></td>
      <td data-label="Status"><span className={`chip state-${statuses.indexOf(status)}`}>{status}</span></td>
      <td><Link href={`/inspections/new?edit=${id}`} className="icon-button" aria-label={`Edit ${title}`}><Pencil size={16} /></Link></td>
    </tr>)}</tbody>
  </table>
}

export function InspectionList() {
  const { records, ready } = useInspections()
  const notice = useSearchParams().get('notice')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [location, setLocation] = useState('')
  const locations = [...new Set(records.map(record => record.location))].sort()
  const query = search.trim().toLowerCase()
  const rows = records.filter(record =>
    (!status || record.status === status) && (!location || record.location === location) &&
    [record.title, record.location, record.note, record.category, record.assignee].some(value => value.toLowerCase().includes(query))
  )

  return <>
    <div className="page-heading"><div><h1>Inspections</h1><p>Find observations and update maintenance follow-ups.</p></div><Link className="button primary" href="/inspections/new"><Plus size={18} /> New report</Link></div>
    {notice === 'saved' && <p className="feedback success" role="status">Inspection saved.</p>}
    {notice === 'deleted' && <p className="feedback success" role="status">Inspection deleted.</p>}
    <section className="panel">
      <div className="filters">
        <label className="search-field"><Search size={18} /><span className="sr-only">Search inspections</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search inspections" /></label>
        <label><span className="sr-only">Filter by status</span><select value={status} onChange={event => setStatus(event.target.value)}><option value="">All statuses</option>{statuses.map(item => <option key={item}>{item}</option>)}</select></label>
        <label><span className="sr-only">Filter by location</span><select value={location} onChange={event => setLocation(event.target.value)}><option value="">All locations</option>{locations.map(item => <option key={item}>{item}</option>)}</select></label>
      </div>
      <ReportTable rows={rows} ready={ready} />
    </section>
  </>
}
