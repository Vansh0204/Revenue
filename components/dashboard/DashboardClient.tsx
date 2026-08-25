'use client'

import Link from 'next/link'
import { TrendingDown, TrendingUp, Target, Activity, ArrowRight, BarChart3, AlertCircle, IndianRupee } from 'lucide-react'
import { formatCurrency, formatPercent, getStatusLabel, getActionLabel } from '@/lib/utils'
import type { RecoveryCase, DashboardMetrics } from '@/lib/types'

interface MetricCardProps {
  label: string
  value: string
  sub?: string
  icon: React.ReactNode
  iconBg: string
  iconColor: string
  accent: string
}

function MetricCard({ label, value, sub, icon, iconBg, iconColor, accent }: MetricCardProps) {
  return (
    <div
      className="card card-hover"
      style={{ borderTop: `3px solid ${accent}`, padding: '24px', position: 'relative', overflow: 'hidden' }}
    >
      <div
        style={{ width: 40, height: 40, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, background: iconBg, color: iconColor }}
      >
        {icon}
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, marginBottom: 4, color: 'var(--color-text)', letterSpacing: '-0.03em' }}>
        {value}
      </div>
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-2)' }}>{label}</div>
      {sub && <div style={{ fontSize: 11, marginTop: 4, color: 'var(--color-text-3)' }}>{sub}</div>}
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, { bg: string; color: string }> = {
    recovered:    { bg: '#bbf7d0', color: '#14532d' },
    failed:       { bg: '#fecaca', color: '#7f1d1d' },
    human_review: { bg: '#fde68a', color: '#78350f' },
    in_progress:  { bg: '#bfdbfe', color: '#1e3a5f' },
    analyzing:    { bg: '#bfdbfe', color: '#1e3a5f' },
    written_off:  { bg: '#e4e4e7', color: '#52525b' },
    pending:      { bg: '#ddd6fe', color: '#4c1d95' },
  }
  const s = styles[status] || styles.pending
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '3px 10px',
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: '0.01em',
        background: s.bg,
        color: s.color,
      }}
    >
      {getStatusLabel(status)}
    </span>
  )
}

function ProbabilityBar({ value }: { value: number }) {
  const pct = Math.round(value * 100)
  const color = value > 0.7 ? 'var(--color-success)' : value > 0.4 ? '#ca8a04' : 'var(--color-danger)'
  return (
    <div className="flex items-center gap-2">
      <div
        className="rounded-full overflow-hidden flex-shrink-0"
        style={{ width: 52, height: 6, background: 'var(--color-border)' }}
      >
        <div
          className="h-full rounded-full"
          style={{ width: `${pct}%`, background: color, transition: 'width 0.5s ease' }}
        />
      </div>
      <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--color-text-2)' }}>
        {pct}%
      </span>
    </div>
  )
}

interface Props {
  cases: RecoveryCase[]
  metrics: DashboardMetrics
}

