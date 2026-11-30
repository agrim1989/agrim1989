'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import {
  Users,
  Link2,
  Mail,
  MessageSquare,
  CheckCircle,
  Clock,
  AlertCircle,
  Plus,
  Search,
  Filter,
} from 'lucide-react'

// Mock networking data
const networkingData = [
  {
    id: 'net_1',
    company: 'Stripe',
    contact: { name: 'Sarah Chen', title: 'Engineering Manager, Payments', degree: '1st', linkedin: '#', email: 'sarah@stripe.com' },
    status: 'referred',
    interactions: [
      { date: '2024-01-15', type: 'connection_sent' },
      { date: '2024-01-16', type: 'accepted' },
      { date: '2024-01-17', type: 'message_sent' },
      { date: '2024-01-18', type: 'replied' },
      { date: '2024-01-20', type: 'referred' },
    ],
    next_action: 'Prepare for team interview',
    referral_outcome: 'submitted',
  },
  {
    id: 'net_2',
    company: 'Plaid',
    contact: { name: 'Mike Torres', title: 'Senior Engineer, Platform', degree: '2nd', linkedin: '#', email: 'mike@plaid.com' },
    status: 'call_scheduled',
    interactions: [
      { date: '2024-01-10', type: 'connection_sent' },
      { date: '2024-01-12', type: 'accepted' },
      { date: '2024-01-15', type: 'message_sent' },
      { date: '2024-01-18', type: 'replied' },
    ],
    next_action: 'Coffee chat Thursday 2pm',
    referral_outcome: 'pending',
  },
  {
    id: 'net_3',
    company: 'Airbnb',
    contact: { name: 'James Park', title: 'Staff Engineer, Search', degree: '1st (former colleague)', linkedin: '#', email: 'james@airbnb.com' },
    status: 'connected',
    interactions: [
      { date: '2024-01-20', type: 'connection_sent' },
      { date: '2024-01-21', type: 'accepted' },
    ],
    next_action: 'Send follow-up message',
    referral_outcome: 'not_asked',
  },
  {
    id: 'net_4',
    company: 'Databricks',
    contact: { name: 'Priya Sharma', title: 'Engineering Manager, ML Platform', degree: 'Alumni (MIT)', linkedin: '#', email: 'priya@databricks.com' },
    status: 'messaged',
    interactions: [
      { date: '2024-01-18', type: 'connection_sent' },
      { date: '2024-01-22', type: 'message_sent' },
    ],
    next_action: 'Waiting for response',
    referral_outcome: 'not_asked',
  },
]

const STATUS_CONFIG = {
  connected: { label: 'Connected', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400', icon: Link2 },
  messaged: { label: 'Messaged', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400', icon: Mail },
  replied: { label: 'Replied', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400', icon: MessageSquare },
  call_scheduled: { label: 'Call Scheduled', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400', icon: Clock },
  referred: { label: 'Referred', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400', icon: CheckCircle },
  closed: { label: 'Closed', color: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400', icon: AlertCircle },
}

export default function NetworkingClient() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Networking & Referrals</h1>
          <p className="text-muted-foreground">
            Track referral paths and outreach for target companies
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Contact
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-lg bg-blue-100 p-3 dark:bg-blue-900/30">
              <Users className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{networkingData.length}</p>
              <p className="text-sm text-muted-foreground">Active Contacts</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-lg bg-green-100 p-3 dark:bg-green-900/30">
              <CheckCircle className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {networkingData.filter(d => d.referral_outcome === 'submitted').length}
              </p>
              <p className="text-sm text-muted-foreground">Referrals Secured</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-lg bg-purple-100 p-3 dark:bg-purple-900/30">
              <Clock className="h-6 w-6 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {networkingData.filter(d => d.status === 'call_scheduled').length}
              </p>
              <p className="text-sm text-muted-foreground">Calls Scheduled</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-lg bg-yellow-100 p-3 dark:bg-yellow-900/30">
              <AlertCircle className="h-6 w-6 text-yellow-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {networkingData.filter(d => d.referral_outcome === 'not_asked').length}
              </p>
              <p className="text-sm text-muted-foreground">Pending Ask</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Contacts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Referral Pipeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left text-sm text-muted-foreground">
                  <th className="pb-3 pr-4">Company</th>
                  <th className="pb-3 pr-4">Contact</th>
                  <th className="pb-3 pr-4">Connection</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 pr-4">Last Interaction</th>
                  <th className="pb-3 pr-4">Next Action</th>
                  <th className="pb-3">Referral</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {networkingData.map(contact => {
                  const statusConfig = STATUS_CONFIG[contact.status as keyof typeof STATUS_CONFIG]
                  const lastInteraction = contact.interactions[contact.interactions.length - 1]
                  const StatusIcon = statusConfig.icon

                  return (
                    <tr key={contact.id} className="hover:bg-muted/50">
                      <td className="py-4 pr-4 font-medium">{contact.company}</td>
                      <td className="py-4 pr-4">
                        <div>
                          <p className="font-medium">{contact.contact.name}</p>
                          <p className="text-sm text-muted-foreground">{contact.contact.title}</p>
                        </div>
                      </td>
                      <td className="py-4 pr-4">
                        <Badge variant="outline" className="text-xs">{contact.contact.degree}</Badge>
                      </td>
                      <td className="py-4 pr-4">
                        <Badge className={cn('gap-1', statusConfig.color)}>
                          <StatusIcon className="h-3 w-3" />
                          {statusConfig.label}
                        </Badge>
                      </td>
                      <td className="py-4 pr-4 text-sm text-muted-foreground">
                        {lastInteraction ? lastInteraction.date : '—'}
                      </td>
                      <td className="py-4 pr-4 text-sm">{contact.next_action}</td>
                      <td className="py-4">
                        <Badge variant={contact.referral_outcome === 'submitted' ? 'tier1' : contact.referral_outcome === 'pending' ? 'tier2' : 'outline'}>
                          {contact.referral_outcome}
                        </Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Outreach Templates */}
      <Card>
        <CardHeader>
          <CardTitle>Outreach Templates</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { title: 'Connection Request', icon: Link2, desc: '300 chars max. Reference specific work.' },
              { title: 'Follow-up Message', icon: Mail, desc: 'After connection accepted. Value-first approach.' },
              { title: 'Referral Ask', icon: CheckCircle, desc: 'After rapport built. Clear, low-pressure.' },
            ].map((t, i) => (
              <Card key={i} className="border-dashed hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-primary/10 p-2">
                      <t.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium">{t.title}</h4>
                      <p className="text-sm text-muted-foreground">{t.desc}</p>
                    </div>
                  </div>
                  <Button variant="outline" className="mt-4 w-full">Use Template</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}