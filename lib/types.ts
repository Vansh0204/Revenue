// Core domain types for Revive — AI Revenue Recovery Agent

export type PaymentStatus = 'failed' | 'success' | 'pending'
export type PaymentType = 'one_time' | 'recurring'
export type FailureReason =
  | 'bank_failure'
  | 'insufficient_funds'
  | 'repeated_failure'
  | 'checkout_abandonment'
  | 'recurring_failure'
  | 'expired_card'
  | 'network_error'
  | 'unknown'

export type RecoveryCaseStatus =
  | 'pending'
  | 'analyzing'
  | 'in_progress'
  | 'recovered'
  | 'failed'
  | 'human_review'
  | 'written_off'

export type RecommendedAction =
  | 'retry_payment'
  | 'send_notification'
  | 'escalate_human'
  | 'write_off'
  | 'send_reminder'

export type ActionStatus = 'pending' | 'success' | 'failed' | 'blocked_by_guardrail'

export interface Customer {
  id: string
  name: string
  email: string
  payment_history_score: number
  created_at: string
}

export interface Payment {
  id: string
  customer_id: string
  amount: number // in paise
  status: PaymentStatus
  failure_reason: FailureReason | null
  payment_type: PaymentType
  retry_count: number
  razorpay_payment_id: string | null
  created_at: string
  updated_at: string
  // joined
  customer?: Customer
}

export interface RecoveryCase {
  id: string
  payment_id: string
  risk_score: number | null
  recovery_probability: number | null
  diagnosis: string | null
  recommended_action: RecommendedAction | null
  confidence: number | null
  ai_reason: string | null
  status: RecoveryCaseStatus
  amount_at_risk: number
  amount_recovered: number
  is_simulated: boolean
  created_at: string
  updated_at: string
  // joined
  payment?: Payment
  recovery_actions?: RecoveryAction[]
  audit_events?: AuditEvent[]
}

export interface GuardrailResult {
  id: string
  label: string
  passed: boolean
  reason: string
}

export interface RecoveryAction {
  id: string
  recovery_case_id: string
  action_type: RecommendedAction
  status: ActionStatus
  guardrail_result: GuardrailResult[] | null
  executed_at: string | null
  result: Record<string, unknown> | null
}

export interface AuditEvent {
  id: string
  recovery_case_id: string
  event_type:
    | 'case_created'
    | 'ai_analyzed'
    | 'guardrails_checked'
    | 'action_executed'
    | 'recovered'
    | 'failed'
    | 'human_review_required'
  description: string
  metadata: Record<string, unknown>
  timestamp: string
}

export interface AIDecision {
  risk_score: number
  recovery_probability: number
  diagnosis: string
  recommended_action: RecommendedAction
  confidence: number
  reason: string
}

export interface DashboardMetrics {
  total_at_risk: number
  recoverable_amount: number
  total_recovered: number
  recovery_rate: number
  active_cases: number
  total_cases: number
}
