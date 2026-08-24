-- Revive — Synthetic Seed Data
-- Run AFTER schema.sql in Supabase SQL Editor

-- =====================
-- CUSTOMERS
-- =====================
insert into customers (id, name, email, payment_history_score) values
  ('11111111-0000-0000-0000-000000000001', 'Priya Sharma', 'priya@example.com', 92),
  ('11111111-0000-0000-0000-000000000002', 'Rahul Mehta', 'rahul@example.com', 34),
  ('11111111-0000-0000-0000-000000000003', 'Ananya Singh', 'ananya@example.com', 78),
  ('11111111-0000-0000-0000-000000000004', 'Vikram Nair', 'vikram@example.com', 88),
  ('11111111-0000-0000-0000-000000000005', 'Sneha Patel', 'sneha@example.com', 55),
  ('11111111-0000-0000-0000-000000000006', 'Arjun Khanna', 'arjun@example.com', 95),
  ('11111111-0000-0000-0000-000000000007', 'Meera Joshi', 'meera@example.com', 71),
  ('11111111-0000-0000-0000-000000000008', 'Dev Kapoor', 'dev@example.com', 83)
on conflict (id) do nothing;

-- =====================
-- PAYMENTS
-- =====================
insert into payments (id, customer_id, amount, status, failure_reason, payment_type, retry_count, razorpay_payment_id) values
  -- Case 1: Temp bank failure (high recovery probability)
  ('22222222-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000001', 499900, 'failed', 'bank_failure', 'one_time', 0, 'rzp_test_pay_001'),
  -- Case 2: Insufficient funds
  ('22222222-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000002', 250000, 'failed', 'insufficient_funds', 'one_time', 1, 'rzp_test_pay_002'),
  -- Case 3: Repeated failure (3 retries — should suggest write_off)
  ('22222222-0000-0000-0000-000000000003', '11111111-0000-0000-0000-000000000003', 120000, 'failed', 'repeated_failure', 'one_time', 2, 'rzp_test_pay_003'),
  -- Case 4: Checkout abandonment
  ('22222222-0000-0000-0000-000000000004', '11111111-0000-0000-0000-000000000004', 800000, 'pending', 'checkout_abandonment', 'one_time', 0, 'rzp_test_pay_004'),
  -- Case 5: Recurring payment failure
  ('22222222-0000-0000-0000-000000000005', '11111111-0000-0000-0000-000000000005', 49900, 'failed', 'recurring_failure', 'recurring', 1, 'rzp_test_pay_005'),
  -- Case 6: Already recovered (success)
  ('22222222-0000-0000-0000-000000000006', '11111111-0000-0000-0000-000000000006', 320000, 'success', 'bank_failure', 'one_time', 1, 'rzp_test_pay_006'),
  -- Case 7: Failed recovery
  ('22222222-0000-0000-0000-000000000007', '11111111-0000-0000-0000-000000000007', 75000, 'failed', 'insufficient_funds', 'one_time', 2, 'rzp_test_pay_007'),
  -- Case 8: High-value — human review
  ('22222222-0000-0000-0000-000000000008', '11111111-0000-0000-0000-000000000008', 7500000, 'failed', 'bank_failure', 'one_time', 0, 'rzp_test_pay_008')
on conflict (id) do nothing;

