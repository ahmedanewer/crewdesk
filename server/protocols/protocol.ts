import { CrewDeskDatabase } from "../storage/database.js";
import { discoverUserClis, executeCliPromptOrCommand } from "./cli-discovery.js";
import type { DeskLinkEndpoint } from "../domain-types.js";

export interface DeskLinkJsonRpcRequest {
  jsonrpc?: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

export interface DeskLinkManifest {
  protocol: "DeskLink/1.0";
  server: "CrewDesk Desktop DeskLink Host";
  version: "1.0.0";
  capabilities: {
    bots: boolean;
    multiBotHandoff: boolean;
    cliBridge: boolean;
    multiProvider: boolean;
    computerBrowser: boolean;
    computerShell: boolean;
    computerFs: boolean;
    approvalsGate: boolean;
    routines: boolean;
  };
  supportedMethods: string[];
}

export function getDeskLinkManifest(): DeskLinkManifest {
  return {
    protocol: "DeskLink/1.0",
    server: "CrewDesk Desktop DeskLink Host",
    version: "1.0.0",
    capabilities: {
      bots: true,
      multiBotHandoff: true,
      cliBridge: true,
      multiProvider: true,
      computerBrowser: true,
      computerShell: true,
      computerFs: true,
      approvalsGate: true,
      routines: true,
    },
    supportedMethods: [
      "deskLink.initialize",
      "deskLink.bots.list",
      "deskLink.cli.discover",
      "deskLink.cli.exec",
      "deskLink.providers.list",
      "deskLink.session.prompt",
      "deskLink.approvals.list",
    ],
  };
}

export async function probeDeskLinkEndpoint(endpoint: DeskLinkEndpoint, authToken: string): Promise<{ ok: boolean; status: DeskLinkEndpoint["status"]; capabilities: string[]; info: string }> {
  try {
    const res = await fetch(endpoint.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "deskLink.initialize",
        params: { client: "CrewDesk Desktop" },
      }),
    });
    if (!res.ok) {
      return { ok: false, status: "error", capabilities: [], info: `HTTP ${res.status}` };
    }
    const json = (await res.json()) as { result?: { capabilities?: Record<string, boolean> } };
    const caps = json.result?.capabilities
      ? Object.entries(json.result.capabilities)
          .filter(([, v]) => v)
          .map(([k]) => k)
      : ["chat"];
    return { ok: true, status: "connected", capabilities: caps, info: "DeskLink endpoint reachable" };
  } catch (err) {
    return {
      ok: false,
      status: "error",
      capabilities: [],
      info: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function handleDeskLinkRpc(
  db: CrewDeskDatabase,
  rpc: DeskLinkJsonRpcRequest,
  onPromptBot: (botId: string, prompt: string) => Promise<unknown>
) {
  const id = rpc.id ?? null;
  const p = rpc.params || {};

  try {
    switch (rpc.method) {
      case "deskLink.initialize":
        return { jsonrpc: "2.0", id, result: getDeskLinkManifest() };

      case "deskLink.bots.list":
        return { jsonrpc: "2.0", id, result: { bots: db.listBots() } };

      case "deskLink.providers.list":
        return { jsonrpc: "2.0", id, result: { providers: db.listProviders() } };

      case "deskLink.cli.discover": {
        const clis = await discoverUserClis(db.listCustomClis());
        return { jsonrpc: "2.0", id, result: { clis } };
      }

      case "deskLink.cli.exec": {
        const cliId = String(p.cliId || "");
        const input = String(p.input || "");
        const cwd = String(p.cwd || db.dataDir);
        const clis = await discoverUserClis(db.listCustomClis());
        const cli = clis.find((c) => c.id === cliId || c.command === cliId);
        if (!cli || !cli.installed) {
          return { jsonrpc: "2.0", id, error: { code: -32602, message: `CLI '${cliId}' not found or not installed` } };
        }
        const execResult = await executeCliPromptOrCommand(cli, input, cwd);
        return { jsonrpc: "2.0", id, result: execResult };
      }

      case "deskLink.approvals.list":
        return { jsonrpc: "2.0", id, result: { approvals: db.listApprovals() } };

      case "deskLink.session.prompt": {
        const botId = String(p.botId || db.listBots()[0]?.id || "");
        const prompt = String(p.prompt || "");
        if (!botId || !prompt) {
          return { jsonrpc: "2.0", id, error: { code: -32602, message: "botId and prompt are required" } };
        }
        const reply = await onPromptBot(botId, prompt);
        return { jsonrpc: "2.0", id, result: reply };
      }

      default:
        return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${rpc.method}` } };
    }
  } catch (err) {
    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32000, message: err instanceof Error ? err.message : String(err) },
    };
  }
}
