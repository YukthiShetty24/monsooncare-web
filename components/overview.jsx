'use client'

import Link from 'next/link'
import { CheckCircle2, ClipboardList, CloudRain, Plus, Timer, TriangleAlert } from 'lucide-react'
import { useInspections } from './store'
import { ReportTable } from './list'

export function Overview() {
  const { records, ready } = useInspections()
  const stats = [
    { label: 'Total reports', value: records.length, Icon: ClipboardList, tone: 'green' },
    { label: 'Open', value: records.filter(row => row.status === 'Open').length, Icon: TriangleAlert, tone: 'amber' },
    { label: 'In progress', value: records.filter(row => row.status === 'In progress').length, Icon: Timer, tone: 'blue' },
    { label: 'Resolved', value: records.filter(row => row.status === 'Resolved').length, Icon: CheckCircle2, tone: 'green' },
  ]
  return <>
    <div className="page-heading"><div><h1>Overview</h1><p>Track sapling inspections and maintenance after heavy rain.</p></div><Link className="button primary" href="/inspections/new"><Plus size={18} /> New report</Link></div>
    <section className="hero">
      <div className="hero-copy"><span className="hero-label"><CloudRain size={15} /> FIELD WORKFLOW</span><h2>Care for what’s growing.</h2><p>Record what you find after rain, turn observations into follow-ups, and see what still needs attention.</p><Link href="/inspections/new" className="button light">Log a field observation</Link></div>
    </section>
    <section className="stats" aria-label="Inspection totals">
      {stats.map(({ label, value, Icon, tone }) => <div className="stat panel" key={label}><span className={`stat-icon ${tone}`}><Icon size={20} /></span><div><small>{label}</small><strong>{ready ? value : '–'}</strong></div></div>)}
    </section>
    <section className="panel">
      <div className="section-heading"><div><h2>Recent inspections</h2><p>Latest observations in your campus workspace.</p></div><Link className="button secondary" href="/inspections">View all</Link></div>
      <ReportTable rows={records.slice(0, 4)} ready={ready} />
    </section>
  </>
}
