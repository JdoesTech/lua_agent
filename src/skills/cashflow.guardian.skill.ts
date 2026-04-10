import { LuaSkill } from "lua-cli";
import EvaluateCashflowTool from "./tools/EvaluateCashflowTool";
import PrepareFollowUpMeetingTool from "./tools/PrepareFollowUpMeetingTool";

const cashflowGuardianSkill = new LuaSkill({
    name: "cashflow-guardian",
    description: "Autonomous M&E tools for SME, SACCO, and microfinance risk management",
    context: "Use these tools to evaluate liquidity and repayment risk, quantify ROI, and prepare calendar follow-up actions.",
    tools: [new EvaluateCashflowTool(), new PrepareFollowUpMeetingTool()],
});

export default cashflowGuardianSkill;
