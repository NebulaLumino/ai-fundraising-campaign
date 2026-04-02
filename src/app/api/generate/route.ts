import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orgName, campaignType, goalAmount, donorSegments, campaignTimeline, mission } = body;

    if (!orgName || !campaignType || !goalAmount) {
      return NextResponse.json({ error: "Organization name, campaign type, and goal amount are required." }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "OPENAI_API_KEY is not configured." }, { status: 500 });
    }

    const prompt = `You are a nonprofit fundraising strategy expert. Generate a comprehensive fundraising campaign plan and materials based on the following information:

**Organization:** ${orgName}
**Mission:** ${mission || "Not provided"}
**Campaign Type:** ${campaignType} (options: annual fund, giving Tuesday, capital campaign, emergency appeal, major gifts)
**Fundraising Goal:** ${goalAmount}
**Campaign Timeline:** ${campaignTimeline || "Not specified"}
**Donor Segments:** ${donorSegments || "Not specified"}

Generate a complete fundraising campaign package with:

## 1. Campaign Plan Overview
- Campaign theme and case for support
- Case statement summary
- Campaign goals and objectives
- Timeline and phases

## 2. Donor Segment Appeal Letters
Generate 3 different personalized appeal letters for these donor segments:
- ${donorSegments || "First-time donors, recurring donors, and major donor prospects"}
For each segment include: opening hook, emotional connection, program impact, specific ask amount, and closing with gratitude.

## 3. Email Sequences
Provide a 5-email sequence for the campaign including:
- Email 1: Save the date / teaser
- Email 2: Official launch announcement
- Email 3: Mid-campaign progress update / momentum
- Email 4: Final push / urgency
- Email 5: Thank you / impact report

## 4. Social Media Posts
Create platform-specific posts for:
- Twitter/X (under 280 chars)
- Facebook (engaging narrative style)
- Instagram (caption with suggested visual)
- LinkedIn (professional tone)

## 5. Campaign Budget Summary
High-level budget showing how the raised funds will be allocated.

Format professionally with clear section headers. Use compelling, donor-centered language throughout.`;

    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], temperature: 0.7, max_tokens: 3500 }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ error: `DeepSeek API error: ${err}` }, { status: 502 });
    }

    const data = await response.json();
    const result = data.choices?.[0]?.message?.content || "No content generated.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Internal server error" }, { status: 500 });
  }
}
