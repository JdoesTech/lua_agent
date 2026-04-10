# CashFlow Guardian App Outline

## 1. App Purpose

1. Monitor cashflow risk for SME, SACCO, and Microfinance scenarios.
2. Analyze local raw CSV transaction data.
3. Produce actionable recommendations with fiscal and HR ROI.
4. Prepare follow-up meeting actions for Google Calendar workflows.

## 2. Data Inputs

1. Primary dataset is a local CSV file.
2. Default file path: `data/mock/cashflow_guardian_mock.csv`.
3. Tool can also accept raw CSV text directly.
4. Required columns:
   - `Timestamp`
   - `Transaction_Type`
   - `Amount`
   - `Running_Balance`
   - `Entity_Type`
   - `Category`
   - `Group_ID/Member_ID`
   - `Notes`
   - `Agent_Flag`
   - `Agent_Action`
   - `Next_Action_Meeting_Link`
   - `ROI_Impact`

## 3. Core Processing Flow

1. Load CSV data (from default path or provided path).
2. Validate that CSV header and rows exist.
3. Pass raw CSV into the LLM for parsing and interpretation.
4. Detect entity context (`SME`, `SACCO`, `Microfinance`).
5. Evaluate key risk signals:
   - liquidity runway
   - burn trend
   - repayment performance
   - PAR/default pressure
6. Generate risk level and operational recommendations.
7. Generate ROI statements:
   - KES protected
   - hours saved for staff
8. Return audit-ready output fields for downstream logging.

## 4. Tool Responsibilities

1. `evaluate_cashflow_risk`
   - Reads local file or raw CSV text.
   - Returns preview, validation details, and LLM parsing directives.
   - Outputs structured context for risk/ROI decisioning.
2. `prepare_follow_up_meeting`
   - Builds meeting payload (title, description, timing).
   - Produces Sheet/audit-link update placeholders.
   - Produces alert templates for WhatsApp/Slack/Email messaging.

## 5. Scheduled Job Behavior

1. Job name: `CashFlow-Guardian-Hourly`.
2. Runs hourly on the hour in `Africa/Nairobi`.
3. Executes only during business hours (07:00-22:00 EAT).
4. Skips silently outside business hours.
5. Reads mock CSV source configured by `CASHFLOW_MOCK_DATA_PATH`.
6. Performs preflight preview and validation before LLM analysis.
7. Saves execution metadata (source, row count, preview, result snippet).

## 6. Expected Outputs Per Run

1. One-line risk headline.
2. Risk findings by entity context.
3. Recommended actions with urgency.
4. Calendar follow-up suggestions for high-risk cases.
5. ROI summary (fiscal + HR impact).
6. Audit payload suitable for appending to logs/store.




## 7. Demo/Operational Checklist

1. Confirm `.env` has:
   - `CASHFLOW_MOCK_DATA_PATH`
   - `CASHFLOW_MAX_CSV_CHARS`
2. Confirm mock CSV file exists at configured path.
3. Run `npm run build`.
4. Run `lua chat` to test tool behavior interactively.
5. Deploy with `lua push all --force --auto-deploy`.
6. Verify logs show successful parse, risk output, and ROI output.
