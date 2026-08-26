import { createServerClient } from '@/lib/supabase/client'
import { notFound } from 'next/navigation'
import type { RecoveryCase } from '@/lib/types'
import RecoveryCaseClient from '@/components/recovery/RecoveryCaseClient'

interface Props {
  params: Promise<{ id: string }>
}

export default async function RecoveryCasePage({ params }: Props) {
  const { id } = await params

  let recoveryCase: RecoveryCase | null = null

  try {
    const db = createServerClient()
    const { data, error } = await db
      .from('recovery_cases')
      .select('*, payment:payments(*, customer:customers(*)), recovery_actions(*), audit_events(*)')
      .eq('id', id)
      .order('timestamp', { referencedTable: 'audit_events', ascending: true })
      .single()

    if (error || !data) notFound()
    recoveryCase = data as RecoveryCase
  } catch {
    notFound()
  }

  if (!recoveryCase) notFound()

  return <RecoveryCaseClient recoveryCase={recoveryCase} />
}

