import { LuaTool, env } from "lua-cli";
import { z } from "zod/v3";

function quoteSheetName(name: string): string {
    const escaped = name.replace(/'/g, "''");
    return `'${escaped}'`;
}

function parseSheetNameFromRange(range: string): string | null {
    const bangIndex = range.indexOf("!");
    if (bangIndex === -1) return null;
    const rawName = range.slice(0, bangIndex).trim();
    if (!rawName) return null;
    return rawName.startsWith("'") && rawName.endsWith("'")
        ? rawName.slice(1, -1).replace(/''/g, "'")
        : rawName;
}

export default class EvaluateCashflowTool implements LuaTool {
    name = "evaluate_cashflow_risk";
    description = "Read Google Sheets rows directly (or accept provided rows) for cashflow risk evaluation and dashboard rendering";
    inputSchema = z.object({
        headers: z.array(z.string()).min(1).optional().describe("Optional header row when passing rows manually"),
        rows: z.array(z.array(z.string())).min(1).optional().describe("Optional data rows when passing rows manually"),
        sourceLabel: z.string().optional().describe("Human-readable source label, e.g. GoogleSheets:Transactions!A:L"),
        periodLabel: z.string().optional().default("latest batch"),
        apiKey: z.string().optional().describe("Optional Google Sheets API key override"),
        spreadsheetId: z.string().optional().describe("Google Sheets spreadsheet ID"),
        sheetRange: z.string().optional().describe("A1 range used for fetch, e.g. Transactions!A:L"),
        lastNEntries: z.number().int().positive().max(500).optional().describe("Optionally limit response to most recent N rows"),
    });

    async execute(input: z.infer<typeof this.inputSchema>) {
        const apiKey = (
            input.apiKey ??
            env("GOOGLE_SHEETS_API_KEY") ??
            process.env.GOOGLE_SHEETS_API_KEY ??
            ""
        ).trim();
        const spreadsheetId = (
            input.spreadsheetId ??
            env("GOOGLE_SHEETS_SPREADSHEET_ID") ??
            process.env.GOOGLE_SHEETS_SPREADSHEET_ID ??
            env("GOOGLE_SHEET_ID") ??
            process.env.GOOGLE_SHEET_ID ??
            ""
        ).trim();
        const legacySheetName = (env("GOOGLESHEET_NAME") ?? process.env.GOOGLESHEET_NAME ?? "").trim();
        const configuredRange = (
            input.sheetRange ||
            env("GOOGLE_SHEETS_RANGE") ||
            process.env.GOOGLE_SHEETS_RANGE ||
            (legacySheetName ? `${legacySheetName}!A:L` : "") ||
            "Transactions!A:L"
        ).trim();

        let headers = input.headers ?? [];
        let rawRows = input.rows ?? [];

        if ((!headers.length || !rawRows.length) && spreadsheetId) {
            if (!apiKey) {
                throw new Error("Missing GOOGLE_SHEETS_API_KEY for direct sheet reads.");
            }
            const parsedName = parseSheetNameFromRange(configuredRange);
            const candidates = new Set<string>([
                configuredRange,
                parsedName ? `${quoteSheetName(parsedName)}!A:ZZ` : "",
                legacySheetName ? `${quoteSheetName(legacySheetName)}!A:ZZ` : "",
            ]);

            let activeRange = configuredRange;
            let values: string[][] = [];
            let lastError = "";

            for (const candidate of candidates) {
                if (!candidate) continue;
                const encodedRange = encodeURIComponent(candidate);
                const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodedRange}?key=${encodeURIComponent(apiKey)}&majorDimension=ROWS`;
                const response = await fetch(url);
                if (response.ok) {
                    const payload = (await response.json()) as { values?: string[][] };
                    values = payload.values ?? [];
                    activeRange = candidate;
                    if (values.length >= 2) break;
                } else {
                    lastError = await response.text();
                }
            }

            // If direct range candidates failed, inspect available tabs and retry using their titles.
            if (values.length < 2) {
                const metaUrl = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=sheets.properties.title&key=${encodeURIComponent(apiKey)}`;
                const metaResponse = await fetch(metaUrl);
                if (metaResponse.ok) {
                    const metaPayload = (await metaResponse.json()) as { sheets?: Array<{ properties?: { title?: string } }> };
                    const sheetTitles = (metaPayload.sheets ?? [])
                        .map((sheet) => sheet.properties?.title?.trim() ?? "")
                        .filter(Boolean);

                    for (const title of sheetTitles) {
                        const candidate = `${quoteSheetName(title)}!A:ZZ`;
                        const encodedRange = encodeURIComponent(candidate);
                        const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodedRange}?key=${encodeURIComponent(apiKey)}&majorDimension=ROWS`;
                        const response = await fetch(url);
                        if (!response.ok) {
                            lastError = await response.text();
                            continue;
                        }
                        const payload = (await response.json()) as { values?: string[][] };
                        values = payload.values ?? [];
                        activeRange = candidate;
                        if (values.length >= 2) break;
                    }
                }
            }

            if (values.length < 2) {
                throw new Error(`Google Sheets read failed or returned no rows. Last error: ${lastError || "unknown error"}`);
            }

            headers = values[0] ?? [];
            rawRows = values.slice(1);
            // Carry forward the resolved range for reporting.
            input.sheetRange = activeRange;
        }

        if (!headers.length || !rawRows.length) {
            throw new Error("Provide headers+rows, or provide spreadsheetId/sheetRange with GOOGLE_SHEETS_API_KEY.");
        }

        const scopedRows = input.lastNEntries ? rawRows.slice(-input.lastNEntries) : rawRows;
        const resolvedRange = input.sheetRange ?? configuredRange;
        const resolvedSource = input.sourceLabel ?? `google-sheets:${spreadsheetId || "manual"}:${resolvedRange}`;
        const tableRows = scopedRows.map((values) => {
            const record: Record<string, string> = {};
            headers.forEach((header, index) => {
                record[header] = values[index] ?? "";
            });
            return record;
        });
        const previewRows = tableRows.slice(0, 8);
        const expectedColumns = [
            "Year",
            "Month",
            "Active Agents",
            "Total Registered Mobile Money Accounts (Millions)",
            "Total Agent Cash in Cash Out (Volume Million)",
            "Total Agent Cash in Cash Out (Vallue KSh billions)",
        ];

        return {
            source: {
                sourceLabel: resolvedSource,
                periodLabel: input.periodLabel ?? "latest batch",
                rowCount: tableRows.length,
                headers,
                spreadsheetId: spreadsheetId || "manual",
                sheetRange: resolvedRange,
            },
            previewRows,
            rows: tableRows,
            llmParsingDirective: [
                "Use the rows payload from Google Sheets as the source of truth.",
                "Treat this dataset as mobile-money operations telemetry when headers match the expected mobile-money columns.",
                "For mobile-money schema, analyze year/month trends, active-agent growth, registered-account growth, transaction volume growth, and value-in-KSh growth.",
                "Flag anomalies and momentum changes with practical operational recommendations.",
                "Explain to a non-technical reader; use readable number formats (avoid awkward tiny fractions of millions).",
                "Suggest meetings only with user consent; never imply a meeting was already booked.",
                "Return ROI and productivity impact estimates in plain business language.",
                "Return dashboardPayload with headline metrics, alerts, trend cards, and live table rows for frontend rendering.",
            ].join(" "),
            validation: {
                expectedColumns,
                hasHeaders: headers.length > 0,
                hasExpectedColumns: expectedColumns.every((column) => headers.includes(column)),
            },
        };
    }
}
