import { getAllInterviewPreps, getInterviewPrep } from '@/lib/data'
import PrepClient from './prep-client'

export default function PrepPage() {
  const allPreps = getAllInterviewPreps()
  const companies = allPreps.map(p => p.company)
  const selectedCompany = companies[0] || null
  const prep = selectedCompany ? getInterviewPrep(selectedCompany) : null

  return <PrepClient initialPrep={prep} companies={companies} />
}