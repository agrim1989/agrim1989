import { getProfile } from '@/lib/data'
import SettingsClient from './settings-client'

export default function SettingsPage() {
  const profile = getProfile()

  return <SettingsClient initialProfile={profile} />
}