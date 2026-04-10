import { LuaAgent } from "lua-cli";
import cashflowGuardianSkill from "./skills/cashflow.guardian.skill";
import { cashflowGuardianSystemPrompt } from "./prompts/cashflowGuardianSystemPrompt";
import cashFlowGuardianHourlyJob from "./jobs/CashFlowGuardianHourlyJob";

/**
 * Your Lua AI Agent
 * 
 * This is a minimal agent ready for you to customize.
 * Add skills, webhooks, jobs, and processors as needed.
 * 
 * Quick start:
 *   1. Create a tool in src/skills/tools/MyTool.ts
 *   2. Create a skill in src/skills/my.skill.ts
 *   3. Import and add it to the skills array below
 *   4. Run `lua test` to test your tool
 *   5. Run `lua chat` to chat with your agent
 * 
 * Need examples? Run `lua init --with-examples` in a new project
 * or see: https://docs.heylua.ai/examples
 */
const agent = new LuaAgent({
    name: "CashFlow Guardian",
    persona: cashflowGuardianSystemPrompt,
    skills: [cashflowGuardianSkill],
    jobs: [cashFlowGuardianHourlyJob],
    
    // Optional: Add webhooks for external integrations
    // webhooks: [],
    
    // Optional: Add message preprocessors
    // preProcessors: [],
    
    // Optional: Add response postprocessors
    // postProcessors: [],
});

async function main() {
    // Entry point kept intentionally minimal for Lua Agent runtime.
}

main().catch(console.error);
