# CashFlow Guardian - Prompt Implementation Pack

## 1) Exact Terminal Commands

```bash
# Add new Google Sheets API key and sheet targets
echo "GOOGLE_SHEETS_API_KEY=your_new_api_key_here" >> .env
echo "GOOGLE_SHEETS_SPREADSHEET_ID=your_spreadsheet_id_here" >> .env
echo "GOOGLE_SHEETS_RANGE=Transactions!A:L" >> .env

# Google Calendar is already connected; verify integrations
lua integrations list

# Build, test, and deploy
npm run build
lua chat
lua push all --force --auto-deploy
```

## 2) Updated .env Snippet

```env
# Priority order used by runtime: keychain > env > .env
GOOGLE_SHEETS_API_KEY=your_new_api_key_here
GOOGLE_SHEETS_SPREADSHEET_ID=your_spreadsheet_id_here
GOOGLE_SHEETS_RANGE=Transactions!A:L

# Existing integration
GOOGLE_CALENDAR_ENABLED=true
```

## 3) mcp.json Snippet

File: `~/.cursor/mcp.json`

```json
{
  "mcpServers": {
    "google-sheets": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-google-sheets"],
      "env": {
        "GOOGLE_SHEETS_API_KEY": "${GOOGLE_SHEETS_API_KEY}"
      }
    },
    "googlecalendar": {
      "command": "lua",
      "args": ["mcp", "serve", "googlecalendar"]
    }
  }
}
```

## 4) Full Agent System Prompt

See: `src/prompts/cashflowGuardianSystemPrompt.ts`

This prompt includes:
- SME/SACCO/Microfinance branching
- Liquidity, burn, repayment, default, and PAR checks
- Calendar scheduling rules and meeting-link logging
- ROI + HR impact formulas
- Audit append behavior (sheet writeback ready)
- Explicit dashboard payload requirement
- Explicit "no Google Drive / no CSV export" rule

## 5) Frontend Dashboard

See: `frontend/dashboard.html`

Includes:
- Liquidity gauge
- Risk alerts + heatmap cards + live status
- ROI summary cards
- Recent action feed
- Live data table from Sheet values
- `Run Evaluation Now` evaluation trigger
- Mobile-first Tailwind layout + Chart.js visuals
- Clean professional Nairobi-friendly design

## 6) Deployment & Test Steps (under 30 minutes)

1. Add the new `GOOGLE_SHEETS_API_KEY` and sheet IDs to `.env`.
2. Run `npm run build`, then `lua chat` for sandbox validation.
3. Deploy with `lua push all --force --auto-deploy`.
4. Trigger hourly job and verify direct sheet read.
5. Validate outputs in dashboard:
   - risk flags
   - recommended actions
   - ROI statements
   - live table rows
6. Create one follow-up event in Calendar and validate `Next_Action_Meeting_Link` writeback block.
7. Confirm no Google Drive / CSV export path is referenced.

## 7) 30-Second Demo Script

"This is CashFlow Guardian. It just loaded live rows directly from Google Sheets using the new API key and detected high SACCO repayment risk and a microfinance PAR breach. It auto-generated targeted interventions, quantified impact as KES protected, and reported hours saved for loan officers. Next, it checked Google Calendar availability and prepared a follow-up meeting link, plus a sheet writeback payload and dashboard-ready status. In one pass, we get financial protection, faster operations, and a full audit trail."

## Ship It

1. Update API keys in `.env`.
2. Confirm `GOOGLE_SHEETS_SPREADSHEET_ID` and `GOOGLE_SHEETS_RANGE` are correct.
3. Run `lua chat` once for sanity.
4. Deploy and demo from `frontend/dashboard.html`.
