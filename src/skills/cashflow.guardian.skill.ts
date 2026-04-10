import { LuaSkill } from "lua-cli";
import EvaluateCashflowTool from "./tools/EvaluateCashflowTool";
import PrepareFollowUpMeetingTool from "./tools/PrepareFollowUpMeetingTool";

const cashflowGuardianSkill = new LuaSkill({
    name: "cashflow-guardian",
    description: "Autonomous M&E tools for SME, SACCO, and microfinance risk management",
    context:
        "Use these tools to read sheet data, evaluate liquidity,assess risk or trends, and draft follow-up materials. Explain results in plain language for non-technical users. Do not schedule meetings without explicit user approval; only suggest and ask first.",
    tools: [new EvaluateCashflowTool(), new PrepareFollowUpMeetingTool()],
});

export default cashflowGuardianSkill;
