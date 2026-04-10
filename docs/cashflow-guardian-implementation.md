# CashFlow Guardian - Prompt Implementation Pack

## 1) Exact Terminal Commands

```bash
# Google Calendar is already connected; verify permissions
lua integrations list

# Build, test, and deploy
npm run build
lua chat
lua push all --force --auto-deploy
```

## 2) mcp.json Snippet

File: `~/.cursor/mcp.json`

```json
{
  "mcpServers": {
    "googlecalendar": {
      "command": "lua",
      "args": ["mcp", "serve", "googlecalendar"]
    }
  }
}
```

## 3) Full Agent System Prompt

See: `src/prompts/cashflowGuardianSystemPrompt.ts`

This prompt includes:
- SME/SACCO/Microfinance branching
- Liquidity, burn, repayment, default, and PAR checks
- Calendar scheduling rules and meeting-link logging
- ROI + HR impact formulas
- Audit append behavior

## 4) Mock CSV Template

### Column List

`Timestamp,Transaction_Type,Amount,Running_Balance,Entity_Type,Category,Group_ID/Member_ID,Notes,Agent_Flag,Agent_Action,Next_Action_Meeting_Link,ROI_Impact`

### 20 Sample Rows (CSV, generated from scratch)

```csv
Timestamp,Transaction_Type,Amount,Running_Balance,Entity_Type,Category,Group_ID/Member_ID,Notes,Agent_Flag,Agent_Action,Next_Action_Meeting_Link,ROI_Impact
2026-04-10T07:55:00+03:00,Deposit,210500,210500,SME,Sales,SME-KIBANDA-01,Weekend wholesale settlement,LOW,Monitor only,,KES 0 protected
2026-04-10T11:20:00+03:00,Withdrawal,64000,146500,SME,Inventory,SME-KIBANDA-01,Flour and edible oil procurement,LOW,Monitor only,,KES 0 protected
2026-04-10T16:05:00+03:00,Withdrawal,38500,108000,SME,Operations,SME-KIBANDA-01,Delivery van maintenance,MEDIUM,Reduce non-core transport trips,,KES 8500 leakage prevented
2026-04-11T09:10:00+03:00,Deposit,27500,135500,SME,Receivables,SME-KIBANDA-01,Invoice INV-781 part payment,MEDIUM,Follow up remaining invoice balance,,KES 11000 recovered
2026-04-11T13:30:00+03:00,Collection,98000,98000,SACCO,Member Savings,SACCO-G14,Weekly table banking deposits,LOW,Monitor consistency,,KES 0 protected
2026-04-11T15:15:00+03:00,Disbursement,62000,36000,SACCO,Loan Disbursement,SACCO-G14,School-fee emergency lending,HIGH,Pause new disbursements for G14,https://meet.google.com/sac-g14-risk,KES 24000 protected
2026-04-12T08:40:00+03:00,Repayment,14500,50500,SACCO,Loan Repayment,SACCO-M233,Late partial repayment,HIGH,Send member reminder and payment plan,,KES 6200 recovered
2026-04-12T14:05:00+03:00,Repayment,11750,62250,SACCO,Loan Repayment,SACCO-M119,On-time installment,MEDIUM,Maintain reminder cadence,,KES 4800 recovered
2026-04-13T09:25:00+03:00,Disbursement,95000,-32750,Microfinance,Branch Loan,MF-NORTH,High-risk agriculture loans batch,CRITICAL,Pause branch-level disbursements,https://meet.google.com/mf-north-hold,KES 41000 protected
2026-04-13T16:30:00+03:00,Repayment,25400,-7350,Microfinance,Loan Repayment,MF-NORTH-C024,Recovery from overdue borrower,CRITICAL,Escalate top delinquent book,,KES 15400 recovered
2026-04-14T08:05:00+03:00,Withdrawal,33200,-40550,SME,Payroll,SME-KIBANDA-01,Monthly payroll pressure,CRITICAL,Freeze discretionary spend 7 days,https://meet.google.com/sme-runway-call,KES 29000 protected
2026-04-14T12:45:00+03:00,Deposit,56800,16250,SME,Receivables,SME-KIBANDA-01,Two overdue invoices cleared,HIGH,Update receivables priority list,,KES 35500 recovered
2026-04-15T09:00:00+03:00,Collection,41700,57950,SACCO,Group Collection,SACCO-G03,Collection below expected baseline,HIGH,Schedule treasurer escalation,https://meet.google.com/sacco-g03-escalation,KES 13200 protected
2026-04-15T11:35:00+03:00,Repayment,8400,66350,SACCO,Loan Repayment,SACCO-M801,Missed prior cycle then partial pay,HIGH,Second reminder via WhatsApp,,KES 3900 recovered
2026-04-15T17:10:00+03:00,Disbursement,28500,37850,Microfinance,Loan Disbursement,MF-EAST,Controlled pilot disbursement,MEDIUM,Maintain PAR watchlist,,KES 6700 protected
2026-04-16T10:20:00+03:00,Repayment,19900,57750,Microfinance,Loan Repayment,MF-EAST-C778,Repayment improvement trend,MEDIUM,Continue targeted nudges,,KES 9200 recovered
2026-04-16T13:55:00+03:00,Withdrawal,14600,43150,SME,Utilities,SME-KIBANDA-01,Power and cold storage costs,MEDIUM,Re-negotiate utility plan,,KES 4200 leakage avoided
2026-04-16T17:40:00+03:00,Deposit,48650,91800,SME,Sales,SME-KIBANDA-01,Strong end-day till collection,MEDIUM,Keep essential procurement only,,KES 14500 protected
2026-04-17T10:45:00+03:00,Collection,30100,121900,SACCO,Member Savings,SACCO-G08,Savings rebound after reminders,MEDIUM,Sustain weekly prompts,,KES 5100 protected
2026-04-17T15:05:00+03:00,Repayment,26750,148650,Microfinance,Loan Repayment,MF-NORTH-C311,Recovered high-risk account,HIGH,Close loop and refresh PAR tracker,https://meet.google.com/mf-par-review,KES 17800 recovered
```

