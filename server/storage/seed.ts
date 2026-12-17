import { CrewDeskDatabase } from "./database.js";
import type { BotShape } from "../domain-types.js";

export interface BotTemplate {
  id: string;
  name: string;
  handle: string;
  title: string;
  category: string;
  creator: string;
  shape: BotShape;
  color: string;
  description: string;
  naturalRules: string;
}

export const MARKETPLACE_TEMPLATES: BotTemplate[] = [
  {
    id: "tpl-chief-of-staff",
    name: "Desk Lead",
    handle: "desk-lead",
    title: "Keeps the day moving and the crew in step",
    category: "Product",
    creator: "CrewDesk Kit",
    shape: "pill",
    color: "#1F3A31",
    description:
      "Holds the plan for the week, hands work to the right bot, calls out what is stuck, and chases whatever was left open.",
    naturalRules: "Ask me before anything goes out to someone outside the desk.",
  },
  {
    id: "tpl-sales-outbound",
    name: "Pipeline Scout",
    handle: "pipeline-scout",
    title: "Finds accounts worth a message",
    category: "Sales",
    creator: "CrewDesk Kit",
    shape: "circle",
    color: "#B3400F",
    description:
      "Reads the contact list, spots who is worth a message, writes the first draft, and stops before sending.",
    naturalRules: "Draft only. Every send waits for my yes.",
  },
  {
    id: "tpl-support-bot",
    name: "Front Desk",
    handle: "front-desk",
    title: "Works the queue and learns from escalations",
    category: "Support",
    creator: "CrewDesk Kit",
    shape: "square",
    color: "#2E7A66",
    description:
      "Works the support queue on its own machine, prepares answers, and writes what it learned back into memory.",
    naturalRules: "Ask me before refunds, or before changing who owns an account.",
  },
  {
    id: "tpl-talent-scout",
    name: "Talent Runner",
    handle: "talent-runner",
    title: "Finds people for the roles you have open",
    category: "Recruiting",
    creator: "CrewDesk Kit",
    shape: "cloud",
    color: "#8A3324",
    description:
      "Searches for people who fit an open role, keeps the list clean, writes a short intro for each, and books nothing until I approve.",
    naturalRules: "Nothing goes to a candidate before I read it.",
  },
  {
    id: "tpl-paid-media",
    name: "Ad Steward",
    handle: "ad-steward",
    title: "Watches spend and suggests the next move",
    category: "Marketing",
    creator: "CrewDesk Kit",
    shape: "square",
    color: "#A16207",
    description:
      "Reads how each channel is doing, says where the budget should move, and holds every change for a spend approval.",
    naturalRules: "Any bid or budget change needs a spend approval card.",
  },
  {
    id: "tpl-expense-manager",
    name: "Books Keeper",
    handle: "books-keeper",
    title: "Logs receipts and closes the week",
    category: "Finance & Ops",
    creator: "CrewDesk Kit",
    shape: "hex",
    color: "#6B4F3A",
    description:
      "Files receipts, sorts them, writes the weekly total, and points at whatever is missing a document.",
    naturalRules: "Ask me before paying anything back, or before writing to a vendor.",
  },
  {
    id: "tpl-bug-repro",
    name: "QA Runner",
    handle: "qa-runner",
    title: "Reproduces bugs and builds the report",
    category: "Engineering",
    creator: "CrewDesk Kit",
    shape: "blob",
    color: "#3F5D4E",
    description:
      "Walks the reported steps in its browser, grabs screenshots and logs, and attaches the whole trail to the task.",
    naturalRules: "Staging and local only. Never touch production.",
  },
  {
    id: "tpl-researchy",
    name: "Fact Desk",
    handle: "fact-desk",
    title: "Checks the claim and writes the brief",
    category: "Research",
    creator: "CrewDesk Kit",
    shape: "blob",
    color: "#C2410C",
    description:
      "Searches across the web, checks each claim against a dated source, and writes a short brief with the links.",
    naturalRules: "Every fact carries its URL and the date I read it.",
  },
];

export function seedDatabaseIfEmpty(db: CrewDeskDatabase) {
  // Only ensure provider & plugin catalog definitions exist — ZERO dummy company/chat/CRM/task data.
  seedProviders(db);
  seedPlugins(db);
}

