'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft, Brain, Shield, Zap, CheckCircle, XCircle,
  AlertTriangle, Clock, TrendingUp, User, CreditCard, Activity, ChevronRight
} from 'lucide-react'
import {
  formatCurrency, formatPercent, getStatusLabel,
  getActionLabel, getRiskColor, timeAgo
} from '@/lib/utils'
import type { RecoveryCase, GuardrailResult, AuditEvent } from '@/lib/types'

interface Props {
  recoveryCase: RecoveryCase
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--color-border)' }}>
      <span style={{ fontSize: 13, color: 'var(--color-text-3)' }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text)' }}>{value}</span>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, { bg: string; color: string }> = {
    recovered:    { bg: 'var(--color-success-bg)',  color: 'var(--color-success)' },
    failed:       { bg: 'var(--color-danger-bg)',   color: 'var(--color-danger)' },
    human_review: { bg: 'var(--color-warning-bg)',  color: 'var(--color-warning)' },
    in_progress:  { bg: 'var(--color-info-bg)',     color: 'var(--color-info)' },
    analyzing:    { bg: 'var(--color-info-bg)',     color: 'var(--color-info)' },
    written_off:  { bg: 'var(--color-bg-alt)',      color: 'var(--color-text-3)' },
    pending:      { bg: 'var(--color-brand-light)', color: 'var(--color-brand)' },
  }
  const s = styles[status] || styles.pending
  return (
    <span
      className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{ background: s.bg, color: s.color }}
    >
      {getStatusLabel(status)}
    </span>
  )
}

function SectionHeader({ icon, title, subtitle, right }: {
  icon: React.ReactNode
  title: string
  subtitle?: string
  right?: React.ReactNode
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div
          style={{ width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-alt)', flexShrink: 0 }}
        >
          {icon}
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--color-text)' }}>{title}</div>
          {subtitle && <div style={{ fontSize: 11, color: 'var(--color-text-3)', marginTop: 1 }}>{subtitle}</div>}
        </div>
      </div>
      {right}
    </div>
  )
}

function GuardrailRow({ result }: { result: GuardrailResult }) {
  return (
    <div
      style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 16px', borderRadius: 12,
        background: result.passed ? 'var(--color-success-bg)' : 'var(--color-danger-bg)',
        border: `1px solid ${result.passed ? 'var(--color-success-border)' : 'var(--color-danger-border)'}`,
      }}
    >
      <div className="mt-0.5 flex-shrink-0">
        {result.passed
          ? <CheckCircle size={15} style={{ color: 'var(--color-success)' }} />
          : <XCircle size={15} style={{ color: 'var(--color-danger)' }} />}
      </div>
      <div>
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs font-bold" style={{ color: result.passed ? 'var(--color-success)' : 'var(--color-danger)' }}>
            {result.id}
          </span>
          <span className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{result.label}</span>
        </div>
        <p className="text-xs" style={{ color: 'var(--color-text-2)' }}>{result.reason}</p>
      </div>
    </div>
  )
}