export default function DashboardClient({ cases, metrics }: Props) {
  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg)' }}>
      {/* ── Header ── */}
      <header
        className="sticky top-0 z-50"
        style={{
          background: 'rgba(245,244,240,0.88)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1.5px solid var(--color-border)',
        }}
      >
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--color-brand)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
            >
              <BarChart3 size={15} color="white" />
            </div>
            <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: '-0.02em', color: 'var(--color-text)' }}>
              Revive
            </span>
            <span
              style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 6, background: 'var(--color-brand-light)', color: 'var(--color-brand)' }}
            >
              Revenue Recovery
            </span>
          </div>

          {/* Badges */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                padding: '5px 12px',
                borderRadius: 999,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'var(--color-success-bg)',
                color: 'var(--color-success)',
                border: '1px solid var(--color-success-border)',
              }}
            >
              <span
                className="pulse-dot"
                style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--color-success)', display: 'inline-block', flexShrink: 0 }}
              />
              Razorpay Test Mode
            </span>
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                padding: '5px 12px',
                borderRadius: 999,
                background: 'var(--color-warning-bg)',
                color: 'var(--color-warning)',
                border: '1px solid var(--color-warning-border)',
              }}
            >
              🧪 Simulated Data
            </span>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 32px' }}>
        {/* ── Title ── */}
        <div className="fade-in-up" style={{ marginBottom: 36 }}>
          <h1
            className="text-3xl font-bold mb-2"
            style={{ color: 'var(--color-text)', letterSpacing: '-0.03em' }}
          >
            Revenue Recovery Dashboard
          </h1>
          <p className="text-sm" style={{ color: 'var(--color-text-3)' }}>
            Detect, diagnose, and recover lost revenue — powered by Gemini AI
          </p>
        </div>

        {/* ── Metric Cards ── */}
        <div className="stagger-children" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 40 }}>
          <MetricCard
            label="Revenue at Risk"
            value={formatCurrency(metrics.total_at_risk)}
            sub={`${metrics.total_cases} total cases`}
            icon={<TrendingDown size={18} />}
            iconBg="#fef2f2"
            iconColor="#dc2626"
            accent="#dc2626"
          />
          <MetricCard
            label="Recoverable"
            value={formatCurrency(metrics.recoverable_amount)}
            sub="50%+ probability cases"
            icon={<Target size={18} />}
            iconBg="#fefce8"
            iconColor="#a16207"
            accent="#ca8a04"
          />
          <MetricCard
            label="Recovered"
            value={formatCurrency(metrics.total_recovered)}
            sub="All time"
            icon={<TrendingUp size={18} />}
            iconBg="#f0fdf4"
            iconColor="#15803d"
            accent="#16a34a"
          />
          <MetricCard
            label="Recovery Rate"
            value={formatPercent(metrics.recovery_rate)}
            sub={`${metrics.active_cases} active cases`}
            icon={<Activity size={18} />}
            iconBg="#eef2ff"
            iconColor="#4f46e5"
            accent="#4f46e5"
          />
        </div>

        {/* ── Cases Table ── */}
        <div className="card overflow-hidden fade-in-up" style={{ animationDelay: '220ms' }}>
          {/* Table Header */}
          <div
            style={{ padding: '20px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1.5px solid var(--color-border)' }}
          >
            <div>
              <h2
                className="font-bold text-base"
                style={{ color: 'var(--color-text)', letterSpacing: '-0.02em' }}
              >
                Recovery Cases
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-3)' }}>
                {cases.length} {cases.length === 1 ? 'case' : 'cases'} found
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--color-bg)', borderBottom: '1.5px solid var(--color-border)' }}>
                  {['Customer', 'Amount at Risk', 'Failure Reason', 'AI Recommendation', 'Recovery %', 'Status', ''].map((h) => (
                    <th
                      key={h}
                      style={{
                        textAlign: 'left',
                        padding: '10px 24px',
                        fontSize: 11,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.07em',
                        color: 'var(--color-text-3)',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cases.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '64px 24px', textAlign: 'center' }}>
                      <AlertCircle size={36} style={{ color: 'var(--color-text-3)', margin: '0 auto 12px' }} />
                      <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-2)', marginBottom: 4 }}>
                        No recovery cases yet
                      </p>
                      <p style={{ fontSize: 12, color: 'var(--color-text-3)' }}>
                        Cases will appear here once payments are ingested
                      </p>
                    </td>
                  </tr>
                ) : (
                  cases.map((c, i) => (
                    <tr
                      key={c.id}
                      className="group"
                      style={{
                        borderBottom: i < cases.length - 1 ? '1px solid var(--color-border)' : 'none',
                        transition: 'background 0.1s',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-bg)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      {/* Customer */}
                      <td style={{ padding: '16px 24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div
                            style={{
                              width: 34,
                              height: 34,
                              borderRadius: '50%',
                              background: 'var(--color-brand-light)',
                              color: 'var(--color-brand)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: 13,
                              fontWeight: 700,
                              flexShrink: 0,
                            }}
                          >
                            {((c.payment as any)?.customer?.name || 'U').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)' }}>
                              {(c.payment as any)?.customer?.name || 'Unknown'}
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--color-text-3)', marginTop: 1 }}>
                              {(c.payment as any)?.customer?.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      {/* Amount */}
                      <td style={{ padding: '16px 24px' }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text)', letterSpacing: '-0.01em' }}>
                          {formatCurrency(c.amount_at_risk)}
                        </span>
                      </td>
                      {/* Failure Reason */}
                      <td style={{ padding: '16px 24px' }}>
                        <span style={{ fontSize: 13, color: 'var(--color-text-2)', textTransform: 'capitalize' }}>
                          {(c.payment as any)?.failure_reason?.replace(/_/g, ' ') || '—'}
                        </span>
                      </td>
                      {/* AI Recommendation */}
                      <td style={{ padding: '16px 24px' }}>
                        <span style={{ fontSize: 13, color: 'var(--color-text-2)' }}>
                          {c.recommended_action
                            ? getActionLabel(c.recommended_action)
                            : <span style={{ color: 'var(--color-text-3)' }}>Not analyzed</span>
                          }
                        </span>
                      </td>
                      {/* Recovery % */}
                      <td style={{ padding: '16px 24px' }}>
                        {c.recovery_probability !== null
                          ? <ProbabilityBar value={c.recovery_probability} />
                          : <span style={{ fontSize: 13, color: 'var(--color-text-3)' }}>—</span>
                        }
                      </td>
                      {/* Status */}
                      <td style={{ padding: '16px 24px' }}>
                        <StatusBadge status={c.status} />
                      </td>
                      {/* Action */}
                      <td style={{ padding: '16px 24px' }}>
                        <Link
                          href={`/cases/${c.id}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: 12,
                            fontWeight: 600,
                            padding: '6px 12px',
                            borderRadius: 8,
                            background: 'var(--color-brand-light)',
                            color: 'var(--color-brand)',
                            textDecoration: 'none',
                          }}
                        >
                          View <ArrowRight size={11} />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}
