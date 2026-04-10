import { z } from "zod";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..", "..", "..");
const DEFAULT_CSV_FILE_PATH = "data/mock/cashflow_guardian_mock.csv";
export default class EvaluateCashflowTool {
    constructor() {
        this.name = "evaluate_cashflow_risk";
        this.description = "Read local CSV files (or raw CSV text) and prepare data for LLM-native cashflow risk evaluation";
        this.inputSchema = z.object({
            rawCsv: z.string().optional().describe("Raw CSV text loaded from local data files"),
            filePath: z.string().default(DEFAULT_CSV_FILE_PATH).describe("Path to a local CSV file (absolute or project-relative)"),
            sourceLabel: z.string().optional().describe("Human-readable source label, e.g. mock-run-april"),
            periodLabel: z.string().default("latest batch"),
        }).superRefine((value, ctx) => {
            if (!value.rawCsv?.trim() && !value.filePath?.trim()) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "Provide either rawCsv or filePath.",
                    path: ["rawCsv"],
                });
            }
        });
    }
    async execute(input) {
        let resolvedRawCsv = input.rawCsv?.trim() ?? "";
        let resolvedSource = input.sourceLabel ?? "local-file";
        if (!resolvedRawCsv && input.filePath?.trim()) {
            const filePath = input.filePath.trim();
            const absolutePath = path.isAbsolute(filePath) ? filePath : path.resolve(PROJECT_ROOT, filePath);
            resolvedRawCsv = await readFile(absolutePath, "utf8");
            resolvedSource = input.sourceLabel ?? `file:${absolutePath}`;
        }
        const lines = resolvedRawCsv.split(/\r?\n/).filter((line) => line.trim().length > 0);
        const header = lines[0] ?? "";
        const dataLines = Math.max(0, lines.length - 1);
        const csvPreview = lines.slice(0, 8).join("\n");
        const expectedColumns = [
            "Timestamp",
            "Transaction_Type",
            "Amount",
            "Running_Balance",
            "Entity_Type",
            "Category",
            "Group_ID/Member_ID",
            "Notes",
            "Agent_Flag",
            "Agent_Action",
            "Next_Action_Meeting_Link",
            "ROI_Impact",
        ];
        return {
            source: {
                sourceLabel: resolvedSource,
                periodLabel: input.periodLabel,
                rowCount: dataLines,
                header,
            },
            csvPreview,
            rawCsv: resolvedRawCsv,
            llmParsingDirective: [
                "Parse the rawCsv directly in the LLM.",
                "Detect entity type by Entity_Type column (SME / SACCO / Microfinance).",
                "Compute liquidity risk, burn trend (>30%), repayment rate, PAR (>15%), defaults, and sustainability.",
                "Return actionable interventions, calendar follow-up decisions, and ROI + HR impact.",
                "Append Agent_Flag, Agent_Action, Next_Action_Meeting_Link, ROI_Impact updates as audit-ready output.",
            ].join(" "),
            validation: {
                expectedColumns,
                hasHeader: header.length > 0,
                likelyCsv: header.includes(","),
            },
        };
    }
}
