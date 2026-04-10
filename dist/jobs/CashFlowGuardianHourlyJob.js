import { LuaJob, AI } from "lua-cli";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const DEFAULT_MAX_CSV_CHARS = 60000;
const DEFAULT_MOCK_DATA_PATH = "data/mock/cashflow_guardian_mock.csv";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..", "..");
async function fetchRawCsvFromMockOnly() {
    const mockPath = process.env.CASHFLOW_MOCK_DATA_PATH?.trim() || DEFAULT_MOCK_DATA_PATH;
    const absoluteMockPath = path.isAbsolute(mockPath) ? mockPath : path.join(PROJECT_ROOT, mockPath);
    const mockCsv = await readFile(absoluteMockPath, "utf8");
    return { rawCsv: mockCsv, csvSource: `mock-file:${absoluteMockPath}` };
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
        dataSource: "mock-only",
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
        const maxCsvChars = Number(process.env.CASHFLOW_MAX_CSV_CHARS ?? DEFAULT_MAX_CSV_CHARS);
        const { rawCsv: fetchedRawCsv, csvSource } = await fetchRawCsvFromMockOnly();
        const rawCsv = fetchedRawCsv.trim();
        const lines = rawCsv.split(/\r?\n/).filter((line) => line.trim().length > 0);
        const header = lines[0] ?? "";
        const limitedRawCsv = rawCsv.slice(0, maxCsvChars);
        const preflightPreview = lines.slice(0, 6).join("\n");
        if (lines.length < 2 || !header.includes(",")) {
            throw new Error("Mock CSV is invalid. Ensure the mock file exists and contains CSV header + rows.");
        }
        const jobSystemPrompt = `
You are CashFlow Guardian running in scheduled autonomous mode.
Use the provided raw CSV from local mock data. Parse CSV directly in the LLM.
Evaluate liquidity risk, burn trend, repayment rate, PAR, defaults, and sustainability.
Detect Entity_Type (SME/SACCO/Microfinance) and adapt recommendations.
If risk is HIGH/CRITICAL, propose calendar follow-up with context and a meeting-link writeback target (Next_Action_Meeting_Link).
Always output:
1) risk headline
2) recommended actions
3) calendar action block
4) ROI: KES protected + hours saved
5) audit append row payload for Agent_Flag, Agent_Action, Next_Action_Meeting_Link, ROI_Impact.
If CSV appears truncated, still analyze the available rows and clearly note assumptions.
    `.trim();
        const result = await AI.generate(jobSystemPrompt, [
            { type: "text", text: `CSV source: ${csvSource}` },
            { type: "text", text: `CSV rows fetched (including header): ${lines.length}` },
            { type: "text", text: `CSV preflight preview (first 6 lines):\n${preflightPreview}` },
            {
                type: "text",
                text: `Raw CSV (max ${maxCsvChars} chars):\n${limitedRawCsv}`,
            },
            { type: "text", text: "Timezone: Africa/Nairobi. Current mode: hourly job execution." },
        ]);
        await job.updateMetadata({
            lastRunAt: new Date().toISOString(),
            lastRunHourEAT: currentHour,
            lastCsvSource: csvSource,
            lastCsvRowCount: lines.length,
            lastCsvPreview: preflightPreview.slice(0, 500),
            lastResultPreview: String(result).slice(0, 500),
        });
        return {
            success: true,
            ranAtEATHour: currentHour,
            dataSource: csvSource,
            aiResult: result,
        };
    },
});
export default cashFlowGuardianHourlyJob;
