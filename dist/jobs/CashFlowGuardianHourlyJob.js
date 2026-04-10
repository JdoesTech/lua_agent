import { LuaJob, AI } from "lua-cli";
const DEFAULT_SHEET_RANGE = "Transactions!A:L";
const DEFAULT_MAX_ROWS = 500;
async function fetchSheetRows() {
    const apiKey = process.env.GOOGLE_SHEETS_API_KEY?.trim();
    const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim();
    const sheetRange = process.env.GOOGLE_SHEETS_RANGE?.trim() || DEFAULT_SHEET_RANGE;
    const maxRows = Number(process.env.CASHFLOW_MAX_SHEET_ROWS ?? DEFAULT_MAX_ROWS);
    if (!apiKey)
        throw new Error("Missing GOOGLE_SHEETS_API_KEY for direct Google Sheets read/write access.");
    if (!spreadsheetId)
        throw new Error("Missing GOOGLE_SHEETS_SPREADSHEET_ID.");
    const encodedRange = encodeURIComponent(sheetRange);
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodedRange}?key=${encodeURIComponent(apiKey)}&majorDimension=ROWS`;
    const response = await fetch(url);
    if (!response.ok) {
        const responseBody = await response.text();
        throw new Error(`Google Sheets read failed (${response.status}): ${responseBody}`);
    }
    const payload = (await response.json());
    const values = payload.values ?? [];
    if (values.length < 2) {
        throw new Error("Google Sheets range returned no data rows. Ensure header + rows exist.");
    }
    const headers = values[0];
    const rows = values.slice(1, maxRows + 1);
    return {
        spreadsheetId,
        sheetRange,
        headers,
        rows,
        source: `google-sheets:${spreadsheetId}:${sheetRange}`,
    };
}
const cashFlowGuardianHourlyJob = new LuaJob({
    name: "CashFlow-Guardian-Hourly",
    description: "Runs hourly autonomous CashFlow Guardian M&E checks during Nairobi business hours",
    schedule: {
        type: "cron",
        expression: "0 * * * *",
        timezone: "Africa/Nairobi",
    },
    timeout: 300,
    retry: {
        maxAttempts: 2,
        backoffSeconds: 45,
    },
    metadata: {
        timezone: "Africa/Nairobi",
        businessHoursStart: 7,
        businessHoursEnd: 22,
        requiredIntegrations: ["googlecalendar"],
        dataSource: "google-sheets-direct",
    },
    execute: async (job) => {
        const nowInEAT = new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Nairobi" }));
        const currentHour = nowInEAT.getHours();
        // Silent skip outside 07:00 - 22:00 EAT.
        if (currentHour < 7 || currentHour >= 22) {
            await job.updateMetadata({
                lastSkippedAt: new Date().toISOString(),
                lastSkipReason: "outside_business_hours_eat",
            });
            return { skipped: true, reason: "outside_business_hours_eat" };
        }
        const { spreadsheetId, sheetRange, headers, rows, source } = await fetchSheetRows();
        const preflightPreview = JSON.stringify(rows.slice(0, 5).map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index] ?? ""]))), null, 2);
        const jobSystemPrompt = `
You are CashFlow Guardian running in scheduled autonomous mode.
Use the provided Google Sheets tabular rows directly as the primary knowledge base.
Evaluate liquidity risk, burn trend, repayment rate, PAR, defaults, and sustainability.
Detect Entity_Type (SME/SACCO/Microfinance) and adapt recommendations.
If risk is HIGH/CRITICAL, propose calendar follow-up with context and a meeting-link writeback target (Next_Action_Meeting_Link).
Always output:
1) risk headline
2) recommended actions
3) calendar action block
4) ROI: KES protected + hours saved
5) audit sheet writeback payload for Agent_Flag, Agent_Action, Next_Action_Meeting_Link, ROI_Impact.
6) dashboardPayload JSON with liquidity gauge, alert stream, ROI cards, recent actions, and live rows.
Never suggest Google Drive or CSV-export workflows.
    `.trim();
        const result = await AI.generate(jobSystemPrompt, [
            { type: "text", text: `Google Sheets source: ${source}` },
            { type: "text", text: `Spreadsheet ID: ${spreadsheetId}` },
            { type: "text", text: `Sheet range: ${sheetRange}` },
            { type: "text", text: `Rows fetched (excluding header): ${rows.length}` },
            { type: "text", text: `Headers: ${headers.join(", ")}` },
            { type: "text", text: `Preflight preview (first 5 rows):\n${preflightPreview}` },
            {
                type: "text",
                text: `Rows JSON:\n${JSON.stringify(rows.map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index] ?? ""]))), null, 2)}`,
            },
            { type: "text", text: "Timezone: Africa/Nairobi. Current mode: hourly job execution." },
        ]);
        await job.updateMetadata({
            lastRunAt: new Date().toISOString(),
            lastRunHourEAT: currentHour,
            lastSheetSource: source,
            lastSheetRange: sheetRange,
            lastSheetRowCount: rows.length,
            lastSheetPreview: preflightPreview.slice(0, 500),
            lastResultPreview: String(result).slice(0, 500),
        });
        return {
            success: true,
            ranAtEATHour: currentHour,
            dataSource: source,
            aiResult: result,
        };
    },
});
export default cashFlowGuardianHourlyJob;