function seedProviders(db: CrewDeskDatabase) {
  const existing = db.listProviders();
  const hasAny = existing.length > 0;

  const catalog: Array<{
    id: string;
    name: string;
    type: "local-demo" | "deskLink-cli" | "openai" | "anthropic" | "gemini" | "xai" | "deepseek" | "openrouter" | "groq" | "ollama" | "custom-openai";
    baseUrl: string;
    defaultModel: string;
    models: string[];
    isDefault: boolean;
  }> = [
    {
      id: "local-demo",
      name: "CrewDesk Built-in Engine",
      type: "local-demo",
      baseUrl: "",
      defaultModel: "crewdesk-auto",
      models: ["crewdesk-auto", "crewdesk-fast", "crewdesk-reasoning"],
      isDefault: true,
    },
    {
      id: "deskLink-cli",
      name: "DeskLink CLI Bridge",
      type: "deskLink-cli",
      baseUrl: "",
      defaultModel: "auto-cli",
      models: ["auto-cli", "claude", "codex", "gemini", "opencode", "ollama", "aider"],
      isDefault: false,
    },
    {
      id: "openai",
      name: "OpenAI",
      type: "openai",
      baseUrl: "https://api.openai.com/v1",
      defaultModel: "gpt-6.2-sol",
      models: [
        "gpt-6.2-sol",
        "gpt-6.2-astra",
        "gpt-6.1-sol",
        "gpt-6-sol",
        "gpt-6-astra",
        "gpt-6-luna",
        "gpt-5.6-sol",
        "gpt-5.6-luna",
        "gpt-5.6-terra",
        "gpt-5.5-pro",
        "gpt-5.5",
        "gpt-5.4-pro",
        "gpt-5.4",
        "gpt-5.4-mini",
        "gpt-5.4-nano",
        "gpt-5.3-codex",
        "gpt-5.2-codex",
        "gpt-5.2",
        "gpt-5.1",
        "gpt-5",
        "o3-pro",
        "o3",
        "o4-mini",
        "gpt-4.1",
        "gpt-4o",
        "gpt-4o-mini",
      ],
      isDefault: false,
    },
    {
      id: "anthropic",
      name: "Anthropic Claude",
      type: "anthropic",
      baseUrl: "https://api.anthropic.com/v1",
      defaultModel: "claude-sonnet-5-5",
      models: [
        "claude-opus-5-5",
        "claude-sonnet-5-5",
        "claude-haiku-5-5",
        "claude-fable-5-2",
        "claude-fable-5-1",
        "claude-opus-5",
        "claude-sonnet-5",
        "claude-opus-4-8",
        "claude-opus-4-7",
        "claude-opus-4-6",
        "claude-sonnet-4-6",
        "claude-sonnet-4-5",
        "claude-opus-4-5",
        "claude-haiku-4-5",
        "claude-sonnet-4-20250514",
        "claude-opus-4-20250514",
      ],
      isDefault: false,
    },
    {
      id: "gemini",
      name: "Google Gemini",
      type: "gemini",
      baseUrl: "https://generativelanguage.googleapis.com/v1beta",
      defaultModel: "gemini-4-carbon",
      models: [
        "gemini-4-hydrogen-medium",
        "gemini-4-hydrogen-high",
        "gemini-4-hydrogen-low",
        "gemini-4-carbon",
        "gemini-4-neon",
        "gemini-4-argon",
        "gemini-4-hydrogen",
        "gemini-3.8-flash",
        "gemini-3.7-flash",
        "gemini-3.6-flash",
        "gemini-3.5-flash",
        "gemini-3.5-flash-lite",
        "gemini-3.1-pro-preview",
        "gemini-2.5-pro",
        "gemini-2.5-flash",
        "gemini-2.5-flash-lite",
      ],
      isDefault: false,
    },
    {
      id: "xai",
      name: "xAI Grok",
      type: "xai",
      baseUrl: "https://api.x.ai/v1",
      defaultModel: "grok-4.7",
      models: [
        "grok-4.7",
        "grok-4.6",
        "grok-4.5",
        "grok-4-fast-reasoning",
        "grok-4-fast-non-reasoning",
        "grok-4",
        "grok-code-fast-1",
        "grok-4.3",
        "grok-4.20",
        "grok-3",
        "grok-3-mini",
      ],
      isDefault: false,
    },
    {
      id: "deepseek",
      name: "DeepSeek",
      type: "deepseek",
      baseUrl: "https://api.deepseek.com/v1",
      defaultModel: "deepseek-v4-pro",
      models: [
        "deepseek-v4-pro",
        "deepseek-v4.1-flash",
        "deepseek-reasoner",
        "deepseek-chat",
        "deepseek-r1",
      ],
      isDefault: false,
    },
    {
      id: "openrouter",
      name: "OpenRouter",
      type: "openrouter",
      baseUrl: "https://openrouter.ai/api/v1",
      defaultModel: "anthropic/claude-sonnet-5-5",
      models: [
        "anthropic/claude-opus-5-5",
        "anthropic/claude-sonnet-5-5",
        "anthropic/claude-fable-5-2",
        "openai/gpt-6.2-sol",
        "openai/gpt-6.2-astra",
        "openai/gpt-5.5",
        "openai/gpt-5.4",
        "google/gemini-4-carbon",
        "google/gemini-4-neon",
        "google/gemini-3.8-flash",
        "x-ai/grok-4.7",
        "x-ai/grok-4.6",
        "deepseek/deepseek-v4-pro",
        "deepseek/deepseek-v4.1-flash",
        "deepseek/deepseek-v4.1-flash:free",
        "qwen/qwen3.8-max",
        "moonshotai/kimi-k3.1-pro",
        "mistralai/mistral-large-4",
        "minimax/minimax-m3",
        "z-ai/glm-5.3",
      ],
      isDefault: false,
    },
    {
      id: "groq",
      name: "Groq",
      type: "groq",
      baseUrl: "https://api.groq.com/openai/v1",
      defaultModel: "llama-3.3-70b-versatile",
      models: [
        "meta-llama/llama-4-maverick-17b-128e-instruct",
        "meta-llama/llama-4-scout-17b-16e-instruct",
        "llama-3.3-70b-versatile",
        "deepseek-r1-distill-llama-70b",
        "qwen-qwq-32b",
        "openai/gpt-oss-120b",
        "moonshotai/kimi-k2-instruct",
        "llama-3.1-8b-instant",
      ],
      isDefault: false,
    },
    {
      id: "ollama",
      name: "Ollama (Local)",
      type: "ollama",
      baseUrl: "http://127.0.0.1:11434",
      defaultModel: "gemma4:e4b",
      models: [
        "gemma4:e4b",
        "qwen3.5:8b",
        "qwen3-coder:30b",
        "deepseek-r1:8b",
        "gemma3:4b",
        "llama3.3",
        "phi4-mini",
        "mistral",
      ],
      isDefault: false,
    },
    {
      id: "custom-openai",
      name: "Custom OpenAI-Compatible",
      type: "custom-openai",
      baseUrl: "http://127.0.0.1:8000/v1",
      defaultModel: "custom-model",
      models: ["custom-model"],
      isDefault: false,
    },
  ];

  for (const item of catalog) {
    const cur = existing.find((e) => e.id === item.id);
    if (!cur) {
      db.upsertProvider({
        id: item.id,
        name: item.name,
        type: item.type,
        baseUrl: item.baseUrl,
        defaultModel: item.defaultModel,
        models: item.models,
        enabled: true,
        isDefault: !hasAny && item.isDefault,
      });
    } else {
      const mergedModels = Array.from(new Set([...item.models, ...cur.models]));
      if (mergedModels.length !== cur.models.length || item.models.some((m, idx) => cur.models[idx] !== m)) {
        db.upsertProvider({
          id: cur.id,
          name: cur.name,
          type: cur.type,
          baseUrl: cur.baseUrl || item.baseUrl,
          defaultModel: cur.defaultModel || item.defaultModel,
          models: mergedModels,
          enabled: cur.enabled,
          isDefault: cur.isDefault,
        });
      }
    }
  }
}

