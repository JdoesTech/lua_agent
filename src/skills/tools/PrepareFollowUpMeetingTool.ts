import { LuaTool } from "lua-cli";
import { z } from "zod/v3";

export default class PrepareFollowUpMeetingTool implements LuaTool {
    name = "prepare_follow_up_meeting";
    description =
        "Prepare a calendar-ready draft (title, times, description) for a follow-up meeting—use only after the user has explicitly agreed to schedule; never for silent auto-booking";
    inputSchema = z.object({
        entityType: z.enum(["SME", "SACCO", "Microfinance"]),
        actionSummary: z.string(),
        targetId: z.string().describe("Member, group, branch, or customer identifier"),
        outstandingAmountKes: z.number().nonnegative(),
        preferredStartIso: z.string().describe("Suggested meeting start in ISO format"),
        preferredEndIso: z.string().describe("Suggested meeting end in ISO format"),
    });

    async execute(input: z.infer<typeof this.inputSchema>) {
        const title = `[CashFlow Guardian] ${input.entityType} - ${input.actionSummary}`;
        const description = [
            `Target: ${input.targetId}`,
            `Outstanding (KES): ${input.outstandingAmountKes.toLocaleString()}`,
            "Objective: reduce repayment risk and confirm next collection commitment.",
            "Source: autonomous M&E trigger from Google Sheet.",
        ].join("\n");

        const sheetMeetingLinkFormula = `=HYPERLINK("PASTE_CALENDAR_MEETING_LINK_HERE","Follow-up Meeting")`;

        return {
            googleCalendarPayload: {
                summary: title,
                description,
                start: { dateTime: input.preferredStartIso, timeZone: "Africa/Nairobi" },
                end: { dateTime: input.preferredEndIso, timeZone: "Africa/Nairobi" },
            },
            sheetUpdatePayload: {
                agentAction: input.actionSummary,
                nextActionMeetingLink: sheetMeetingLinkFormula,
            },
            alertTemplates: {
                whatsapp: `Reminder: follow-up scheduled for ${input.targetId} on repayment action "${input.actionSummary}".`,
                slack: `:warning: ${input.entityType} follow-up prepared for ${input.targetId}. Outstanding KES ${input.outstandingAmountKes.toLocaleString()}.`,
                emailSubject: `[CashFlow Guardian] Follow-up scheduled for ${input.targetId}`,
            },
        };
    }
}