function AuditRow({ event, isLast }: { event: AuditEvent; isLast: boolean }) {
  const icons: Record<string, React.ReactNode> = {
    case_created:          <Clock size={13} />,
    ai_analyzed:           <Brain size={13} />,
    guardrails_checked:    <Shield size={13} />,
    action_executed:       <Zap size={13} />,
    recovered:             <CheckCircle size={13} />,
    failed:                <XCircle size={13} />,
    human_review_required: <AlertTriangle size={13} />,
  }
  const colors: Record<string, string> = {
    case_created:          '#a8a29e',
    ai_analyzed:           'var(--color-brand)',
    guardrails_checked:    'var(--color-info)',
    action_executed:       'var(--color-warning)',
    recovered:             'var(--color-success)',
    failed:                'var(--color-danger)',
    human_review_required: 'var(--color-warning)',
  }
  const color = colors[event.event_type] || '#a8a29e'
  const bgColors: Record<string, string> = {
    case_created:          'var(--color-bg-alt)',
    ai_analyzed:           'var(--color-brand-light)',
    guardrails_checked:    'var(--color-info-bg)',
    action_executed:       'var(--color-warning-bg)',
    recovered:             'var(--color-success-bg)',
    failed:                'var(--color-danger-bg)',
    human_review_required: 'var(--color-warning-bg)',
  }
  const iconBg = bgColors[event.event_type] || 'var(--color-bg-alt)'

  return (
    <div style={{ display: 'flex', gap: 12, position: 'relative' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div
          style={{ width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, zIndex: 10, background: iconBg, color }}
        >
          {icons[event.event_type] || <Activity size={13} />}
        </div>
        {!isLast && <div style={{ width: 1, flex: 1, marginTop: 4, background: 'var(--color-border)' }} />}
      </div>
      <div style={{ paddingBottom: 20, flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 13, fontWeight: 500, marginBottom: 2, color: 'var(--color-text)' }}>{event.description}</p>
        <p style={{ fontSize: 11, color: 'var(--color-text-3)' }}>{timeAgo(event.timestamp)}</p>
      </div>
    </div>
  )
}

export default function RecoveryCaseClient({ recoveryCase: initialCase }: Props) {
  const [recoveryCase, setRecoveryCase] = useState(initialCase)
  const [isAnalyzing, startAnalyze] = useTransition()
  const [isExecuting, startExecute] = useTransition()
  const [guardrailResults, setGuardrailResults] = useState<GuardrailResult[] | null>(null)
  const [guardrailsPassed, setGuardrailsPassed] = useState<boolean | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<{ recovered: boolean; amount: number; message: string } | null>(null)
  const router = useRouter()

  const payment = (recoveryCase.payment as any)
  const customer = payment?.customer
  const auditEvents = (recoveryCase.audit_events || []) as AuditEvent[]
  const hasAIDecision = !!recoveryCase.diagnosis

  async function handleAnalyze() {
    setError(null)
    setGuardrailResults(null)
    setGuardrailsPassed(null)
    startAnalyze(async () => {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recovery_case_id: recoveryCase.id }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Analysis failed'); return }
      router.refresh()
      setRecoveryCase((prev) => ({ ...prev, ...data.decision, status: 'pending' }))
    })
  }

  async function handleExecute() {
    setError(null)
    startExecute(async () => {
      const grRes = await fetch('/api/guardrails/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recovery_case_id: recoveryCase.id }),
      })
      const grData = await grRes.json()
      setGuardrailResults(grData.guardrail_result?.results || [])
      setGuardrailsPassed(grData.guardrail_result?.passed ?? false)
      if (!grData.guardrail_result?.passed) {
        setError(`Blocked by guardrail ${grData.guardrail_result?.blockedBy}`)
        return
      }
      await new Promise((r) => setTimeout(r, 800))
      const exRes = await fetch('/api/recovery/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recovery_case_id: recoveryCase.id }),
      })
      const exData = await exRes.json()
      if (!exRes.ok) { setError(exData.error || 'Execution failed'); return }
      setResult({ recovered: exData.recovered, amount: exData.amount_recovered, message: exData.mock_result?.message || '' })
      setRecoveryCase((prev) => ({
        ...prev,
        status: exData.recovered ? 'recovered' : 'failed',
        amount_recovered: exData.amount_recovered || 0,
      }))
      router.refresh()
    })
  }

  const isComplete = ['recovered', 'failed', 'written_off', 'human_review'].includes(recoveryCase.status)
  const canExecute = hasAIDecision && !isComplete && recoveryCase.status !== 'in_progress'

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg)' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-50"
        style={{
          background: 'rgba(248,247,245,0.92)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 32px', height: 56, display: 'flex', alignItems: 'center', gap: 10, width: '100%' }}>
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm font-medium transition-colors duration-150"
            style={{ color: 'var(--color-text-3)' }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--color-text)')}
            onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--color-text-3)')}
          >
            <ArrowLeft size={15} />
            Dashboard
          </Link>
          <ChevronRight size={14} style={{ color: 'var(--color-border-2)' }} />
          <span className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>Recovery Case</span>
          <div className="ml-auto">
            <StatusBadge status={recoveryCase.status} />
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 32px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, alignItems: 'start' }}>
          {/* Left column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Payment Info */}
            <section className="card fade-in-up" style={{ padding: 24 }}>
              <SectionHeader
                icon={<CreditCard size={15} style={{ color: 'var(--color-brand)' }} />}
                title="Payment Details"
              />
              <div className="last:*:border-b-0">
                <InfoRow label="Amount at Risk" value={
                  <span className="font-bold text-base" style={{ color: 'var(--color-danger)' }}>
                    {formatCurrency(recoveryCase.amount_at_risk)}
                  </span>
                } />
                <InfoRow label="Failure Reason" value={<span className="capitalize">{payment?.failure_reason?.replace(/_/g, ' ') || '—'}</span>} />
                <InfoRow label="Payment Type" value={<span className="capitalize">{payment?.payment_type?.replace('_', ' ')}</span>} />
                <InfoRow label="Retry Count" value={`${payment?.retry_count} / 2`} />
                <InfoRow label="Razorpay ID" value={<span className="font-mono text-xs" style={{ color: 'var(--color-text-3)' }}>{payment?.razorpay_payment_id || '—'}</span>} />
                <InfoRow label="Payment Status" value={<StatusBadge status={payment?.status} />} />
              </div>
            </section>

            {/* Customer Info */}
            <section className="card fade-in-up" style={{ padding: 24, animationDelay: '60ms' }}>
              <SectionHeader
                icon={<User size={15} style={{ color: 'var(--color-brand)' }} />}
                title="Customer"
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, padding: 16, borderRadius: 12, background: 'var(--color-bg)' }}>
                <div
                  style={{ width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 15, flexShrink: 0, background: 'var(--color-brand-light)', color: 'var(--color-brand)' }}
                >
                  {(customer?.name || 'U').charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="font-semibold text-sm" style={{ color: 'var(--color-text)' }}>{customer?.name}</div>
                  <div className="text-xs" style={{ color: 'var(--color-text-3)' }}>{customer?.email}</div>
                </div>
              </div>
              <InfoRow label="Payment History Score" value={
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 64, height: 6, borderRadius: 999, overflow: 'hidden', background: 'var(--color-border)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${customer?.payment_history_score}%`,
                        background: customer?.payment_history_score > 70
                          ? 'var(--color-success)'
                          : customer?.payment_history_score > 40
                          ? '#d97706'
                          : 'var(--color-danger)',
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold">{customer?.payment_history_score}/100</span>
                </div>
              } />
            </section>

            {/* AI Analysis */}
            <section className="card fade-in-up" style={{ padding: 24, animationDelay: '120ms' }}>
              <SectionHeader
                icon={<Brain size={15} style={{ color: 'var(--color-brand)' }} />}
                title="AI Analysis"
                subtitle="Gemini 1.5 Flash"
                right={
                  !isComplete ? (
                    <button
                      onClick={handleAnalyze}
                      disabled={isAnalyzing || isExecuting}
                      className="btn-ghost text-xs"
                      style={{ fontSize: 13 }}
                    >
                      <Brain size={13} className={isAnalyzing ? 'pulse-dot' : ''} />
                      {isAnalyzing ? 'Analyzing…' : hasAIDecision ? 'Re-analyze' : 'Run Analysis'}
                    </button>
                  ) : undefined
                }
              />

              {hasAIDecision ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div style={{ padding: 16, borderRadius: 12, background: 'var(--color-bg)' }}>
                      <div className="text-xs font-medium mb-1" style={{ color: 'var(--color-text-3)' }}>Risk Score</div>
                      <div className={`text-3xl font-bold ${getRiskColor(recoveryCase.risk_score || 0)}`} style={{ letterSpacing: '-0.02em' }}>
                        {recoveryCase.risk_score}
                        <span className="text-sm font-normal" style={{ color: 'var(--color-text-3)' }}>/100</span>
                      </div>
                    </div>
                    <div style={{ padding: 16, borderRadius: 12, background: 'var(--color-bg)' }}>
                      <div className="text-xs font-medium mb-1" style={{ color: 'var(--color-text-3)' }}>Recovery Probability</div>
                      <div className="text-3xl font-bold" style={{ color: 'var(--color-text)', letterSpacing: '-0.02em' }}>
                        {formatPercent(recoveryCase.recovery_probability || 0)}
                      </div>
                    </div>
                  </div>

                  <div style={{ padding: 16, borderRadius: 12, background: 'var(--color-bg)' }}>
                    <div className="text-xs font-semibold mb-1.5" style={{ color: 'var(--color-text-3)' }}>Diagnosis</div>
                    <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{recoveryCase.diagnosis}</p>
                  </div>

                  <div
                    style={{ borderRadius: '12px', padding: 16, background: 'var(--color-brand-light)', border: '1px solid var(--color-brand-mid)' }}
                  >
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, marginBottom: 8, color: 'var(--color-brand)' }}>Recommended Action</div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-brand)' }}>
                        {getActionLabel(recoveryCase.recommended_action || '')}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-brand)' }}>
                        {formatPercent(recoveryCase.confidence || 0)} confidence
                      </span>
                    </div>
                  </div>

                  <div style={{ padding: 16, borderRadius: 12, background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                    <div className="text-xs font-semibold mb-1.5" style={{ color: 'var(--color-text-3)' }}>AI Reasoning</div>
                    <p className="text-sm italic" style={{ color: 'var(--color-text-2)' }}>"{recoveryCase.ai_reason}"</p>
                  </div>
                </div>
              ) : (
                <div style={{ padding: '40px 0', textAlign: 'center', borderRadius: 12, background: 'var(--color-bg)' }}>
                  <Brain size={28} className="mx-auto mb-3" style={{ color: 'var(--color-text-3)' }} />
                  <p className="text-sm font-medium" style={{ color: 'var(--color-text-2)' }}>No analysis yet</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--color-text-3)' }}>
                    Click "Run Analysis" to diagnose this payment failure
                  </p>
                </div>
              )}
            </section>

            {/* Guardrails */}
            {(guardrailResults || hasAIDecision) && (
              <section className="card fade-in-up" style={{ padding: 24, animationDelay: '180ms' }}>
                <SectionHeader
                  icon={<Shield size={15} style={{ color: 'var(--color-info)' }} />}
                  title="Safety Guardrails"
                  right={
                    guardrailResults ? (
                      <span
                        className="text-xs font-semibold px-2.5 py-1 rounded-full"
                        style={{
                          background: guardrailsPassed ? 'var(--color-success-bg)' : 'var(--color-danger-bg)',
                          color: guardrailsPassed ? 'var(--color-success)' : 'var(--color-danger)',
                          border: `1px solid ${guardrailsPassed ? 'var(--color-success-border)' : 'var(--color-danger-border)'}`,
                        }}
                      >
                        {guardrailsPassed ? '✓ All Passed' : '✗ Blocked'}
                      </span>
                    ) : undefined
                  }
                />
                {guardrailResults ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {guardrailResults.map((r) => <GuardrailRow key={r.id} result={r} />)}
                  </div>
                ) : (
                  <p className="text-sm" style={{ color: 'var(--color-text-3)' }}>
                    Guardrails will be checked automatically when you execute recovery.
                  </p>
                )}
              </section>
            )}

            {/* Recovery Result */}
            {result && (
              <section
                className="card fade-in-up"
                style={{ padding: 24, borderColor: result.recovered ? 'var(--color-success-border)' : 'var(--color-danger-border)', background: result.recovered ? 'var(--color-success-bg)' : 'var(--color-danger-bg)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  {result.recovered
                    ? <CheckCircle size={22} style={{ color: 'var(--color-success)' }} />
                    : <XCircle size={22} style={{ color: 'var(--color-danger)' }} />}
                  <div>
                    <div className="font-bold text-base" style={{ color: 'var(--color-text)' }}>
                      {result.recovered ? `${formatCurrency(result.amount)} Recovered` : 'Recovery Failed'}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--color-text-3)' }}>🧪 Simulated Recovery</div>
                  </div>
                </div>
                <p className="text-sm" style={{ color: 'var(--color-text-2)' }}>{result.message}</p>
              </section>
            )}

            {/* Error */}
            {error && (
              <div
                className="p-4 rounded-xl fade-in-up"
                style={{ background: 'var(--color-danger-bg)', border: '1px solid var(--color-danger-border)' }}
              >
                <p className="text-sm font-medium flex items-center gap-2" style={{ color: 'var(--color-danger)' }}>
                  <AlertTriangle size={15} /> {error}
                </p>
              </div>
            )}
          </div>

          {/* Right column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Execute Recovery CTA */}
            {!isComplete && (
              <section className="card fade-in-up" style={{ padding: 24 }}>
                <h2 style={{ fontWeight: 600, fontSize: 14, marginBottom: 4, color: 'var(--color-text)' }}>Execute Recovery</h2>
                <p style={{ fontSize: 12, marginBottom: 20, color: 'var(--color-text-3)' }}>
                  Guardrails are checked automatically before any action.
                </p>
                <button
                  onClick={handleExecute}
                  disabled={!canExecute || isExecuting || isAnalyzing}
                  className="btn-primary"
                  style={{ width: '100%' }}
                >
                  {isExecuting ? (
                    <>
                      <Zap size={14} className="pulse-dot" />
                      Executing…
                    </>
                  ) : !hasAIDecision ? (
                    'Run AI Analysis First'
                  ) : (
                    <>
                      <Zap size={14} />
                      Execute Recovery
                    </>
                  )}
                </button>
                <p style={{ fontSize: 12, textAlign: 'center', marginTop: 12, color: 'var(--color-text-3)' }}>
                  🧪 Test mode — no real transactions
                </p>
              </section>
            )}

            {/* Recovered summary */}
            {recoveryCase.status === 'recovered' && (
              <section className="card fade-in-up" style={{ padding: 24, textAlign: 'center', borderColor: 'var(--color-success-border)', background: 'var(--color-success-bg)' }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8, color: 'var(--color-success)' }}>
                  <TrendingUp size={24} />
                </div>
                <div className="text-3xl font-bold mb-0.5" style={{ color: 'var(--color-success)', letterSpacing: '-0.02em' }}>
                  {formatCurrency(recoveryCase.amount_recovered)}
                </div>
                <div className="text-sm font-medium" style={{ color: 'var(--color-success)' }}>Revenue Recovered</div>
                <div className="text-xs mt-1" style={{ color: 'var(--color-text-3)' }}>🧪 Simulated</div>
              </section>
            )}

            {/* Audit Trail */}
            <section className="card fade-in-up" style={{ padding: 24, animationDelay: '60ms' }}>
              <SectionHeader
                icon={<Activity size={15} style={{ color: 'var(--color-warning)' }} />}
                title="Audit Trail"
              />
              {auditEvents.length > 0 ? (
                <div>
                  {auditEvents.map((e, i) => (
                    <AuditRow key={e.id} event={e} isLast={i === auditEvents.length - 1} />
                  ))}
                </div>
              ) : (
                <div style={{ padding: '24px 0', textAlign: 'center', borderRadius: 12, background: 'var(--color-bg)' }}>
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8, color: 'var(--color-text-3)' }}>
                    <Clock size={22} />
                  </div>
                  <p style={{ fontSize: 14, color: 'var(--color-text-3)' }}>No events yet.</p>
                  <p style={{ fontSize: 12, marginTop: 2, color: 'var(--color-text-3)' }}>Run analysis to begin.</p>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}
