import { Suspense } from 'react'
import { ReportForm } from '../../../components/form'

export default function Page() {
  return <Suspense fallback={<p>Loading report…</p>}><ReportForm /></Suspense>
}
