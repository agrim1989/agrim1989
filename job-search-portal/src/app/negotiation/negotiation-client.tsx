'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  DollarSign,
  TrendingUp,
  Target,
  FileText,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  Calculator,
  BarChart2,
} from 'lucide-react'

// Mock negotiation data
const offers = [
  {
    id: 'offer_1',
    company: 'Stripe',
    role: 'Staff Engineer',
    level: 'IC5',
    location: 'San Francisco',
    status: 'negotiating',
    offer: {
      base: 220000,
      signing: 50000,
      bonus: 0.15,
      equity: { grant: 400000, vesting: '4yr monthly', price: 35.50 },
    },
    competing: [
      { company: 'Plaid', total_yr1: 480000 },
    ],
    market: {
      base: { p25: 190000, p50: 210000, p75: 235000, p90: 250000 },
      signing: { p25: 25000, p50: 50000, p75: 75000, p90: 100000 },
      equity_yr1: { p25: 75000, p50: 110000, p75: 160000, p90: 220000 },
      total_yr1: { p25: 315000, p50: 385000, p75: 480000, p90: 570000 },
    },
    leverage: ['competing_offer', 'unique_skill', 'market_demand'],
    recommended_ask: { equity: 640000, signing: 75000 },
  },
  {
    id: 'offer_2',
    company: 'Plaid',
    role: 'Senior Staff Engineer',
    level: 'IC6',
    location: 'San Francisco',
    status: 'offer_received',
    offer: {
      base: 240000,
      signing: 75000,
      bonus: 0.20,
      equity: { grant: 600000, vesting: '4yr quarterly', price: 42.00 },
    },
    competing: [],
    market: {
      base: { p25: 220000, p50: 250000, p75: 280000, p90: 310000 },
      signing: { p25: 50000, p50: 75000, p75: 100000, p90: 150000 },
      equity_yr1: { p25: 100000, p50: 150000, p75: 200000, p90: 300000 },
      total_yr1: { p25: 400000, p50: 500000, p75: 630000, p90: 800000 },
    },
    leverage: ['market_demand'],
    recommended_ask: { base: 260000, equity: 700000 },
  },
]

function formatCurrency(val: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val)
}

function getPercentile(value: number, brackets: { p25: number; p50: number; p75: number; p90: number }): string {
  if (value >= brackets.p90) return '90th'
  if (value >= brackets.p75) return '75th'
  if (value >= brackets.p50) return '50th'
  if (value >= brackets.p25) return '25th'
  return '<25th'
}

