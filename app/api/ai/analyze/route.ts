import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/client'
import { analyzePayment } from '@/lib/gemini/agent'
import type { Payment, Customer, RecoveryCase } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const { recovery_case_id } = await request.json()

    if (!recovery_case_id) {
      return NextResponse.json({ error: 'recovery_case_id is required' }, { status: 400 })
    }

    const db = createServerClient()

    // Fetch recovery case with payment + customer
    const { data: recoveryCase, error: caseError } = await db
      .from('recovery_cases')
      .select('*, payment:payments(*, customer:customers(*))')
      .eq('id', recovery_case_id)
      .single()

    if (caseError || !recoveryCase) {
      return NextResponse.json({ error: 'Recovery case not found' }, { status: 404 })
    }

    const payment = recoveryCase.payment as Payment & { customer: Customer }

    // Mark case as analyzing
    await db
      .from('recovery_cases')
      .update({ status: 'analyzing', updated_at: new Date().toISOString() })
      .eq('id', recovery_case_id)

    // Run Gemini AI analysis
    const decision = await analyzePayment(payment)

    // Update recovery case with AI decision
    const { error: updateError } = await db
      .from('recovery_cases')
      .update({
        risk_score: decision.risk_score,
        recovery_probability: decision.recovery_probability,
        diagnosis: decision.diagnosis,
        recommended_action: decision.recommended_action,
        confidence: decision.confidence,
        ai_reason: decision.reason,
        status: 'pending',
        updated_at: new Date().toISOString(),
      })
      .eq('id', recovery_case_id)

    if (updateError) throw updateError

    // Log audit event
    await db.from('audit_events').insert({
      recovery_case_id,
      event_type: 'ai_analyzed',
      description: `Gemini AI diagnosed: "${decision.diagnosis}" with ${Math.round(decision.recovery_probability * 100)}% recovery probability`,
      metadata: { decision },
      timestamp: new Date().toISOString(),
    })

    return NextResponse.json({ success: true, decision })
  } catch (error) {
    console.error('[AI Analyze] Error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Analysis failed' },
      { status: 500 }
    )
  }
}
