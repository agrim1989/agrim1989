'use client'

import { useState } from 'react'
import { Profile } from '@/types'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import {
  User,
  Briefcase,
  MapPin,
  DollarSign,
  Globe,
  Shield,
  Bell,
  Database,
  Download,
  Upload,
  RefreshCw,
} from 'lucide-react'

interface SettingsClientProps {
  initialProfile: Profile | null
}

export default function SettingsClient({ initialProfile }: SettingsClientProps) {
  const [profile, setProfile] = useState<Profile | null>(initialProfile)
  const [activeTab, setActiveTab] = useState('profile')
  const [saved, setSaved] = useState(false)

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'preferences', label: 'Preferences', icon: Briefcase },
    { id: 'search', label: 'Search Settings', icon: Globe },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'data', label: 'Data & Sync', icon: Database },
  ]

  function handleSave() {
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  function handleImport() {}

  function handleExport() {}

  if (!profile) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        </div>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No profile found. Run the orchestrator to create one.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">Manage your profile, preferences, and data</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleImport}>
            <Upload className="mr-2 h-4 w-4" />
            Import
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button onClick={handleSave} disabled={saved}>
            {saved ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Saved!
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 bg-muted rounded-lg p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors',
              activeTab === tab.id
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'profile' && <ProfileTab profile={profile} onChange={setProfile} />}
      {activeTab === 'preferences' && <PreferencesTab profile={profile} onChange={setProfile} />}
      {activeTab === 'search' && <SearchTab profile={profile} onChange={setProfile} />}
      {activeTab === 'notifications' && <NotificationsTab />}
      {activeTab === 'data' && <DataTab />}
    </div>
  )
}

