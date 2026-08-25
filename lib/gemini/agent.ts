import { GoogleGenerativeAI } from '@google/generative-ai'
import { z } from 'zod'
import type { AIDecision, Payment, Customer } from '@/lib/types'

const AIDecisionSchema = z.object({
  risk_score: z.number().int().min(0).max(100),
  recovery_probability: z.number().min(0).max(1),
  diagnosis: z.string(),
  recommended_action: z.enum([
    'retry_payment',
    'send_notification',
    'escalate_human',
    'write_off',
    'send_reminder',
  ]),
  confidence: z.number().min(0).max(1),
  reason: z.string(),
})

const SYSTEM_PROMPT = `You are an AI Revenue Recovery Agent for a payment platform.

Your job is to analyze failed payment events and provide structured recovery decisions.

You must return ONLY valid JSON matching this exact schema:
{
  "risk_score": integer 0-100 (how severe is the revenue risk),
  "recovery_probability": float 0.0-1.0 (probability of successful recovery),
  "diagnosis": string (concise diagnosis of what went wrong),
  "recommended_action": one of ["retry_payment", "send_notification", "escalate_human", "write_off", "send_reminder"],
  "confidence": float 0.0-1.0 (your confidence in this recommendation),
  "reason": string (brief explanation of your reasoning)
}

Guidelines:
- retry_payment: use when failure is temporary (bank issues, network errors)
- send_notification: use when customer action is needed (insufficient funds, expired card)
- escalate_human: use when amount is very high OR situation is complex
- write_off: use when recovery is very unlikely (repeated failures, very low score)
- send_reminder: use for checkout abandonment cases
- Higher payment_history_score = better chance of recovery
- recurring_failure type payments usually recover well on retry
- Never recommend retry if retry_count >= 2`

export async function analyzePayment(
  payment: Payment & { customer: Customer }
): Promise<AIDecision> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.2, // Low temp for consistent, reliable decisions
    },
    systemInstruction: SYSTEM_PROMPT,
  })

  const amountInRupees = (payment.amount / 100).toFixed(2)
  const userPrompt = `Analyze this failed payment and provide a recovery decision:

Payment ID: ${payment.razorpay_payment_id || payment.id}
Amount: ₹${amountInRupees}
Status: ${payment.status}
Failure Reason: ${payment.failure_reason || 'unknown'}
Payment Type: ${payment.payment_type}
Retry Count: ${payment.retry_count}

Customer:
- Name: ${payment.customer.name}
- Payment History Score: ${payment.customer.payment_history_score}/100
- Email: ${payment.customer.email}

Provide your recovery decision as JSON.`

  const result = await model.generateContent(userPrompt)
  const text = result.response.text()

  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error(`Gemini returned invalid JSON: ${text.slice(0, 200)}`)
  }

  const validated = AIDecisionSchema.safeParse(parsed)
  if (!validated.success) {
    throw new Error(`AI decision failed schema validation: ${validated.error.message}`)
  }

  return validated.data
}
