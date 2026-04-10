# CashFlow-Guardian-Hourly Job

## Exact Terminal Commands

```bash
# Build and validate locally
npm run build

# Optional local run/test
lua chat

# Deploy agent + jobs
lua push all --force --auto-deploy

# (Optional) Inspect jobs
lua jobs list
```

## Job Configuration Implemented

- Job name: `CashFlow-Guardian-Hourly`
- File: `src/jobs/CashFlowGuardianHourlyJob.ts`
- Schedule: cron `0 * * * *`
- Timezone: `Africa/Nairobi`
- Business-hours execution window: `07:00` to `22:00` EAT (outside window skips silently)
- Runtime behavior:
  - Uses local mock CSV only from `CASHFLOW_MOCK_DATA_PATH`
  - Validates CSV header/rows before calling the model
  - Adds a preflight preview (first 6 CSV lines) into job metadata/log context
  - Limits prompt payload using `CASHFLOW_MAX_CSV_CHARS`
  - Runs LLM parsing/evaluation prompt
  - Produces risk/actions/calendar/ROI/audit payload output

## Manual Test (Under 10 Minutes)

1. Ensure `CASHFLOW_MOCK_DATA_PATH=data/mock/cashflow_guardian_mock.csv` in `.env`.
2. Run `npm run build`.
3. Deploy with `lua push all --force --auto-deploy`.
4. Trigger and observe logs in Lua dashboard/CLI.
5. Confirm skip behavior by testing outside business hours or by temporarily changing the guard hour range.

## Demo Note

"Show the hourly job executing on mock CSV, the AI generating risk + ROI, and the follow-up meeting intent that is ready for Google Calendar and audit logging."
