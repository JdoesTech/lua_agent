# CashFlow-Guardian-Hourly Job

## Exact Terminal Commands

```bash
# 1) Add direct Google Sheets API key + sheet IDs
echo "GOOGLE_SHEETS_API_KEY=your_new_api_key_here" >> .env
echo "GOOGLE_SHEETS_SPREADSHEET_ID=your_sheet_id_here" >> .env
echo "GOOGLE_SHEETS_RANGE=Transactions!A:L" >> .env

# 2) Build and validate
npm run build

# 3) Optional local run/test
lua chat

# 4) Deploy agent + jobs (includes cron job)
lua push all --force --auto-deploy

# 5) Optional: inspect jobs
lua jobs list
```

## Job Configuration Implemented

- Job name: `CashFlow-Guardian-Hourly`
- File: `src/jobs/CashFlowGuardianHourlyJob.ts`
- Schedule: cron `0 * * * *`
- Timezone: `Africa/Nairobi`
- Business-hours execution window: `07:00` to `22:00` EAT (outside window skips silently)
- Runtime behavior:
  - Reads live rows directly from Google Sheets API (`spreadsheets.values.get`)
  - Uses `GOOGLE_SHEETS_API_KEY` + `GOOGLE_SHEETS_SPREADSHEET_ID` + `GOOGLE_SHEETS_RANGE`
  - Validates header + rows before calling the model
  - Adds a preflight row preview into job metadata/log context
  - Produces risk/actions/calendar/ROI/audit payload + dashboard payload output
  - Explicitly avoids Google Drive / CSV-export workflow

## Manual Test (Under 10 Minutes)

1. Ensure `.env` contains `GOOGLE_SHEETS_API_KEY`, `GOOGLE_SHEETS_SPREADSHEET_ID`, and `GOOGLE_SHEETS_RANGE`.
2. Run `npm run build`.
3. Deploy with `lua push all --force --auto-deploy`.
4. Trigger and observe logs in Lua dashboard/CLI.
5. Confirm skip behavior by testing outside business hours or by temporarily changing the guard hour range.

## Demo Note

"Show the hourly job executing on live Google Sheet rows, the AI generating risk + ROI, and the follow-up meeting intent that is ready for Google Calendar and direct sheet audit logging."
