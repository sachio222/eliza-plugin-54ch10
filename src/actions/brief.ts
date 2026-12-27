/**
 * BRIEF action — calls live https://linksafu.com/v1/brief
 * Analytics-only. Not financial, legal, or investment advice.
 */
import type {
  Action,
  HandlerCallback,
  IAgentRuntime,
  Memory,
  State,
} from "@elizaos/core";

const DISCLAIMER =
  "54ch10 analytics-only: informational heuristics, not financial/legal/investment advice or clearance.";

function truthy(v: unknown, fallback = true): boolean {
  if (v === undefined || v === null || v === "") return fallback;
  if (typeof v === "boolean") return v;
  const s = String(v).toLowerCase();
  if (["0", "false", "no", "off"].includes(s)) return false;
  return true;
}

/** Extract type + q from recent text. Light heuristic — no LLM required. */
export function parseBriefArgs(
  text: string
): { type: "address" | "token" | "url"; q: string } | null {
  const t = (text || "").trim();
  if (!t) return null;

  const urlMatch = t.match(/https?:\/\/[^\s]+/i);
  if (urlMatch) {
    return { type: "url", q: urlMatch[0].replace(/[),.;]+$/, "") };
  }

  const addrMatch = t.match(/\b0x[a-fA-F0-9]{40}\b/);
  if (addrMatch) {
    const lower = t.toLowerCase();
    const type = /\btoken\b/.test(lower) ? "token" : "address";
    return { type, q: addrMatch[0] };
  }

  const typed = t.match(
    /\btype\s*[=:]\s*(address|token|url)\b[\s,;]*q\s*[=:]\s*(\S+)/i
  );
  if (typed) {
    return {
      type: typed[1].toLowerCase() as "address" | "token" | "url",
      q: typed[2],
    };
  }

  const tokenWord = t.match(
    /\b(?:token|brief|check)\s+([A-Za-z0-9._-]{2,64})\b/i
  );
  if (
    tokenWord &&
    !/^0x/i.test(tokenWord[1]) &&
    !/^https?:/i.test(tokenWord[1])
  ) {
    return { type: "token", q: tokenWord[1] };
  }

  return null;
}

async function fetchBrief(
  runtime: IAgentRuntime,
  type: string,
  q: string
): Promise<{ ok: boolean; status: number; body: unknown }> {
  const base =
    (runtime.getSetting?.("BRIEF_API_BASE") as string) ||
    process.env.BRIEF_API_BASE ||
    "https://linksafu.com";
  const apiKey =
    (runtime.getSetting?.("BRIEF_API_KEY") as string) ||
    process.env.BRIEF_API_KEY ||
    "";
  const useFree = truthy(
    runtime.getSetting?.("BRIEF_USE_FREE") ?? process.env.BRIEF_USE_FREE,
    true
  );

  const url = new URL("/v1/brief", base);
  url.searchParams.set("type", type);
  url.searchParams.set("q", q);

  const headers: Record<string, string> = {
    Accept: "application/json",
    "User-Agent": "eliza-plugin-54ch10/0.1.0",
  };
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  } else if (useFree) {
    headers["X-54ch10-Free"] = "1";
  }

  const res = await fetch(url, { headers });
  const text = await res.text();
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    body = { ok: false, error: "non_json", raw: text.slice(0, 500) };
  }
  return { ok: res.ok, status: res.status, body };
}

export const briefAction: Action = {
  name: "BRIEF",
  similes: [
    "RISK_BRIEF",
    "CHECK_ADDRESS",
    "CHECK_TOKEN",
    "CHECK_URL",
    "54CH10_BRIEF",
    "PRE_INTERACT_BRIEF",
  ],
  description:
    "Fetch a pre-interact risk brief (score, band, flags, summary) for an EVM address, token, or URL from the 54ch10 Brief API. Analytics-only — not clearance or financial advice. Free/demo via X-54ch10-Free; paid via BRIEF_API_KEY or HTTP x402 outside this plugin.",
  validate: async (_runtime: IAgentRuntime, message: Memory) => {
    const text = message.content?.text || "";
    return (
      parseBriefArgs(text) !== null ||
      /\b(brief|risk|scam|phish|honeypot|check (address|token|url))\b/i.test(
        text
      )
    );
  },
  handler: async (
    runtime: IAgentRuntime,
    message: Memory,
    _state?: State,
    _options?: Record<string, unknown>,
    callback?: HandlerCallback
  ) => {
    const text = message.content?.text || "";
    const parsed = parseBriefArgs(text);
    if (!parsed) {
      const help =
        "Need an address (0x…), token id/symbol, or URL. Example: brief type=url q=https://example.com — analytics-only.";
      if (callback) await callback({ text: help });
      return false;
    }

    try {
      const result = await fetchBrief(runtime, parsed.type, parsed.q);
      const payload = {
        request: parsed,
        httpStatus: result.status,
        brief: result.body,
        disclaimer: DISCLAIMER,
        payments:
          "Free/demo: X-54ch10-Free (default). Stripe: BRIEF_API_KEY. x402: call https://linksafu.com/v1/brief with USDC ($0.01) via @x402/fetch — this plugin does not auto-pay.",
      };
      const out = JSON.stringify(payload, null, 2);
      if (callback) {
        await callback({
          text: result.ok
            ? `54ch10 brief (${parsed.type}=${parsed.q}):\n\`\`\`json\n${out}\n\`\`\`\n${DISCLAIMER}`
            : `54ch10 brief failed (HTTP ${result.status}). If 402, use free header/key or x402. ${DISCLAIMER}\n\`\`\`json\n${out}\n\`\`\``,
        });
      }
      return result.ok;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (callback) {
        await callback({
          text: `54ch10 brief network error: ${msg}. ${DISCLAIMER}`,
        });
      }
      return false;
    }
  },
  examples: [
    [
      {
        user: "{{user1}}",
        content: {
          text: "brief this address 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
        },
      },
      {
        user: "{{agentName}}",
        content: {
          text: "Fetching 54ch10 pre-interact brief (analytics-only)…",
          action: "BRIEF",
        },
      },
    ],
    [
      {
        user: "{{user1}}",
        content: { text: "check url https://example.com before I click" },
      },
      {
        user: "{{agentName}}",
        content: {
          text: "Running 54ch10 URL brief…",
          action: "BRIEF",
        },
      },
    ],
  ],
};

export default briefAction;
