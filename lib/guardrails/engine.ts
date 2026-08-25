import type { AIDecision, Payment, RecoveryCase, GuardrailResult } from '@/lib/types'

export interface GuardrailCheckResult {
  passed: boolean
  results: GuardrailResult[]
  blockedBy: string | null
}

const VALID_ACTIONS = [
  'retry_payment',
  'send_notification',
  'escalate_human',
  'write_off',
  'send_reminder',
]

const HIGH_VALUE_THRESHOLD = 500000 // ₹5,000 in paise

export function runGuardrails(
  decision: AIDecision,
  payment: Payment,
  existingCase: RecoveryCase
): GuardrailCheckResult {
  const results: GuardrailResult[] = []

  // G1 — Max retry limit
  const g1Passed = payment.retry_count < 2
  results.push({
    id: 'G1',
    label: 'Max retry limit (≤ 2 retries)',
    passed: g1Passed,
    reason: g1Passed
      ? `Retry count is ${payment.retry_count} — within limit`
      : `Retry count is ${payment.retry_count} — max 2 retries exceeded`,
  })

  // G2 — Only retry/act on failed or pending payments
  const g2Passed = payment.status === 'failed' || payment.status === 'pending'
  results.push({
    id: 'G2',
    label: 'Payment is in recoverable state',
    passed: g2Passed,
    reason: g2Passed
      ? `Payment status is '${payment.status}' — eligible for recovery`
      : `Payment status is '${payment.status}' — cannot recover`,
  })

  // G3 — No duplicate pending recovery (already in_progress)
  const g3Passed = existingCase.status !== 'in_progress'
  results.push({
    id: 'G3',
    label: 'No duplicate recovery in progress',
    passed: g3Passed,
    reason: g3Passed
      ? 'No active recovery in progress for this case'
      : 'A recovery action is already in progress — blocked to prevent duplicates',
  })

  // G4 — High-value transactions require human approval
  const isHighValue = payment.amount >= HIGH_VALUE_THRESHOLD
  const g4Passed =
    !isHighValue ||
    decision.recommended_action === 'escalate_human'
  results.push({
    id: 'G4',
    label: `High-value threshold (₹${(HIGH_VALUE_THRESHOLD / 100).toLocaleString('en-IN')})`,
    passed: g4Passed,
    reason: isHighValue
      ? g4Passed
        ? `High-value transaction (₹${(payment.amount / 100).toLocaleString('en-IN')}) — escalating to human review`
        : `High-value transaction (₹${(payment.amount / 100).toLocaleString('en-IN')}) — auto-action blocked, requires human approval`
      : `Amount ₹${(payment.amount / 100).toLocaleString('en-IN')} is below threshold — auto-recovery allowed`,
  })

  // G5 — Valid action from AI
  const g5Passed = VALID_ACTIONS.includes(decision.recommended_action)
  results.push({
    id: 'G5',
    label: 'Valid AI recommended action',
    passed: g5Passed,
    reason: g5Passed
      ? `'${decision.recommended_action}' is a recognized action`
      : `'${decision.recommended_action}' is not a valid action — blocked`,
  })

  // G6 — Minimum confidence threshold
  const g6Passed = decision.confidence >= 0.4
  results.push({
    id: 'G6',
    label: 'Minimum AI confidence (≥ 40%)',
    passed: g6Passed,
    reason: g6Passed
      ? `AI confidence is ${Math.round(decision.confidence * 100)}% — sufficient`
      : `AI confidence is ${Math.round(decision.confidence * 100)}% — too low to act`,
  })

  const failedRule = results.find((r) => !r.passed)
  const allPassed = !failedRule

  return {
    passed: allPassed,
    results,
    blockedBy: failedRule ? failedRule.id : null,
  }
}
