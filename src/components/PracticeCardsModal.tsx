'use client'

import { useState } from 'react'

interface Field {
  key: string
  label: string
  placeholder: string
  type: 'text' | 'select'
  options?: string[]
}

interface Practice {
  id: string
  name: string
  icon: string
  purpose: string
  whenToUse: string
  steps: string[]
  example: { trigger: string; output: string }
  applyTool: {
    title: string
    fields: Field[]
    compute: (inputs: Record<string, string>) => Record<string, string>
    outputLabels: Record<string, string>
  }
}

const practices: Practice[] = [
  {
    id: 'business-case',
    name: 'Business Case',
    icon: '💼',
    purpose: 'Justify why the project is worth doing',
    whenToUse: 'At project start and at each stage boundary — to confirm the project remains viable.',
    steps: [
      'Define the problem or opportunity clearly',
      'Quantify expected benefits vs estimated cost',
      'Identify the top risk to viability',
    ],
    example: {
      trigger: 'Customer portal takes 4 clicks to place an order',
      output: 'Benefit: 30% faster ordering · Cost: £50k · Risk: low adoption',
    },
    applyTool: {
      title: 'Build Your Business Case',
      fields: [
        { key: 'problem', label: 'Problem or Opportunity', placeholder: 'e.g. Manual invoicing causes 3-day delays', type: 'text' },
        { key: 'benefit', label: 'Expected Benefit', placeholder: 'e.g. Reduce processing time by 60%', type: 'text' },
        { key: 'cost', label: 'Estimated Cost / Effort', placeholder: 'e.g. £30k over 3 months', type: 'text' },
      ],
      compute: (i) => ({
        justification: `Why: "${i.problem || '—'}"`,
        outcome: `Benefit: ${i.benefit || '—'}`,
        investment: `Investment: ${i.cost || '—'}`,
        next: 'Action: Record in the Business Case document. Review at every stage boundary.',
      }),
      outputLabels: { justification: 'Justification', outcome: 'Expected benefit', investment: 'Cost', next: 'Next step' },
    },
  },
  {
    id: 'organisation',
    name: 'Organisation',
    icon: '🏗️',
    purpose: 'Define who is accountable, responsible, and informed',
    whenToUse: 'During project initiation and whenever roles or stakeholders change.',
    steps: [
      'Identify all stakeholders and their interests',
      'Assign the three Project Board roles (Executive, Senior User, Senior Supplier)',
      'Confirm the Project Manager and Team Manager(s)',
    ],
    example: {
      trigger: 'IT modernisation project involving 3 external vendors',
      output: 'Executive: CIO · PM: Jane · Senior Supplier: 3 vendor leads · Senior User: Ops Director',
    },
    applyTool: {
      title: 'Define Your Project Organisation',
      fields: [
        { key: 'projectName', label: 'Project Name', placeholder: 'e.g. CRM Migration', type: 'text' },
        { key: 'executive', label: 'Project Executive (Sponsor)', placeholder: 'e.g. Head of Operations', type: 'text' },
        { key: 'pm', label: 'Project Manager', placeholder: 'e.g. Jane Smith', type: 'text' },
        { key: 'users', label: 'Senior User(s)', placeholder: 'e.g. Sales Director, CS Lead', type: 'text' },
      ],
      compute: (i) => ({
        project: `Project: ${i.projectName || '—'}`,
        executive: `Executive: ${i.executive || '—'}`,
        manager: `Project Manager: ${i.pm || '—'}`,
        users: `Senior User(s): ${i.users || '—'}`,
        next: 'Action: Document in the Project Initiation Document (PID) org chart.',
      }),
      outputLabels: { project: 'Project', executive: 'Accountability', manager: 'Day-to-day control', users: 'User representation', next: 'Next step' },
    },
  },
  {
    id: 'quality',
    name: 'Quality',
    icon: '✅',
    purpose: 'Define what "good" looks like before any work begins',
    whenToUse: 'Before work starts on any product — capture criteria in the Product Description.',
    steps: [
      'Name the product or deliverable',
      'List measurable quality criteria',
      'Define the review / test method',
    ],
    example: {
      trigger: 'Training course content for PRINCE2® Practitioner',
      output: 'Criteria: ≥80% learner satisfaction · Review: SME sign-off + pilot group',
    },
    applyTool: {
      title: 'Set Quality Criteria',
      fields: [
        { key: 'product', label: 'Product / Deliverable Name', placeholder: 'e.g. User Training Manual', type: 'text' },
        { key: 'criteria', label: 'Quality Criteria (measurable)', placeholder: 'e.g. Covers all 7 practices, zero factual errors', type: 'text' },
        { key: 'method', label: 'Quality Review Method', placeholder: 'e.g. SME review + learner pilot test', type: 'text' },
      ],
      compute: (i) => ({
        product: `Product: ${i.product || '—'}`,
        criteria: `Quality criteria: ${i.criteria || '—'}`,
        method: `Review method: ${i.method || '—'}`,
        next: 'Action: Record in the Product Description before work begins.',
      }),
      outputLabels: { product: 'What we deliver', criteria: 'Definition of done', method: 'How we verify', next: 'Next step' },
    },
  },
  {
    id: 'plans',
    name: 'Plans',
    icon: '📋',
    purpose: 'Create the roadmap showing how products will be delivered',
    whenToUse: 'Before each stage begins and when authorising Work Packages.',
    steps: [
      'Identify all products to be produced in this stage',
      'Estimate effort, cost, and duration',
      'Agree tolerances with the Project Board',
    ],
    example: {
      trigger: 'Stage 2: Build and test the new customer portal',
      output: 'Duration: 6 weeks · Budget: £40k ±10% · Products: portal build, test report, training guide',
    },
    applyTool: {
      title: 'Draft a Stage Plan',
      fields: [
        { key: 'stage', label: 'Stage Name', placeholder: 'e.g. Stage 2 – Build & Test', type: 'text' },
        { key: 'products', label: 'Key Products to Deliver', placeholder: 'e.g. Working portal, test report, training guide', type: 'text' },
        { key: 'duration', label: 'Planned Duration', placeholder: 'e.g. 6 weeks', type: 'text' },
        { key: 'budget', label: 'Stage Budget', placeholder: 'e.g. £40,000', type: 'text' },
      ],
      compute: (i) => ({
        stage: `Stage: ${i.stage || '—'}`,
        scope: `Products: ${i.products || '—'}`,
        timeline: `Duration: ${i.duration || '—'}`,
        cost: `Budget: ${i.budget || '—'}`,
        next: 'Action: Agree time/cost tolerances with Project Board before work starts.',
      }),
      outputLabels: { stage: 'Stage', scope: 'Scope', timeline: 'When', cost: 'Budget', next: 'Next step' },
    },
  },
  {
    id: 'risk',
    name: 'Risk',
    icon: '⚠️',
    purpose: 'Identify, assess, and respond to threats and opportunities',
    whenToUse: 'Continuously — especially at stage boundaries and on new Work Packages.',
    steps: [
      'Identify the risk (threat or opportunity)',
      'Assess probability × impact',
      'Choose a response: avoid / reduce / accept / exploit',
    ],
    example: {
      trigger: 'Key developer may leave mid-project during the build stage',
      output: 'Prob: Medium · Impact: High → Reduce: pair programming + documented handover',
    },
    applyTool: {
      title: 'Log a Risk',
      fields: [
        { key: 'risk', label: 'Risk Description', placeholder: 'e.g. Vendor delays delivery of hardware', type: 'text' },
        { key: 'probability', label: 'Probability', placeholder: '', type: 'select', options: ['Low', 'Medium', 'High'] },
        { key: 'impact', label: 'Impact', placeholder: '', type: 'select', options: ['Low', 'Medium', 'High'] },
        { key: 'response', label: 'Response Strategy', placeholder: '', type: 'select', options: ['Avoid', 'Reduce', 'Accept', 'Transfer', 'Exploit (opportunity)'] },
      ],
      compute: (i) => {
        const hi = (x: string) => x === 'High'
        const severity =
          hi(i.probability) && hi(i.impact) ? 'CRITICAL — escalate to Project Board now' :
          hi(i.probability) || hi(i.impact) ? 'HIGH — monitor closely each checkpoint' :
          'LOW-MEDIUM — log and review at stage boundary'
        return {
          risk: `Risk: ${i.risk || '—'}`,
          assessment: `Probability: ${i.probability || '—'} · Impact: ${i.impact || '—'}`,
          severity: `Severity: ${severity}`,
          response: `Response: ${i.response || '—'}`,
          next: 'Action: Add to Risk Register. Assign an owner.',
        }
      },
      outputLabels: { risk: 'Risk', assessment: 'Assessment', severity: 'Severity', response: 'Response', next: 'Action' },
    },
  },
  {
    id: 'change',
    name: 'Change',
    icon: '🔄',
    purpose: 'Control changes to approved baselines to protect project integrity',
    whenToUse: 'Any time a request to alter agreed scope, schedule, or cost arises.',
    steps: [
      'Log the change request with description and requestor',
      'Assess impact on scope, schedule, cost, and quality',
      'Submit to the Change Authority for a decision',
    ],
    example: {
      trigger: 'Client requests user analytics dashboard added to the portal',
      output: 'Impact: +2 weeks, +£8k · Recommendation: Defer to Phase 2',
    },
    applyTool: {
      title: 'Assess a Change Request',
      fields: [
        { key: 'change', label: 'Change Request Description', placeholder: 'e.g. Add dashboard reporting module', type: 'text' },
        { key: 'timeImpact', label: 'Time Impact', placeholder: 'e.g. +2 weeks', type: 'text' },
        { key: 'costImpact', label: 'Cost Impact', placeholder: 'e.g. +£5,000', type: 'text' },
        { key: 'recommendation', label: 'Recommendation', placeholder: '', type: 'select', options: ['Approve', 'Reject', 'Defer to next stage', 'Refer to Project Board'] },
      ],
      compute: (i) => ({
        request: `Change: ${i.change || '—'}`,
        impact: `Time: ${i.timeImpact || '—'} · Cost: ${i.costImpact || '—'}`,
        recommendation: `Recommendation: ${i.recommendation || '—'}`,
        next: 'Action: Log in the Issue Register. Notify Change Authority.',
      }),
      outputLabels: { request: 'What is requested', impact: 'Impact on plan', recommendation: 'Decision', next: 'Next action' },
    },
  },
  {
    id: 'progress',
    name: 'Progress',
    icon: '📊',
    purpose: 'Monitor delivery against plan and escalate tolerance breaches',
    whenToUse: 'At every checkpoint, Highlight Report, and stage boundary.',
    steps: [
      'Compare actuals to the agreed plan (time, cost, scope)',
      'Check whether forecasts remain within tolerances',
      'Escalate immediately if a tolerance breach is forecast',
    ],
    example: {
      trigger: 'Planned 4 weeks, now at week 5 with only 60% done',
      output: 'Time tolerance breached → raise Exception Report to Project Board',
    },
    applyTool: {
      title: 'Check Progress Against Tolerance',
      fields: [
        { key: 'planned', label: 'Planned Duration / Cost', placeholder: 'e.g. 4 weeks / £20k', type: 'text' },
        { key: 'actual', label: 'Actual So Far', placeholder: 'e.g. 5 weeks / £22k', type: 'text' },
        { key: 'tolerance', label: 'Agreed Tolerance', placeholder: 'e.g. ±1 week / ±10%', type: 'text' },
        { key: 'complete', label: '% Work Complete', placeholder: '', type: 'select', options: ['0–25%', '26–50%', '51–75%', '76–99%', '100%'] },
      ],
      compute: (i) => ({
        snapshot: `Plan: ${i.planned || '—'} → Actual: ${i.actual || '—'}`,
        tolerance: `Tolerance: ${i.tolerance || '—'}`,
        completion: `Completion: ${i.complete || '—'}`,
        next: 'If actuals exceed tolerance, raise an Exception Report to the Project Board immediately.',
      }),
      outputLabels: { snapshot: 'Status snapshot', tolerance: 'Agreed limits', completion: 'Work done', next: 'Action required' },
    },
  },
]