export default function NegotiationClient() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Offer Negotiation</h1>
          <p className="text-muted-foreground">Analyze offers, benchmark compensation, plan counter-strategy</p>
        </div>
        <Button>
          <Calculator className="mr-2 h-4 w-4" />
          Add Offer
        </Button>
      </div>

      {offers.map(offer => (
        <Card key={offer.id} className="border-l-4 border-primary">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-xl font-bold">{offer.company}</h2>
                  <Badge variant={offer.status === 'negotiating' ? 'tier2' : 'tier1'}>
                    {offer.status.replace('_', ' ')}
                  </Badge>
                </div>
                <p className="text-muted-foreground">
                  {offer.role} · {offer.level} · {offer.location}
                </p>
              </div>
              <Button variant="outline">Generate Counter Script</Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Offer Breakdown */}
            <div className="grid gap-4 md:grid-cols-5">
              {[
                { label: 'Base', value: formatCurrency(offer.offer.base), percentile: getPercentile(offer.offer.base, offer.market.base), color: 'blue' },
                { label: 'Signing', value: formatCurrency(offer.offer.signing), percentile: getPercentile(offer.offer.signing, offer.market.signing), color: 'green' },
                { label: 'Bonus Target', value: `${(offer.offer.bonus * 100).toFixed(0)}%`, percentile: '—', color: 'purple' },
                { label: 'Equity (Yr1)', value: formatCurrency(offer.offer.equity.grant / 4), percentile: getPercentile(offer.offer.equity.grant / 4, offer.market.equity_yr1), color: 'orange' },
                { label: 'Total Yr1', value: formatCurrency(offer.offer.base + offer.offer.signing + offer.offer.base * offer.offer.bonus + offer.offer.equity.grant / 4), percentile: getPercentile(offer.offer.base + offer.offer.signing + offer.offer.base * offer.offer.bonus + offer.offer.equity.grant / 4, offer.market.total_yr1), color: 'primary' },
              ].map(item => (
                <Card key={item.label} className={cn('text-center', item.color === 'primary' && 'border-primary/50 bg-primary/5')}>
                  <CardContent className="py-4">
                    <p className="text-sm text-muted-foreground">{item.label}</p>
                    <p className="text-2xl font-bold">{item.value}</p>
                    <Badge variant="outline" className="mt-1">{item.percentile} %ile</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Market Comparison Table */}
            <Card className="bg-muted/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><BarChart2 className="h-5 w-5" /> Market Comparison (IC5, SF Bay Area)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground">
                        <th className="pb-2 pr-4">Component</th>
                        <th className="pb-2 pr-4">Your Offer</th>
                        <th className="pb-2 pr-4">25th %ile</th>
                        <th className="pb-2 pr-4">Median</th>
                        <th className="pb-2 pr-4">75th %ile</th>
                        <th className="pb-2 pr-4">90th %ile</th>
                        <th className="pb-2">Verdict</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {[
                        { comp: 'Base', val: offer.offer.base, brackets: offer.market.base },
                        { comp: 'Signing', val: offer.offer.signing, brackets: offer.market.signing },
                        { comp: 'Equity (Yr1)', val: offer.offer.equity.grant / 4, brackets: offer.market.equity_yr1 },
                        { comp: 'Total Yr1', val: offer.offer.base + offer.offer.signing + offer.offer.base * offer.offer.bonus + offer.offer.equity.grant / 4, brackets: offer.market.total_yr1 },
                      ].map(row => (
                        <tr key={row.comp}>
                          <td className="py-2 pr-4 font-medium">{row.comp}</td>
                          <td className="py-2 pr-4 font-medium">{formatCurrency(row.val)}</td>
                          <td className="py-2 pr-4">{formatCurrency(row.brackets.p25)}</td>
                          <td className="py-2 pr-4">{formatCurrency(row.brackets.p50)}</td>
                          <td className="py-2 pr-4">{formatCurrency(row.brackets.p75)}</td>
                          <td className="py-2 pr-4">{formatCurrency(row.brackets.p90)}</td>
                          <td className="py-2">
                            <Badge variant={
                              row.val >= row.brackets.p75 ? 'tier1' :
                              row.val >= row.brackets.p50 ? 'tier2' :
                              row.val >= row.brackets.p25 ? 'tier3' : 'destructive'
                            }>
                              {getPercentile(row.val, row.brackets)}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Leverage & Strategy */}
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Target className="h-5 w-5" /> Leverage Assessment</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {offer.leverage.map((lev, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="capitalize">{lev.replace('_', ' ')}</span>
                        </div>
                        <Badge variant={
                          lev === 'competing_offer' ? 'tier1' :
                          lev === 'market_demand' ? 'tier2' : 'tier3'
                        }>
                          HIGH
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5" /> Recommended Counter</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Object.entries(offer.recommended_ask).map(([key, val]) => (
                      <div key={key} className="flex items-center justify-between p-3 rounded-lg border">
                        <span className="capitalize">{key.replace('_', ' ')}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">{formatCurrency(val)}</span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </div>
                    ))}
                    <div className="pt-2 border-t text-sm text-muted-foreground">
                      Strategy: Lead with equity ask (highest leverage), stack signing bonus as secondary
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Competing Offers */}
            {offer.competing.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" /> Competing Offers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {offer.competing.map((comp, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-lg border">
                        <div>
                          <p className="font-medium">{comp.company}</p>
                          <p className="text-sm text-muted-foreground">Total Yr1: {formatCurrency(comp.total_yr1)}</p>
                        </div>
                        <Badge variant="outline">Active</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Negotiation Script */}
            <Card>
              <CardHeader>
                <CardTitle>Recruiter Call Script</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-muted p-4 rounded-lg font-mono text-sm whitespace-pre-wrap text-green-800 dark:text-green-200">
{`"Thanks for the offer - I'm genuinely excited about ${offer.company}'s mission and the ${offer.role} role.

After reviewing, the team and scope are exactly what I want. The compensation is close but there's a gap vs. my other offer (${offer.competing[0]?.company || 'another company'}, ${formatCurrency(offer.competing[0]?.total_yr1 || 0)} Yr1) and market for ${offer.level} ${offer.role.toLowerCase()}s.

To make this an easy yes, I'd need the equity grant at ${formatCurrency(offer.recommended_ask.equity)}. Can we make that work?"`}
                </div>
              </CardContent>
            </Card>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}