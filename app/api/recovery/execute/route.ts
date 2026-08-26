import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/client'
import { runGuardrails } from '@/lib/guardrails/engine'
import { executeMockRecovery } from '@/lib/razorpay/mock'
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

    if (!recoveryCase.recommended_action) {
      return NextResponse.json({ error: 'Run AI analysis first' }, { status: 400 })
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

    // Run guardrails
    const guardrailResult = runGuardrails(decision, payment, recoveryCase as RecoveryCase)

    if (!guardrailResult.passed) {
      // Create blocked action record
      await db.from('recovery_actions').insert({
        recovery_case_id,
        action_type: decision.recommended_action,
        status: 'blocked_by_guardrail',
        guardrail_result: guardrailResult.results,
        executed_at: new Date().toISOString(),
        result: { blocked_by: guardrailResult.blockedBy },
      })

      await db.from('audit_events').insert({
        recovery_case_id,
        event_type: 'guardrails_checked',
        description: `Action blocked by guardrail ${guardrailResult.blockedBy}`,
        metadata: { guardrail_result: guardrailResult },
        timestamp: new Date().toISOString(),
      })

      return NextResponse.json({
        success: false,
        blocked: true,
        blocked_by: guardrailResult.blockedBy,
        guardrail_result: guardrailResult,
      })
    }

    // Mark as in_progress
    await db
      .from('recovery_cases')
      .update({ status: 'in_progress', updated_at: new Date().toISOString() })
      .eq('id', recovery_case_id)

    // Execute mock recovery
    const mockResult = await executeMockRecovery(decision.recommended_action)

    // Create action record
    await db.from('recovery_actions').insert({
      recovery_case_id,
      action_type: decision.recommended_action,
      status: mockResult.success ? 'success' : 'failed',
      guardrail_result: guardrailResult.results,
      executed_at: new Date().toISOString(),
      result: mockResult,
    })

    // Update recovery case final status
    const newStatus = mockResult.success ? 'recovered' : 'failed'
    const amountRecovered = mockResult.success ? payment.amount : 0

    await db
      .from('recovery_cases')
      .update({
        status: newStatus,
        amount_recovered: amountRecovered,
        updated_at: new Date().toISOString(),
      })
      .eq('id', recovery_case_id)

    // Update payment retry count if retry action
    if (decision.recommended_action === 'retry_payment') {
      await db
        .from('payments')
        .update({
          retry_count: payment.retry_count + 1,
          status: mockResult.success ? 'success' : 'failed',
          updated_at: new Date().toISOString(),
        })
        .eq('id', payment.id)
    }

    // Log audit events
    await db.from('audit_events').insert([
      {
        recovery_case_id,
        event_type: 'guardrails_checked',
        description: `All ${guardrailResult.results.length} guardrail rules passed`,
        metadata: { guardrail_result: guardrailResult },
        timestamp: new Date().toISOString(),
      },
      {
        recovery_case_id,
        event_type: 'action_executed',
        description: `Executed: ${decision.recommended_action.replace('_', ' ')} — ${mockResult.message}`,
        metadata: { mock_result: mockResult },
        timestamp: new Date(Date.now() + 100).toISOString(),
      },
      {
        recovery_case_id,
        event_type: mockResult.success ? 'recovered' : 'failed',
        description: mockResult.success
          ? `₹${(payment.amount / 100).toLocaleString('en-IN')} recovered successfully (simulated)`
          : `Recovery attempt failed — ${mockResult.message}`,
        metadata: { amount_recovered: amountRecovered, transaction_id: mockResult.simulated_transaction_id },
        timestamp: new Date(Date.now() + 200).toISOString(),
      },
    ])

    return NextResponse.json({
      success: true,
      recovered: mockResult.success,
      amount_recovered: amountRecovered,
      mock_result: mockResult,
      guardrail_result: guardrailResult,
    })
  } catch (error) {
    console.error('[Recovery Execute] Error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Execution failed' },
      { status: 500 }
    )
  }
}