function seedPlugins(db: CrewDeskDatabase) {
  const existing = db.listPlugins();

  const catalog = [
    { id: "plg-composio", name: "Composio Executive Hub", category: "Automation & AI", description: "Connect 250+ authenticated SaaS apps via Composio v3.1 API for CEO & team workflows.", iconText: "CP", iconColor: "#111827", transport: "builtin" },
    { id: "plg-gmail", name: "Gmail", category: "Inbox & Collaboration", description: "Search, read, triage executive inbox, draft and send approved emails.", iconText: "GM", iconColor: "#EA4335", transport: "builtin" },
    { id: "plg-outlook", name: "Microsoft Outlook", category: "Inbox & Collaboration", description: "Enterprise inbox, executive calendar holds, and automated reply drafts.", iconText: "OL", iconColor: "#0078D4", transport: "builtin" },
    { id: "plg-gcal", name: "Google Calendar", category: "Scheduling", description: "Manage CEO calendar, schedule board meetings, find mutual slots.", iconText: "GC", iconColor: "#4285F4", transport: "builtin" },
    { id: "plg-calendly", name: "Calendly", category: "Scheduling", description: "Sync booking links, inspect upcoming VIP calls, and reschedule invites.", iconText: "CL", iconColor: "#006BFF", transport: "builtin" },
    { id: "plg-zoom", name: "Zoom Meetings", category: "Meetings & Voice", description: "Join Zoom rooms via Bot browser, create links, listen live & extract action items.", iconText: "ZM", iconColor: "#2D8CFF", transport: "builtin" },
    { id: "plg-gmeet", name: "Google Meet", category: "Meetings & Voice", description: "Join Google Meet links on Bot Computer, transcribe speech & post summaries.", iconText: "MT", iconColor: "#00897B", transport: "builtin" },
    { id: "plg-slack", name: "Slack", category: "Inbox & Collaboration", description: "Read executive channels, send team standups & announcements via Slack.", iconText: "SL", iconColor: "#611F69", transport: "builtin" },
    { id: "plg-teams", name: "Microsoft Teams", category: "Inbox & Collaboration", description: "Monitor Teams channels, post updates & join scheduled org calls.", iconText: "TM", iconColor: "#6264A7", transport: "builtin" },
    { id: "plg-notion", name: "Notion", category: "Documents & Files", description: "Search company wiki, update OKR databases, create board memos.", iconText: "NO", iconColor: "#111827", transport: "builtin" },
    { id: "plg-gdrive", name: "Google Drive & Docs", category: "Documents & Files", description: "Read pitch decks, contracts, reports, and organize shared folders.", iconText: "GD", iconColor: "#0F9D58", transport: "builtin" },
    { id: "plg-gsheets", name: "Google Sheets", category: "Documents & Files", description: "Pull KPIs, financial models, burn-rate trackers & update pipeline tables.", iconText: "GS", iconColor: "#0F9D58", transport: "builtin" },
    { id: "plg-airtable", name: "Airtable", category: "Documents & Files", description: "Query ops bases, hiring trackers, and product launch roadmaps.", iconText: "AT", iconColor: "#FCB400", transport: "builtin" },
    { id: "plg-hubspot", name: "HubSpot CRM", category: "Sales", description: "Track deals, log CEO touchpoints, enrich leads & forecast quarterly ARR.", iconText: "HS", iconColor: "#FF7A59", transport: "builtin" },
    { id: "plg-salesforce", name: "Salesforce CRM", category: "Sales", description: "Enrich enterprise accounts, pull renewal dates, and update deal stages.", iconText: "SF", iconColor: "#00A1E0", transport: "builtin" },
    { id: "plg-linkedin", name: "LinkedIn", category: "Sales", description: "Executive social presence, prospect research, investor & candidate outreach.", iconText: "LI", iconColor: "#0A66C2", transport: "builtin" },
    { id: "plg-stripe", name: "Stripe Billing", category: "Finance & Legal", description: "Inspect MRR, invoices, failed charges, payouts, and refunds.", iconText: "ST", iconColor: "#635BFF", transport: "builtin" },
    { id: "plg-quickbooks", name: "QuickBooks & Xero", category: "Finance & Legal", description: "P&L snapshots, cash runway monitoring, vendor bills & approvals.", iconText: "QB", iconColor: "#2CA01C", transport: "builtin" },
    { id: "plg-docusign", name: "DocuSign", category: "Finance & Legal", description: "Check pending contract signatures, NDA status & send reminders.", iconText: "DS", iconColor: "#4C00FF", transport: "builtin" },
    { id: "plg-linear", name: "Linear", category: "Productivity", description: "Track sprint velocity, escalated bugs, and engineering roadmaps.", iconText: "LN", iconColor: "#5E6AD2", transport: "builtin" },
    { id: "plg-jira", name: "Jira & Confluence", category: "Productivity", description: "Audit release blockers, sprint burn-down, and product specs.", iconText: "JR", iconColor: "#0052CC", transport: "builtin" },
    { id: "plg-asana", name: "Asana & ClickUp", category: "Productivity", description: "Cross-department initiatives, executive OKRs, and deadline follow-ups.", iconText: "AS", iconColor: "#F06A6A", transport: "builtin" },
    { id: "plg-github", name: "GitHub (gh CLI)", category: "Engineering", description: "Watch PRs, deployment status, release notes & issues via local gh CLI.", iconText: "GH", iconColor: "#24292F", transport: "cli-bridge" },
    { id: "plg-figma", name: "Figma", category: "Design", description: "Inspect product mockups, review design handoffs, and export assets.", iconText: "FG", iconColor: "#F24E1E", transport: "builtin" },
    { id: "plg-zendesk", name: "Zendesk & Intercom", category: "Customer Support", description: "Monitor VIP escalations, churn risks, and CSAT trends.", iconText: "ZD", iconColor: "#03363D", transport: "builtin" },
    { id: "plg-posthog", name: "PostHog & Mixpanel", category: "Analytics", description: "Daily active users, funnel conversion, retention & feature telemetry.", iconText: "PH", iconColor: "#F54E00", transport: "builtin" },
    { id: "plg-granola", name: "Granola Meeting Notes", category: "Meetings & Voice", description: "Capture meeting transcripts, decisions, and action items automatically.", iconText: "GR", iconColor: "#16A34A", transport: "builtin" },
  ] as const;

  for (const item of catalog) {
    if (!existing.some((e) => e.id === item.id)) {
      db.upsertPlugin({
        id: item.id,
        name: item.name,
        category: item.category,
        description: item.description,
        iconText: item.iconText,
        iconColor: item.iconColor,
        transport: item.transport,
        commandOrUrl: "",
        installed: false,
        enabled: false,
        config: {},
      });
    }
  }
}
