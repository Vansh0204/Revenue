import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/client'
import { runGuardrails } from '@/lib/guardrails/engine'
import type { AIDecision, Payment, RecoveryCase } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const { recovery_case_id } = await request.json()

    if (!recovery_case_id) {
      return NextResponse.json({ error: 'recovery_case_id is required' }, { status: 400 })
    }

    const db = createServerClient()

    const { data: recoveryCase, error } = await db
      .from('recovery_cases')
      .select('*, payment:payments(*)')
      .eq('id', recovery_case_id)
      .single()

    if (error || !recoveryCase) {
      return NextResponse.json({ error: 'Recovery case not found' }, { status: 404 })
    }

    const payment = recoveryCase.payment as Payment
    const decision: AIDecision = {
      risk_score: recoveryCase.risk_score,
      recovery_probability: recoveryCase.recovery_probability,
      diagnosis: recoveryCase.diagnosis,
      recommended_action: recoveryCase.recommended_action,
      confidence: recoveryCase.confidence,
      reason: recoveryCase.ai_reason,
    }

    const guardrailResult = runGuardrails(decision, payment, recoveryCase as RecoveryCase)

    // Log guardrail check
    await db.from('audit_events').insert({
      recovery_case_id,
      event_type: 'guardrails_checked',
      description: guardrailResult.passed
        ? `All ${guardrailResult.results.length} guardrail rules passed`
        : `Guardrail ${guardrailResult.blockedBy} blocked recovery action`,
      metadata: { guardrail_result: guardrailResult },
      timestamp: new Date().toISOString(),
    })

    return NextResponse.json({ success: true, guardrail_result: guardrailResult })
  } catch (error) {
    console.error('[Guardrails Check] Error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Guardrail check failed' },
      { status: 500 }
    )
  }
}