type CardView = 'front' | 'back' | 'apply'

interface CardState {
  view: CardView
  inputs: Record<string, string>
  output: Record<string, string> | null
}

interface Props {
  onClose: () => void
}

export default function PracticeCardsModal({ onClose }: Props) {
  const [cardStates, setCardStates] = useState<Record<string, CardState>>(
    Object.fromEntries(practices.map((p) => [p.id, { view: 'front', inputs: {}, output: null }]))
  )
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set())

  const update = (id: string, patch: Partial<CardState>) =>
    setCardStates((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }))

  const setInput = (id: string, key: string, value: string) =>
    setCardStates((prev) => ({
      ...prev,
      [id]: { ...prev[id], inputs: { ...prev[id].inputs, [key]: value } },
    }))

  const runTool = (p: Practice) => {
    const state = cardStates[p.id]
    const output = p.applyTool.compute(state.inputs)
    update(p.id, { output })
    setAppliedIds((prev) => { const s = new Set(Array.from(prev)); s.add(p.id); return s })
  }

  const appliedCount = appliedIds.size

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-p2-navy-deep/90 backdrop-blur-sm">
      {/* Header */}
      <div className="bg-gradient-to-r from-p2-navy-deep to-p2-navy border-b border-p2-gold/30 px-6 py-4 flex items-center justify-between shrink-0">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-p2-gold mb-0.5">
            PRINCE2® Practitioner · Interactive Practice Cards
          </p>
          <h2 className="font-display text-xl font-semibold text-white">
            7 Practices — Decision Support Tools
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs font-mono text-white/50 uppercase tracking-wider">Applied</p>
            <p className="font-display text-2xl font-semibold text-p2-gold">{appliedCount}<span className="text-white/40 text-base">/7</span></p>
          </div>
          {/* Progress ring visual */}
          <div className="flex gap-1">
            {practices.map((p) => (
              <div
                key={p.id}
                className={`w-2 h-6 rounded-full transition-all ${
                  appliedIds.has(p.id) ? 'bg-p2-gold' : 'bg-white/20'
                }`}
              />
            ))}
          </div>
          <button
            onClick={onClose}
            className="ml-2 text-white/60 hover:text-white transition-colors text-2xl leading-none"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Cards grid */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 max-w-7xl mx-auto">
          {practices.map((p) => {
            const state = cardStates[p.id]
            const applied = appliedIds.has(p.id)
            return (
              <PracticeCard
                key={p.id}
                practice={p}
                state={state}
                applied={applied}
                onFlip={() => update(p.id, { view: state.view === 'front' ? 'back' : 'front' })}
                onOpenApply={() => update(p.id, { view: 'apply', output: null })}
                onCloseApply={() => update(p.id, { view: 'back' })}
                onInput={(key, val) => setInput(p.id, key, val)}
                onRun={() => runTool(p)}
              />
            )
          })}
        </div>

        {appliedCount === 7 && (
          <div className="mt-8 max-w-7xl mx-auto">
            <div className="rounded-xl bg-gradient-to-r from-p2-gold-deep via-p2-gold to-p2-gold-light p-[2px]">
              <div className="rounded-[10px] bg-p2-navy-deep px-6 py-4 text-center">
                <p className="font-display text-2xl text-p2-gold mb-1">★ All 7 Practices Applied</p>
                <p className="text-sm text-white/70">You have worked through every PRINCE2® practice. Use these outputs in your real project.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

interface CardProps {
  practice: Practice
  state: CardState
  applied: boolean
  onFlip: () => void
  onOpenApply: () => void
  onCloseApply: () => void
  onInput: (key: string, val: string) => void
  onRun: () => void
}

function PracticeCard({ practice: p, state, applied, onFlip, onOpenApply, onCloseApply, onInput, onRun }: CardProps) {
  if (state.view === 'apply') {
    return <ApplyView practice={p} state={state} onInput={onInput} onRun={onRun} onBack={onCloseApply} applied={applied} />
  }

  return (
    <div className="relative" style={{ perspective: '1000px' }}>
      <div
        className="relative transition-transform duration-500"
        style={{
          transformStyle: 'preserve-3d',
          transform: state.view === 'back' ? 'rotateY(180deg)' : 'rotateY(0deg)',
          minHeight: '320px',
        }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 rounded-2xl bg-white border border-p2-navy/10 flex flex-col overflow-hidden shadow-sm hover:shadow-md transition-shadow"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div className="bg-gradient-to-br from-p2-navy to-p2-navy-light px-4 pt-5 pb-4 relative overflow-hidden">
            <div className="absolute -right-6 -top-6 w-20 h-20 rounded-full bg-p2-gold/10 blur-xl" />
            <div className="text-3xl mb-2">{p.icon}</div>
            <h3 className="font-display text-lg font-semibold text-white leading-tight">{p.name}</h3>
            {applied && (
              <span className="absolute top-3 right-3 text-[10px] font-mono font-bold bg-p2-gold text-p2-navy-deep px-2 py-0.5 rounded-full uppercase tracking-wider">
                ✓ Applied
              </span>
            )}
          </div>
          <div className="flex-1 flex flex-col p-4 gap-3">
            <p className="text-sm text-ink2 leading-snug">{p.purpose}</p>
            <div className="mt-auto flex gap-2">
              <button
                onClick={onFlip}
                className="flex-1 text-xs font-bold font-mono uppercase tracking-wider bg-p2-navy text-white px-3 py-2 rounded-lg hover:bg-p2-navy-deep transition-colors"
              >
                Use Now →
              </button>
            </div>
          </div>
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 rounded-2xl bg-white border border-p2-gold/30 flex flex-col overflow-hidden shadow-sm"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <div className="bg-p2-cream border-b border-p2-gold/20 px-4 py-3 flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-p2-navy">
              {p.icon} {p.name}
            </span>
            <button onClick={onFlip} className="text-xs text-p2-navy/50 hover:text-p2-navy">← Back</button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-widest text-p2-gold-deep mb-1">When to use</p>
              <p className="text-xs text-ink2 leading-relaxed">{p.whenToUse}</p>
            </div>
            <div>
              <p className="text-[10px] font-mono uppercase tracking-widest text-p2-gold-deep mb-1">How to apply</p>
              <ol className="space-y-1">
                {p.steps.map((s, i) => (
                  <li key={i} className="text-xs text-ink flex gap-2">
                    <span className="shrink-0 font-mono font-bold text-p2-navy">{i + 1}.</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <p className="text-[10px] font-mono uppercase tracking-widest text-p2-gold-deep mb-1">Quick example</p>
              <div className="rounded-lg bg-p2-navy/5 border border-p2-navy/10 p-2 space-y-1">
                <p className="text-[11px] text-ink3"><span className="font-medium text-ink2">Scenario:</span> {p.example.trigger}</p>
                <p className="text-[11px] text-p2-navy font-medium">{p.example.output}</p>
              </div>
            </div>
          </div>
          <div className="p-3 border-t border-p2-gold/20 bg-p2-cream/50">
            <button
              onClick={onOpenApply}
              className="w-full text-xs font-bold font-mono uppercase tracking-wider bg-p2-gold text-p2-navy-deep px-3 py-2.5 rounded-lg hover:bg-p2-gold-deep hover:text-white transition-colors"
            >
              Apply Now — Try It →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function ApplyView({ practice: p, state, onInput, onRun, onBack, applied }: {
  practice: Practice
  state: CardState
  onInput: (key: string, val: string) => void
  onRun: () => void
  onBack: () => void
  applied: boolean
}) {
  return (
    <div className="rounded-2xl bg-white border border-p2-gold/40 flex flex-col overflow-hidden shadow-lg min-h-[320px]">
      <div className="bg-gradient-to-r from-p2-gold-deep to-p2-gold px-4 py-3 flex items-center justify-between">
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-p2-navy-deep">
          {p.icon} {p.applyTool.title}
        </span>
        <button onClick={onBack} className="text-xs text-p2-navy-deep/70 hover:text-p2-navy-deep">← Back</button>
      </div>

      <div className="flex-1 p-4 flex flex-col gap-3">
        {p.applyTool.fields.map((f) => (
          <div key={f.key}>
            <label className="text-[10px] font-mono uppercase tracking-wider text-p2-navy/70 mb-1 block">{f.label}</label>
            {f.type === 'select' ? (
              <select
                value={state.inputs[f.key] || ''}
                onChange={(e) => onInput(f.key, e.target.value)}
                className="w-full text-sm border border-p2-navy/20 rounded-lg px-3 py-2 bg-white text-ink focus:outline-none focus:border-p2-gold focus:ring-1 focus:ring-p2-gold/30"
              >
                <option value="">Select…</option>
                {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <input
                type="text"
                value={state.inputs[f.key] || ''}
                onChange={(e) => onInput(f.key, e.target.value)}
                placeholder={f.placeholder}
                className="w-full text-sm border border-p2-navy/20 rounded-lg px-3 py-2 bg-white text-ink placeholder:text-ink3 focus:outline-none focus:border-p2-gold focus:ring-1 focus:ring-p2-gold/30"
              />
            )}
          </div>
        ))}

        <button
          onClick={onRun}
          className="mt-1 w-full text-xs font-bold font-mono uppercase tracking-wider bg-p2-navy text-white px-3 py-2.5 rounded-lg hover:bg-p2-navy-deep transition-colors"
        >
          Generate Output →
        </button>

        {state.output && (
          <div className="rounded-xl bg-p2-navy/5 border border-p2-navy/15 p-3 space-y-2 animate-in fade-in duration-300">
            <p className="text-[10px] font-mono uppercase tracking-widest text-p2-gold-deep mb-2">
              {applied ? '✓ Your Output' : '★ Output'}
            </p>
            {Object.entries(state.output).map(([key, val]) => (
              <div key={key}>
                <p className="text-[10px] font-mono uppercase tracking-wider text-p2-navy/50">{p.applyTool.outputLabels[key] || key}</p>
                <p className="text-sm text-ink leading-snug">{val}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
