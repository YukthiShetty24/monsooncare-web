import './globals.css'
import { InspectionProvider } from '../components/store'
import { Shell } from '../components/shell'

export const metadata = {
  title: 'MonsoonCare | Campus tree care',
  description: 'Log post-rain sapling observations and coordinate campus follow-ups.',
}

export default function RootLayout({ children }) {
  return <html lang="en"><body><InspectionProvider><Shell>{children}</Shell></InspectionProvider></body></html>
}
