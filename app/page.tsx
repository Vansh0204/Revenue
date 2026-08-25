import { createServerClient } from '@/lib/supabase/client'
import type { RecoveryCase, DashboardMetrics } from '@/lib/types'
import DashboardClient from '@/components/dashboard/DashboardClient'

async function getDashboardData() {
  try {
    const db = createServerClient()

    const { data: cases } = await db
      .from('recovery_cases')
      .select('*, payment:payments(*, customer:customers(*))')
      .order('created_at', { ascending: false })

    const recoveryCases = (cases || []) as RecoveryCase[]

    const metrics: DashboardMetrics = {
      total_at_risk: recoveryCases.reduce((s, c) => s + c.amount_at_risk, 0),
      recoverable_amount: recoveryCases
        .filter((c) => c.recovery_probability && c.recovery_probability > 0.5)
        .reduce((s, c) => s + c.amount_at_risk, 0),
      total_recovered: recoveryCases.reduce((s, c) => s + c.amount_recovered, 0),
      recovery_rate:
        recoveryCases.length > 0
          ? recoveryCases.filter((c) => c.status === 'recovered').length / recoveryCases.length
          : 0,
      active_cases: recoveryCases.filter((c) =>
        ['pending', 'analyzing', 'in_progress'].includes(c.status)
      ).length,
      total_cases: recoveryCases.length,
    }

    return { cases: recoveryCases, metrics }
  } catch {
    // Env vars not set yet — return empty state for build
    return {
      cases: [],
      metrics: {
        total_at_risk: 0,
        recoverable_amount: 0,
        total_recovered: 0,
        recovery_rate: 0,
        active_cases: 0,
        total_cases: 0,
      },
    }
  }
}

export default async function DashboardPage() {
  const { cases, metrics } = await getDashboardData()
  return <DashboardClient cases={cases} metrics={metrics} />
}
