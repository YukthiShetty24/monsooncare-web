import { Suspense } from 'react'
import { InspectionList } from '../../components/list'

export default function Page() {
  return <Suspense fallback={<p>Loading inspections…</p>}><InspectionList /></Suspense>
}
