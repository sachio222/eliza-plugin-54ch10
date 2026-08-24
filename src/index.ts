/**
 * @54ch10/plugin-54ch10 — thin elizaOS plugin (plugin-goplus-shaped):
 * analytics-only Brief API action. No Discord auto-post.
 */
import type { Plugin } from "@elizaos/core";
import { briefAction } from "./actions/brief.js";

export { briefAction, parseBriefArgs } from "./actions/brief.js";

export const fiftyFourCh10Plugin: Plugin = {
  name: "54ch10",
  description:
    "54ch10 Brief API — pre-interact risk briefs for addresses, tokens, URLs. Analytics-only.",
  actions: [briefAction],
  evaluators: [],
  providers: [],
};

export const plugin54ch10 = fiftyFourCh10Plugin;
export default fiftyFourCh10Plugin;