-- =====================
-- RECOVERY CASES
-- =====================
insert into recovery_cases (id, payment_id, risk_score, recovery_probability, diagnosis, recommended_action, confidence, ai_reason, status, amount_at_risk, amount_recovered, is_simulated) values
  -- Case 1: Pending analysis (main demo case)
  ('33333333-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', null, null, null, null, null, null, 'pending', 499900, 0, true),
  -- Case 2: Analyzed — insufficient funds
  ('33333333-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000002', 62, 0.45, 'Insufficient funds — customer may need payment schedule', 'send_notification', 0.45, 'Low funds detected. Notifying customer is safer than retry.', 'in_progress', 250000, 0, true),
  -- Case 3: Analyzed — write off
  ('33333333-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000003', 85, 0.15, 'Repeated failure after 2 retries — low recovery probability', 'write_off', 0.82, 'Max retries reached. Writing off recommended.', 'written_off', 120000, 0, true),
  -- Case 4: Checkout abandonment — reminder
  ('33333333-0000-0000-0000-000000000004', '22222222-0000-0000-0000-000000000004', 55, 0.60, 'Checkout abandoned — customer left mid-payment', 'send_reminder', 0.60, 'Customer with good history abandoned checkout. A gentle reminder may recover.', 'in_progress', 800000, 0, true),
  -- Case 5: Recurring payment failure
  ('33333333-0000-0000-0000-000000000005', '22222222-0000-0000-0000-000000000005', 72, 0.85, 'Recurring payment failed — likely temporary issue', 'retry_payment', 0.85, 'Recurring payments usually recover well on retry.', 'in_progress', 49900, 0, true),
  -- Case 6: Already recovered
  ('33333333-0000-0000-0000-000000000006', '22222222-0000-0000-0000-000000000006', 78, 0.88, 'Temporary bank failure — retry succeeded', 'retry_payment', 0.88, 'Strong payment history. Retry was appropriate.', 'recovered', 320000, 320000, true),
  -- Case 7: Failed recovery
  ('33333333-0000-0000-0000-000000000007', '22222222-0000-0000-0000-000000000007', 68, 0.40, 'Insufficient funds — recovery attempt failed', 'send_notification', 0.40, 'Funds not available. Recovery failed after notification.', 'failed', 75000, 0, true),
  -- Case 8: High-value — human review
  ('33333333-0000-0000-0000-000000000008', '22222222-0000-0000-0000-000000000008', 91, 0.87, 'Temporary bank failure on high-value transaction', 'escalate_human', 0.87, 'Amount exceeds auto-recovery threshold. Human approval required.', 'human_review', 7500000, 0, true)
on conflict (id) do nothing;

-- =====================
-- AUDIT EVENTS (for pre-analyzed cases)
-- =====================
insert into audit_events (recovery_case_id, event_type, description, metadata, timestamp) values
  -- Case 6 events (recovered)
  ('33333333-0000-0000-0000-000000000006', 'case_created', 'Recovery case created for failed payment of ₹3,200', '{"amount": 320000}', now() - interval '2 days'),
  ('33333333-0000-0000-0000-000000000006', 'ai_analyzed', 'Gemini AI diagnosed temporary bank failure with 88% recovery probability', '{"risk_score": 78, "confidence": 0.88}', now() - interval '2 days' + interval '1 minute'),
  ('33333333-0000-0000-0000-000000000006', 'guardrails_checked', 'All 6 guardrail rules passed', '{"passed": 6, "failed": 0}', now() - interval '2 days' + interval '2 minutes'),
  ('33333333-0000-0000-0000-000000000006', 'action_executed', 'Retry payment executed in test mode', '{"action": "retry_payment"}', now() - interval '2 days' + interval '3 minutes'),
  ('33333333-0000-0000-0000-000000000006', 'recovered', '₹3,200 recovered successfully (simulated)', '{"amount_recovered": 320000}', now() - interval '2 days' + interval '4 minutes'),
  -- Case 7 events (failed)
  ('33333333-0000-0000-0000-000000000007', 'case_created', 'Recovery case created for failed payment of ₹750', '{"amount": 75000}', now() - interval '1 day'),
  ('33333333-0000-0000-0000-000000000007', 'ai_analyzed', 'Gemini AI diagnosed insufficient funds with 40% recovery probability', '{"risk_score": 68, "confidence": 0.40}', now() - interval '1 day' + interval '1 minute'),
  ('33333333-0000-0000-0000-000000000007', 'action_executed', 'Notification sent to customer', '{"action": "send_notification"}', now() - interval '1 day' + interval '5 minutes'),
  ('33333333-0000-0000-0000-000000000007', 'failed', 'Recovery failed — customer did not respond', '{"reason": "no_response"}', now() - interval '20 hours'),
  -- Case 8 events (human review)
  ('33333333-0000-0000-0000-000000000008', 'case_created', 'Recovery case created for failed payment of ₹75,000', '{"amount": 7500000}', now() - interval '3 hours'),
  ('33333333-0000-0000-0000-000000000008', 'ai_analyzed', 'Gemini AI diagnosed temporary bank failure with 87% recovery probability', '{"risk_score": 91, "confidence": 0.87}', now() - interval '2 hours' - interval '50 minutes'),
  ('33333333-0000-0000-0000-000000000008', 'human_review_required', 'Guardrail G4 triggered: High-value transaction requires human approval (₹75,000 > ₹5,000)', '{"guardrail": "G4", "amount": 7500000}', now() - interval '2 hours' - interval '49 minutes');