## 5) Frontend Dashboard

See: `frontend/dashboard.html`

Includes:
- Liquidity gauge
- Risk alerts + heatmap cards
- ROI summary cards
- Recent action feed
- `Run Evaluation Now` interactive simulation
- Mobile-first Tailwind layout + Chart.js visuals

## 6) Deployment & Test Steps (under 30 minutes)

1. Ensure `data/mock/cashflow_guardian_mock.csv` exists and matches the template columns.
2. Set `CASHFLOW_MOCK_DATA_PATH=data/mock/cashflow_guardian_mock.csv` in `.env`.
3. Run `npm run build`, then `lua chat` for sandbox validation.
4. Trigger tool/job test and validate.
   - Tool path defaults to `data/mock/cashflow_guardian_mock.csv`.
   - You can pass either:
     - `filePath: "data/mock/cashflow_guardian_mock.csv"` (project-relative), or
     - `filePath: "C:/Users/PC/Desktop/dev/lua_agent/data/mock/cashflow_guardian_mock.csv"` (absolute).
5. Validate outputs:
   - risk flags
   - recommended actions
   - ROI statements
6. Create one follow-up event in Calendar and validate meeting-link output.
7. Deploy with `lua push all --force --auto-deploy`.

## 7) 30-Second Demo Script

"This is CashFlow Guardian. It just loaded our local mock transaction CSV and detected high SACCO repayment risk and a microfinance PAR breach. It auto-generated targeted interventions, quantified impact as KES protected, and reported hours saved for loan officers. Next, it checked Google Calendar availability and prepared a follow-up meeting link. In one pass, we get financial protection, faster operations, and a full audit trail."

## Ship It

1. Update API keys in `.env`.
2. Confirm `CASHFLOW_MOCK_DATA_PATH` points to the mock CSV file.
3. Run `lua chat` once for sanity.
4. Deploy and demo from `frontend/dashboard.html`.