function ProfileTab({ profile, onChange }: { profile: Profile; onChange: (p: Profile) => void }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal Information</CardTitle>
        <CardDescription>Your basic profile information used for applications</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Full Name</Label>
            <Input
              value={profile.basics.name}
              onChange={(e) => onChange({ ...profile, basics: { ...profile.basics, name: e.target.value } })}
            />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              type="email"
              value={profile.basics.email}
              onChange={(e) => onChange({ ...profile, basics: { ...profile.basics, email: e.target.value } })}
            />
          </div>
          <div className="space-y-2">
            <Label>Phone</Label>
            <Input
              value={profile.basics.phone}
              onChange={(e) => onChange({ ...profile, basics: { ...profile.basics, phone: e.target.value } })}
            />
          </div>
          <div className="space-y-2">
            <Label>Location</Label>
            <Input
              value={profile.basics.location}
              onChange={(e) => onChange({ ...profile, basics: { ...profile.basics, location: e.target.value } })}
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label>LinkedIn</Label>
            <Input
              value={profile.basics.linkedin}
              onChange={(e) => onChange({ ...profile, basics: { ...profile.basics, linkedin: e.target.value } })}
            />
          </div>
          <div className="space-y-2">
            <Label>GitHub</Label>
            <Input
              value={profile.basics.github}
              onChange={(e) => onChange({ ...profile, basics: { ...profile.basics, github: e.target.value } })}
            />
          </div>
          <div className="space-y-2">
            <Label>Portfolio</Label>
            <Input
              value={profile.basics.portfolio}
              onChange={(e) => onChange({ ...profile, basics: { ...profile.basics, portfolio: e.target.value } })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Current Title</Label>
          <Input
            value={profile.title}
            onChange={(e) => onChange({ ...profile, title: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label>Years of Experience</Label>
          <Input
            type="number"
            value={profile.years_experience}
            onChange={(e) => onChange({ ...profile, years_experience: parseInt(e.target.value) })}
          />
        </div>

        <div className="space-y-2">
          <Label>Resume Highlights (one per line)</Label>
          <Textarea
            value={profile.resume_highlights.join('\n')}
            onChange={(e) => onChange({ ...profile, resume_highlights: e.target.value.split('\n').filter(Boolean) })}
            rows={5}
          />
        </div>
      </CardContent>
    </Card>
  )
}

function PreferencesTab({ profile, onChange }: { profile: Profile; onChange: (p: Profile) => void }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Job Preferences</CardTitle>
          <CardDescription>What you're looking for in your next role</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Target Roles</Label>
              <Select
                value={profile.preferences.role_types.join(',')}
                onValueChange={(v) => onChange({ ...profile, preferences: { ...profile.preferences, role_types: v.split(',').filter(Boolean) } })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select roles" />
                </SelectTrigger>
                <SelectContent>
                  {['intern', 'entry', 'junior', 'mid', 'senior', 'staff', 'principal', 'tech-lead', 'engineering-manager', 'director', 'vp'].map((r) => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Minimum Base Salary</Label>
              <Input
                type="number"
                value={profile.preferences.min_salary}
                onChange={(e) => onChange({ ...profile, preferences: { ...profile.preferences, min_salary: parseInt(e.target.value) } })}
              />
            </div>

            <div className="space-y-2">
              <Label>Preferred Locations</Label>
              <Input
                value={profile.preferences.locations.join(', ')}
                onChange={(e) => onChange({ ...profile, preferences: { ...profile.preferences, locations: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) } })}
              />
            </div>

            <div className="space-y-2">
              <Label>Company Stage</Label>
              <Select
                value={profile.preferences.company_stage.join(',')}
                onValueChange={(v) => onChange({ ...profile, preferences: { ...profile.preferences, company_stage: v.split(',').filter(Boolean) } })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select stages" />
                </SelectTrigger>
                <SelectContent>
                  {['pre-seed', 'seed', 'series-a', 'series-b', 'series-c', 'series-d', 'public', 'non-profit'].map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Industries</Label>
              <Input
                value={profile.preferences.industries.join(', ')}
                onChange={(e) => onChange({ ...profile, preferences: { ...profile.preferences, industries: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) } })}
              />
            </div>

            <div className="space-y-2">
              <Label>Companies to Avoid</Label>
              <Input
                value={profile.preferences.avoid.join(', ')}
                onChange={(e) => onChange({ ...profile, preferences: { ...profile.preferences, avoid: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) } })}
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch
                checked={profile.preferences.remote_ok}
                onCheckedChange={(checked) => onChange({ ...profile, preferences: { ...profile.preferences, remote_ok: checked } })}
              />
              <Label>Remote OK</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={profile.preferences.hybrid_ok}
                onCheckedChange={(checked) => onChange({ ...profile, preferences: { ...profile.preferences, hybrid_ok: checked } })}
              />
              <Label>Hybrid OK</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={profile.preferences.visa_sponsorship_needed}
                onCheckedChange={(checked) => onChange({ ...profile, preferences: { ...profile.preferences, visa_sponsorship_needed: checked } })}
              />
              <Label>Visa Sponsorship Needed</Label>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Skills</CardTitle>
          <CardDescription>Your technical and leadership skills</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(profile.skills).map(([category, skills]) => (
            <div key={category} className="space-y-2">
              <Label className="capitalize">{category.replace('_', ' ')}</Label>
              <Input
                value={skills.join(', ')}
                onChange={(e) => onChange({
                  ...profile,
                  skills: { ...profile.skills, [category]: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) }
                })}
              />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function SearchTab({ profile, onChange }: { profile: Profile; onChange: (p: Profile) => void }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Search Parameters</CardTitle>
        <CardDescription>Configure how the job search agents find opportunities</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label>Search Keywords (comma-separated)</Label>
          <Textarea
            value={profile.preferences.role_types.join(', ')}
            onChange={(e) => onChange({ ...profile, preferences: { ...profile.preferences, role_types: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) } })}
            rows={3}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label>Sources to Search</Label>
            <Select
              value="linkedin,indeed,glassdoor,wellfound,dice,company_portals,levels_fyi"
              onValueChange={() => {}}
            >
              <SelectTrigger>
                <SelectValue placeholder="All sources selected" />
              </SelectTrigger>
              <SelectContent>
                {['LinkedIn', 'Indeed', 'Glassdoor', 'Wellfound', 'Dice', 'Company Portals', 'Levels.fyi'].map((s) => (
                  <SelectItem key={s} value={s.toLowerCase().replace('.', '_').replace(' ', '_')}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Results per Source</Label>
            <Input type="number" value={50} />
          </div>

          <div className="space-y-2">
            <Label>Days Back</Label>
            <Input type="number" value={14} />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Switch checked={true} onCheckedChange={() => {}} />
            <Label>Auto-expand Keywords</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={true} onCheckedChange={() => {}} />
            <Label>Deduplicate Results</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={false} onCheckedChange={() => {}} />
            <Label>Include Sponsorship Filter</Label>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function NotificationsTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Notification Settings</CardTitle>
        <CardDescription>Configure how and when you receive alerts</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <h4 className="font-medium">Channels</h4>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch checked={true} onCheckedChange={() => {}} />
              <Label>Terminal/CLI</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={true} onCheckedChange={() => {}} />
              <Label>File (Markdown)</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={false} onCheckedChange={() => {}} />
              <Label>Email</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={false} onCheckedChange={() => {}} />
              <Label>Slack/Discord</Label>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-medium">Schedule</h4>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Daily Search Time</Label>
              <Input type="time" value="08:00" />
            </div>
            <div className="space-y-2">
              <Label>Weekly Optimization</Label>
              <Input type="time" value="09:00" />
            </div>
            <div className="space-y-2">
              <Label>Quiet Hours Start</Label>
              <Input type="time" value="22:00" />
            </div>
            <div className="space-y-2">
              <Label>Quiet Hours End</Label>
              <Input type="time" value="07:00" />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-medium">Alert Thresholds</h4>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label>Tier 1 Alert Count</Label>
              <Input type="number" value={1} />
            </div>
            <div className="space-y-2">
              <Label>Response Rate Warning</Label>
              <Input type="number" value={0.10} step="0.01" />
            </div>
            <div className="space-y-2">
              <Label>Deadline Alert (days)</Label>
              <Input type="number" value={7} />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function DataTab() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Data Management</CardTitle>
          <CardDescription>Backup, restore, and sync your job search data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg border">
            <div>
              <p className="font-medium">Export All Data</p>
              <p className="text-sm text-muted-foreground">Download complete backup as JSON</p>
            </div>
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg border">
            <div>
              <p className="font-medium">Import Data</p>
              <p className="text-sm text-muted-foreground">Restore from a previous backup</p>
            </div>
            <Button variant="outline">
              <Upload className="mr-2 h-4 w-4" />
              Import
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg border">
            <div>
              <p className="font-medium">Sync with Agents</p>
              <p className="text-sm text-muted-foreground">Pull latest data from .job-search directory</p>
            </div>
            <Button variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Sync Now
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg border bg-destructive/10 border-destructive/20">
            <div>
              <p className="font-medium text-destructive">Reset All Data</p>
              <p className="text-sm text-muted-foreground">Delete all job search data (irreversible)</p>
            </div>
            <Button variant="destructive">Reset</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Storage Info</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 md:grid-cols-2">
            <div>
              <dt className="text-sm text-muted-foreground">Profile</dt>
              <dd className="font-medium">Configured</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Matched Jobs</dt>
              <dd className="font-medium">47 jobs</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Applications</dt>
              <dd className="font-medium">38 tracked</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Interview Prep</dt>
              <dd className="font-medium">5 companies</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Last Sync</dt>
              <dd className="font-medium">2 hours ago</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Data Directory</dt>
              <dd className="font-medium font-mono text-sm">.job-search/</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  )
}