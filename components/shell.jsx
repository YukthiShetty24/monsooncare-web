'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ClipboardList, CloudRain, LayoutDashboard, MapPin, Plus, Sprout } from 'lucide-react'
import { useInspections } from './store'

const navigation = [
  { href: '/', label: 'Overview', Icon: LayoutDashboard },
  { href: '/inspections', label: 'Inspections', Icon: ClipboardList },
  { href: '/inspections/new', label: 'New report', Icon: Plus },
]

export function Shell({ children }) {
  const path = usePathname()
  const { storageError } = useInspections()
  return <div className="app-shell">
    <aside className="sidebar">
      <Link href="/" className="brand"><span className="brand-icon"><Sprout size={23} /></span><span>MonsoonCare<small>Campus tree care</small></span></Link>
      <nav aria-label="Main navigation">
        {navigation.map(({ href, label, Icon }) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}><Icon size={18} /><span>{label}</span></Link>)}
      </nav>
      <div className="sidebar-footer"><CloudRain size={19} /><div>Post-rain inspections<small>Campus pilot workspace</small></div></div>
    </aside>
    <div className="workspace">
      <header className="topbar"><span className="flex items-center gap-2"><MapPin size={16} /> Mangaluru campus</span><span className="demo-pill">Pilot workspace</span></header>
      <main className="content">
        {storageError && <p className="feedback error" role="alert">{storageError}</p>}
        {children}
        <footer className="page-footer">MonsoonCare <span>Reports are saved in this browser.</span></footer>
      </main>
    </div>
  </div>
}
