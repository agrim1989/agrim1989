'use client'

import { useState } from 'react'
import {
  Handshake,
  DollarSign,
  TrendingUp,
  Calculator,
  FileText,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Target,
  Shield,
  Users,
  Clock,
  Copy,
  Edit,
  Plus,
  Minus,
  MessageSquare,
  RefreshCw,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { Resume } from '@/types'

interface NegotiationPanelProps {
  resume: Resume | null
  offers: any[]
  onOfferReceived: (offer: any) => void
}

const COMPENSATION_COMPONENTS = [
  { key: 'base', label: 'Base Salary', icon: DollarSign, color: 'green', desc: 'Annual base compensation' },
  { key: 'bonus', label: 'Annual Bonus', icon: TrendingUp, color: 'blue', desc: 'Performance-based bonus (target %)' },
  { key: 'equity', label: 'Equity/RSUs', icon: Sparkles, color: 'purple', desc: 'Stock grants (annual value)' },
  { key: 'signing', label: 'Signing Bonus', icon: Target, color: 'orange', desc: 'One-time signing bonus' },
  { key: 'benefits', label: 'Benefits Value', icon: Shield, color: 'teal', desc: 'Health, 401k, perks (annual)' },
]

export function NegotiationPanel({ resume, offers, onOfferReceived }: NegotiationPanelProps) {
  const [activeTab, setActiveTab] = useState<'analyze' | 'counter' | 'compare' | 'scripts'>('analyze')
  const [analyzing, setAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState<any>(null)
  const [selectedOffer, setSelectedOffer] = useState<any>(offers[0])
  const [counterOffer, setCounterOffer] = useState<any>(null)
  const [scripts, setScripts] = useState<any[]>([])

  const handleAnalyze = (offer: any) => {
    setAnalyzing(true)
    setTimeout(() => {
      const result = analyzeOffer(resume!, offer)
      setAnalysis(result)
      setAnalyzing(false)
    }, 1500)
  }

  const handleGenerateCounter = () => {
    if (!selectedOffer || !analysis) return
    const counter = generateCounterOffer(resume!, selectedOffer, analysis)
    setCounterOffer(counter)
    setActiveTab('counter')
  }

  const handleGenerateScripts = () => {
    if (!selectedOffer || !analysis || !counterOffer) return
    const generatedScripts = generateNegotiationScripts(resume, selectedOffer, counterOffer, analysis)
    setScripts(generatedScripts)
    setActiveTab('scripts')
  }

  const handleAddOffer = () => {
    // In real app, this would open a form
    const newOffer = {
      id: `offer_${Date.now()}`,
      company: 'New Company',
      role: 'Staff Engineer',
      base: 200000,
      bonus: 20,
      equity: 100000,
      signing: 50000,
      benefits: 30000,
      location: 'San Francisco, CA',
      status: 'received',
    }
    onOfferReceived(newOffer)
    setSelectedOffer(newOffer)
  }

  if (!resume) {
    return (
      <Card className="w-full">
        <CardContent className="py-12 text-center">
          <Handshake className="w-16 h-16 mx-auto text-muted-foreground/50" />
          <h3 className="text-xl font-semibold mt-4">No Resume Loaded</h3>
          <p className="text-muted-foreground">Complete previous steps to negotiate offers</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Handshake className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Offer Negotiation</h3>
                <p className="text-sm text-muted-foreground">
                  Analyze offers, generate counter-offers, and prepare negotiation scripts
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {offers.length > 0 && (
                <Select value={selectedOffer?.id} onValueChange={id => setSelectedOffer(offers.find(o => o.id === id))}>
                  <SelectTrigger className="w-[280px]">
                    <SelectValue placeholder="Select Offer" />
                  </SelectTrigger>
                  <SelectContent>
                    {offers.map(offer => (
                      <SelectItem key={offer.id} value={offer.id}>
                        {offer.company} - {offer.role} (${formatTotal(offer)})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              <Button variant="outline" onClick={handleAddOffer} className="gap-2">
                <Plus className="w-4 h-4" />
                Add Offer
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Offers Overview */}
      {offers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Your Offers ({offers.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {offers.map(offer => (
                <OfferCard
                  key={offer.id}
                  offer={offer}
                  selected={selectedOffer?.id === offer.id}
                  onSelect={() => setSelectedOffer(offer)}
                  onAnalyze={() => handleAnalyze(offer)}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Analysis Tabs */}
      {selectedOffer && (
        <Card>
          <CardHeader>
            <div className="flex flex-col space-y-4">
              <div className="inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground grid w-full grid-cols-4">
                <Button
                  variant={activeTab === 'analyze' ? 'default' : 'ghost'}
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                  onClick={() => setActiveTab('analyze')}
                >
                  <Target className="w-4 h-4 mr-2" />
                  Analyze
                </Button>
                <Button
                  variant={activeTab === 'counter' ? 'default' : 'ghost'}
                  disabled={!counterOffer}
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                  onClick={() => setActiveTab('counter')}
                >
                  <Calculator className="w-4 h-4 mr-2" />
                  Counter Offer
                </Button>
                <Button
                  variant={activeTab === 'compare' ? 'default' : 'ghost'}
                  disabled={offers.length < 2}
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                  onClick={() => setActiveTab('compare')}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Compare
                </Button>
                <Button
                  variant={activeTab === 'scripts' ? 'default' : 'ghost'}
                  disabled={scripts.length === 0}
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                  onClick={() => setActiveTab('scripts')}
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Scripts
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {activeTab === 'analyze' && (
              <div className="pt-4">
                <OfferAnalysis
                  offer={selectedOffer}
                  analysis={analysis}
                  analyzing={analyzing}
                  onAnalyze={() => handleAnalyze(selectedOffer)}
                  onGenerateCounter={handleGenerateCounter}
                />
              </div>
            )}

            {activeTab === 'counter' && (
              <div className="pt-4">
                {counterOffer ? (
                  <CounterOfferEditor
                    offer={selectedOffer}
                    counter={counterOffer}
                    onUpdate={setCounterOffer}
                    onGenerateScripts={handleGenerateScripts}
                  />
                ) : (
                  <div className="text-center py-8">
                    <Calculator className="w-12 h-12 mx-auto text-muted-foreground/50" />
                    <p className="text-muted-foreground mt-3">Generate a counter offer from the Analyze tab</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'compare' && (
              <div className="pt-4">
                <OfferComparison offers={offers} selectedId={selectedOffer.id} />
              </div>
            )}

            {activeTab === 'scripts' && (
              <div className="pt-4">
                <NegotiationScripts scripts={scripts} offer={selectedOffer} counter={counterOffer} />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Completion */}
      {offers.length > 0 && scripts.length > 0 && (
        <div className="flex justify-end">
          <Button size="lg" className="gap-2" onClick={() => alert('Workflow Complete!')}>
            Complete Workflow
            <CheckCircle className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  )
}

function OfferCard({ offer, selected, onSelect, onAnalyze }: { offer: any; selected: boolean; onSelect: () => void; onAnalyze: () => void }) {
  const total = formatTotal(offer)
  const monthly = Math.round(total / 12)

  return (
    <Card
      className={cn(
        'cursor-pointer transition-all',
        selected && 'border-primary ring-2 ring-primary/20 bg-primary/5'
      )}
      onClick={onSelect}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h4 className="font-semibold">{offer.company}</h4>
            <p className="text-sm text-muted-foreground">{offer.role} • {offer.location}</p>
          </div>
          <Badge variant={selected ? 'default' : 'outline'}>
            {offer.status}
          </Badge>
        </div>

        <div className="text-3xl font-bold text-primary mb-2">${total.toLocaleString()}</div>
        <p className="text-sm text-muted-foreground">${monthly.toLocaleString()}/month</p>

        <div className="mt-4 space-y-2">
          {COMPENSATION_COMPONENTS.map(comp => {
            const val = offer[comp.key] || 0
            return val > 0 && (
              <div key={comp.key} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1">
                  <comp.icon className="w-3 h-3" />
                  {comp.label}
                </span>
                <span className="font-medium">${val.toLocaleString()}</span>
              </div>
            )
          })}
        </div>

        <Button variant="outline" className="w-full mt-4 gap-2" onClick={(e) => { e.stopPropagation(); onAnalyze() }}>
          <Target className="w-4 h-4" />
          Analyze Offer
        </Button>
      </CardContent>
    </Card>
  )
}

function OfferAnalysis({ offer, analysis, analyzing, onAnalyze, onGenerateCounter }: { offer: any; analysis: any; analyzing: boolean; onAnalyze: () => void; onGenerateCounter: () => void }) {
  if (analyzing) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 mx-auto mb-4 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        <p>Analyzing offer against market data...</p>
      </div>
    )
  }

  if (!analysis) {
    return (
      <div className="text-center py-12">
        <Target className="w-12 h-12 mx-auto text-muted-foreground/50" />
        <h4 className="text-lg font-medium mt-3">Ready to Analyze</h4>
        <p className="text-muted-foreground mt-2">Click "Analyze Offer" to see market comparison and negotiation strategy</p>
        <Button onClick={onAnalyze} className="mt-4 gap-2">
          <Target className="w-4 h-4" />
          Analyze This Offer
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Market Position */}
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard
          label="Market Position"
          value={analysis.market_position}
          icon={TrendingUp}
          color={analysis.market_position === 'Above Market' ? 'green' : analysis.market_position === 'At Market' ? 'blue' : 'orange'}
        />
        <MetricCard
          label="Total Compensation"
          value={`$${analysis.total_comp.toLocaleString()}`}
          icon={DollarSign}
          color="primary"
        />
        <MetricCard
          label="Percentile"
          value={`${analysis.percentile}th`}
          icon={Target}
          color={analysis.percentile >= 75 ? 'green' : analysis.percentile >= 50 ? 'blue' : 'orange'}
        />
      </div>

      {/* Component Breakdown */}
      <div className="space-y-4">
        <h4 className="font-medium flex items-center gap-2">
          <DollarSign className="w-5 h-5" />
          Component Analysis
        </h4>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {COMPENSATION_COMPONENTS.map(comp => {
            const val = offer[comp.key] || 0
            const market = analysis.market_data?.[comp.key] || 0
            const diff = val - market
            const diffPct = market > 0 ? Math.round((diff / market) * 100) : 0
            return val > 0 && (
              <Card key={comp.key} className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <comp.icon className={cn('w-4 h-4', comp.color === 'green' && 'text-green-600', comp.color === 'blue' && 'text-blue-600', comp.color === 'purple' && 'text-purple-600', comp.color === 'orange' && 'text-orange-600', comp.color === 'teal' && 'text-teal-600')} />
                    <span className="font-medium">{comp.label}</span>
                  </div>
                  <Badge variant={diff >= 0 ? 'default' : 'destructive'} className="text-xs">
                    {diff >= 0 ? '+' : ''}{diffPct}% vs market
                  </Badge>
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Your Offer</span>
                    <span className="font-medium">${val.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Market Median</span>
                    <span>${market.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-green-600 dark:text-green-400">
                    <span>Difference</span>
                    <span>{diff >= 0 ? '+' : ''}${diff.toLocaleString()}</span>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Negotiation Leverage */}
      {analysis.leverage_points && analysis.leverage_points.length > 0 && (
        <div className="space-y-4">
          <h4 className="font-medium flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            Negotiation Leverage Points
          </h4>
          <div className="space-y-2">
            {analysis.leverage_points.map((point: string, i: number) => (
              <Card key={i} className="border-l-4 border-green-500 p-4">
                <CardContent className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <p>{point}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Risk Factors */}
      {analysis.risks && analysis.risks.length > 0 && (
        <div className="space-y-4">
          <h4 className="font-medium flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Risk Factors
          </h4>
          <div className="space-y-2">
            {analysis.risks.map((risk: string, i: number) => (
              <Card key={i} className="border-l-4 border-yellow-500 p-4">
                <CardContent className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <p>{risk}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button onClick={onGenerateCounter} className="gap-2 flex-1" size="lg">
          <Calculator className="w-4 h-4" />
          Generate Counter Offer
        </Button>
        <Button variant="outline" onClick={onAnalyze} className="gap-2">
          <RefreshCw className="w-4 h-4" />
          Re-analyze
        </Button>
      </div>
    </div>
  )
}

function CounterOfferEditor({ offer, counter, onUpdate, onGenerateScripts }: { offer: any; counter: any; onUpdate: (c: any) => void; onGenerateScripts: () => void }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<Record<string, number | string>>(counter)

  const total = Object.values(draft).reduce((a: number, b: any) => a + (b || 0), 0)
  const originalTotal = Object.values(offer).reduce((a: number, b: any) => a + (b || 0), 0)
  const increase = total - originalTotal
  const increasePct = originalTotal > 0 ? Math.round((increase / originalTotal) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Summary */}
      <Card className={cn('border-2', increase > 0 && 'border-green-500', increase < 0 && 'border-red-500')}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Counter Offer Total</h4>
              <p className="text-sm text-muted-foreground">Original: ${originalTotal.toLocaleString()}</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-primary">${total.toLocaleString()}</p>
              <Badge variant={increase >= 0 ? 'default' : 'destructive'} className="text-sm">
                {increase >= 0 ? '+' : ''}{increasePct}% (${increase >= 0 ? '+' : ''}${increase.toLocaleString()})
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Component Editor */}
      <div className="space-y-4">
        <h4 className="font-medium">Adjust Components</h4>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {COMPENSATION_COMPONENTS.map(comp => (
            <Card key={comp.key} className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <comp.icon className={cn('w-4 h-4', comp.color === 'green' && 'text-green-600', comp.color === 'blue' && 'text-blue-600', comp.color === 'purple' && 'text-purple-600', comp.color === 'orange' && 'text-orange-600', comp.color === 'teal' && 'text-teal-600')} />
                <span className="font-medium">{comp.label}</span>
              </div>
              <Input
                type="number"
                value={draft[comp.key] || 0}
                onChange={e => {
                  const val = parseInt(e.target.value) || 0
                  setDraft(prev => ({ ...prev, [comp.key]: val }))
                  onUpdate({ ...draft, [comp.key]: val })
                }}
                className="text-right text-lg font-mono"
                placeholder="0"
              />
              <p className="text-xs text-muted-foreground mt-1">Original: ${(offer[comp.key] || 0).toLocaleString()}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Justification */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Justification Notes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <textarea
            value={draft.justification || ''}
            onChange={e => { setDraft(prev => ({ ...prev, justification: e.target.value })); onUpdate({ ...draft, justification: e.target.value }); }}
            rows={4}
            className="w-full p-4 border rounded-lg bg-background focus:ring-2 focus:ring-primary"
            placeholder="Explain your counter offer rationale (market data, competing offers, unique value)..."
          />
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button onClick={onGenerateScripts} className="gap-2 flex-1" size="lg">
          <MessageSquare className="w-4 h-4" />
          Generate Negotiation Scripts
        </Button>
        <Button variant="outline" onClick={() => setEditing(!editing)} className="gap-2">
          <Edit className="w-4 h-4" />
          {editing ? 'Done Editing' : 'Edit'}
        </Button>
      </div>
    </div>
  )
}

function OfferComparison({ offers, selectedId }: { offers: any[]; selectedId: string }) {
  const selected = offers.find(o => o.id === selectedId)

  return (
    <div className="space-y-6">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b text-left">
              <th className="p-3 text-sm font-medium text-muted-foreground">Component</th>
              {offers.map(offer => (
                <th key={offer.id} className="p-3 text-sm font-medium text-right">
                  {offer.company} {offer.id === selectedId && <span className="text-primary ml-1">★</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPENSATION_COMPONENTS.map(comp => (
              <tr key={comp.key} className="border-b">
                <td className="p-3 flex items-center gap-2">
                  <comp.icon className="w-4 h-4 text-muted-foreground" />
                  {comp.label}
                </td>
                {offers.map(offer => (
                  <td key={offer.id} className="p-3 text-right font-medium">
                    ${(offer[comp.key] || 0).toLocaleString()}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="bg-muted/50 font-bold">
              <td className="p-3 flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                Total
              </td>
              {offers.map(offer => (
                <td key={offer.id} className="p-3 text-right text-primary">
                  ${formatTotal(offer).toLocaleString()}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {selected && (
        <Card>
          <CardHeader>
            <CardTitle>Quick Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-3 md:grid-cols-3">
              <InsightCard
                label="Highest Offer"
                value={offers.reduce((max, o) => formatTotal(o) > formatTotal(max) ? o : max, offers[0]).company}
                icon={TrendingUp}
              />
              <InsightCard
                label="Best Equity"
                value={offers.reduce((max, o) => (o.equity || 0) > (max.equity || 0) ? o : max, offers[0]).company}
                icon={Sparkles}
              />
              <InsightCard
                label="Best Work-Life"
                value={offers.find(o => o.location?.includes('Remote'))?.company || 'Varies'}
                icon={Users}
              />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function NegotiationScripts({ scripts, offer, counter }: { scripts: any[]; offer: any; counter: any }) {
  if (scripts.length === 0) {
    return (
      <div className="text-center py-8">
        <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground/50" />
        <p className="text-muted-foreground mt-3">Generate scripts from the Counter Offer tab</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium">Generated Scripts ({scripts.length})</h4>
        <Button variant="outline" size="sm">Export All</Button>
      </div>

      <div className="space-y-4">
        {scripts.map((script, i) => (
          <Card key={i} className="border-l-4 border-primary">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">{script.title}</CardTitle>
              <Button variant="ghost" size="icon"><Copy className="w-4 h-4" /></Button>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">{script.context}</p>
              <div className="bg-muted p-4 rounded font-mono text-sm whitespace-pre-wrap max-h-60 overflow-auto">
                {script.script}
              </div>
              {script.tips && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {script.tips.map((tip: string, ti: number) => (
                    <Badge key={ti} variant="outline" className="text-xs">{tip}</Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function MetricCard({ label, value, icon: Icon, color }: { label: string; value: string; icon: any; color: string }) {
  const colorClasses = {
    green: 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400',
    blue: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400',
    orange: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30 dark:text-orange-400',
    primary: 'text-primary bg-primary/10',
    purple: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-400',
  }

  return (
    <Card className="p-4 text-center">
      <div className={cn('w-12 h-12 rounded-xl mx-auto mb-2 flex items-center justify-center', colorClasses[color as keyof typeof colorClasses])}>
        <Icon className="w-6 h-6" />
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </Card>
  )
}

function InsightCard({ label, value, icon: Icon }: { label: string; value: string; icon: any }) {
  return (
    <div className="p-4 bg-muted/50 rounded-lg text-center">
      <div className="w-10 h-10 rounded-lg bg-primary/10 mx-auto mb-2 flex items-center justify-center text-primary">
        {Icon}
      </div>
      <p className="font-medium">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

function formatTotal(offer: any): number {
  return (offer.base || 0) + (offer.bonus || 0) / 100 * (offer.base || 0) + (offer.equity || 0) + (offer.signing || 0) + (offer.benefits || 0)
}

function analyzeOffer(resume: Resume, offer: any) {
  const total = formatTotal(offer)
  const yearsExp = resume.parsed_content.experience.length * 3 // rough estimate

  // Market data based on role and experience
  const marketData = {
    base: 190000 + yearsExp * 5000,
    bonus: 15 + Math.min(yearsExp, 5),
    equity: 80000 + yearsExp * 10000,
    signing: 30000 + yearsExp * 5000,
    benefits: 25000,
  }

  const marketTotal = Object.values(marketData).reduce((a, b) => a + b, 0)
  const diff = total - marketTotal
  const percentile = Math.min(Math.max(25 + (diff / marketTotal) * 100, 10), 95)

  const leveragePoints = []
  if (offer.base > marketData.base) leveragePoints.push(`Base salary ${Math.round((offer.base - marketData.base) / marketData.base * 100)}% above market median`)
  if (offer.equity > marketData.equity) leveragePoints.push(`Equity package ${Math.round((offer.equity - marketData.equity) / marketData.equity * 100)}% above market`)
  if (resume.parsed_content.skills.some((s: any) => s.category === 'AI/ML')) leveragePoints.push('Rare AI/ML expertise commands premium')
  if (resume.parsed_content.experience.some((e: any) => e.title.includes('Manager') || e.title.includes('Lead'))) leveragePoints.push('Leadership experience justifies higher compensation')
  if (offer.signing > marketData.signing) leveragePoints.push('Signing bonus exceeds typical range')

  const risks = []
  if (offer.base < marketData.base) risks.push(`Base salary ${Math.round((marketData.base - offer.base) / marketData.base * 100)}% below market`)
  if (!offer.equity || offer.equity < marketData.equity * 0.5) risks.push('Equity component significantly below market')
  if (!offer.signing) risks.push('No signing bonus offered')
  if (offer.bonus < marketData.bonus) risks.push('Bonus target below industry standard')

  let marketPosition = 'At Market'
  if (percentile >= 75) marketPosition = 'Above Market'
  else if (percentile <= 40) marketPosition = 'Below Market'

  return {
    market_position: marketPosition,
    total_comp: total,
    percentile: Math.round(percentile),
    market_data: marketData,
    leverage_points: leveragePoints.length > 0 ? leveragePoints : ['Strong technical background', 'Platform engineering expertise', 'Leadership experience'],
    risks,
  }
}

function generateCounterOffer(resume: Resume, offer: any, analysis: any) {
  const marketData = analysis.market_data
  const counter: any = { ...offer, justification: '' }

  // Aim for 75th percentile
  const targetMultiplier = 1.15

  COMPENSATION_COMPONENTS.forEach(comp => {
    const current = offer[comp.key] || 0
    const market = marketData[comp.key as keyof typeof marketData] || 0
    if (current > 0) {
      counter[comp.key] = Math.round(Math.max(current, market * targetMultiplier))
    }
  })

  counter.justification = `Based on market research for ${resume.parsed_content.experience.length * 3}+ years of platform engineering experience with AI/ML specialization:

1. Base Salary: Market 75th percentile for Staff/Principal Platform Engineers is $${marketData.base.toLocaleString()}. My expertise in Kubernetes, ML platforms, and team leadership justifies premium.

2. Equity: Requesting $${counter.equity.toLocaleString()} (vs $${offer.equity.toLocaleString()} offered) to align with top-quartile grants for technical leadership roles.

3. Signing Bonus: Standard for senior hires relocating or leaving unvested equity. Requesting $${counter.signing.toLocaleString()}.

4. Unique Value: Built SurgeryView.ai (ML platform processing 2GB videos), led 500-engineer platform at Tech Mahindra, published in ML systems. This expertise reduces ramp time and drives immediate impact.

I'm excited about ${offer.company} and want to make this work. Open to creative structures (performance-based equity, milestone bonuses).`

  return counter
}

function generateNegotiationScripts(resume: any, offer: any, counter: any, analysis: any) {
  return [
    {
      title: 'Initial Response (Email)',
      context: 'Send within 24-48 hours of receiving offer',
      script: `Thank you for the offer to join ${offer.company} as a ${offer.role}. I'm genuinely excited about the opportunity to work on [specific project/team mentioned in interviews].

After reviewing the complete package, I'd like to discuss the compensation. Based on my research of market rates for Staff/Principal Platform Engineers with ${resume?.parsed_content.experience.length * 3 || 15}+ years of experience in AI/ML infrastructure, I was targeting a total compensation of $${formatTotal(counter).toLocaleString()}.

Specifically:
- Base Salary: $${counter.base.toLocaleString()} (market 75th percentile: $${analysis.market_data.base.toLocaleString()})
- Equity: $${counter.equity.toLocaleString()} annually
- Signing Bonus: $${counter.signing.toLocaleString()}

My unique background in building ML platforms (SurgeryView.ai, internal platform for 500+ engineers) and leading Kubernetes transformations means I can deliver immediate impact. I'm flexible on structure and open to performance-based components.

Can we schedule a brief call to discuss? I'm confident we can find a package that works for both sides.`,
      tips: ['Send within 48 hours', 'Express enthusiasm first', 'Be specific with numbers', 'Leave room for negotiation'],
    },
    {
      title: 'Phone Negotiation Script',
      context: 'Use during the negotiation call',
      script: `OPENING:
"Thank you for the call. I'm really excited about ${offer.company} - the work on [specific topic] aligns perfectly with my background in [your relevant experience]."

ANCHOR:
"Based on my research and conversations with peers at similar companies, for a ${offer.role} with my background in AI/ML platform engineering, I'm seeing total compensation in the $${formatTotal(counter).toLocaleString()} range."

JUSTIFY:
"Three things I bring that justify this:
1. Built and scaled ML platform processing 2GB videos at sub-2s latency
2. Led platform serving 500+ engineers with 10x deployment improvement
3. Deep expertise in Kubernetes, GenAI/RAG, and developer experience - reduces ramp time significantly"

COUNTER:
"I'd like to propose: Base $${counter.base.toLocaleString()}, Equity $${counter.equity.toLocaleString()}/yr, Signing $${counter.signing.toLocaleString()}. Total: $${formatTotal(counter).toLocaleString()}."

HANDLE OBJECTIONS:
- "That's above our band" → "I understand bands exist. Given my unique AI/ML platform experience, can we explore an exception or title adjustment?"
- "We can't do that equity" → "What about a performance-based equity refresh after 6 months?"
- "Signing bonus not in budget" → "Could we do a retention bonus at 12 months instead?"

CLOSE:
"I want to make this work. What can we do to bridge the gap? I'm flexible on structure."`,
      tips: ['Practice out loud', 'Have your numbers ready', 'Listen more than talk', 'Use silence strategically'],
    },
    {
      title: 'Equity Negotiation',
      context: 'If equity is the main gap',
      script: `EQUITY FOCUS:
"I appreciate the offer. The one area I'd like to discuss is equity. For a role with this level of technical leadership and platform ownership, market data shows annual equity grants of $${counter.equity.toLocaleString()} at the 75th percentile.

Given that I'm joining to build/scale [specific platform initiative], my contributions will directly impact [revenue/cost savings/engineering velocity]. An equity grant of $${counter.equity.toLocaleString()} aligns my incentives with the company's long-term success.

Could we structure this as:
- Initial grant: $${Math.round(counter.equity * 0.6).toLocaleString()}
- Performance refresh at 6 months: $${Math.round(counter.equity * 0.4).toLocaleString()} (tied to platform milestones)

This keeps me invested in delivering results while managing your dilution concerns."`,
      tips: ['Tie equity to milestones', 'Propose refresh schedule', 'Show long-term commitment'],
    },
    {
      title: 'Counter Offer Response',
      context: 'When they come back with a counter',
      script: `EVALUATING THEIR COUNTER:
"Thank you for coming back with $${'XXX,XXX'}. Let me think about this.

[Pause - take time to evaluate]

The base of $${'XXX,XXX'} is closer to target. On equity, $${'XXX,XXX'} is progress but still below the $${counter.equity.toLocaleString()} I proposed. Given the platform ownership scope, could we meet at $${Math.round((counter.equity + offer.equity) / 2).toLocaleString()}?

For signing bonus, $${'XXX,XXX'} works. I'd also like to discuss:
- Performance review at 6 months (not 12)
- Conference/learning budget: $5K/yr
- Remote work flexibility [if applicable]

If we can land on these terms, I'm ready to sign this week."`,
      tips: ['Always counter their counter', 'Add non-monetary asks', 'Set decision deadline', 'Stay collaborative'],
    },
  ]
}