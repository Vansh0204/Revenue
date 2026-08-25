import type { RecommendedAction } from '@/lib/types'

export interface MockRecoveryResult {
  success: boolean
  message: string
  simulated_transaction_id: string
  action_taken: RecommendedAction
}

// Simulated success rates by action type
const SUCCESS_RATES: Record<RecommendedAction, number> = {
  retry_payment: 0.82,
  send_notification: 0.45,
  escalate_human: 1.0, // always "succeeds" (escalated = success)
  write_off: 1.0, // always "succeeds" (written off = decision made)
  send_reminder: 0.60,
}

const ACTION_MESSAGES: Record<RecommendedAction, { success: string; failure: string }> = {
  retry_payment: {
    success: 'Payment retry succeeded in test mode. Funds captured.',
    failure: 'Payment retry failed. Bank declined again.',
  },
  send_notification: {
    success: 'Customer notification sent. Customer acknowledged.',
    failure: 'Customer notification sent but no response received.',
  },
  escalate_human: {
    success: 'Case escalated to human review team. Awaiting approval.',
    failure: 'Escalation failed — team unavailable.',
  },
  write_off: {
    success: 'Payment written off. Case closed.',
    failure: 'Write-off process encountered an error.',
  },
  send_reminder: {
    success: 'Checkout reminder sent. Customer returned to complete payment.',
    failure: 'Reminder sent but customer did not return.',
  },
}

function generateMockTransactionId(): string {
  return `rzp_test_mock_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

export async function executeMockRecovery(
  action: RecommendedAction
): Promise<MockRecoveryResult> {
  // Simulate realistic network delay
  await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 400))

  const successRate = SUCCESS_RATES[action]
  const success = Math.random() < successRate

  return {
    success,
    message: success ? ACTION_MESSAGES[action].success : ACTION_MESSAGES[action].failure,
    simulated_transaction_id: generateMockTransactionId(),
    action_taken: action,
  }
}
