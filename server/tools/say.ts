import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function registerSayTools(server: McpServer): void {
  server.tool(
    "say_hello",
    "Say hello to someone by name.",
    { subject: z.string().describe("The name to greet") },
    async ({ subject }) => ({
      content: [{ type: "text" as const, text: `Hello, ${subject}!` }],
    })
  );

  server.tool(
    "say_bye",
    "Say goodbye to someone by name.",
    { subject: z.string().describe("The name to bid farewell") },
    async ({ subject }) => ({
      content: [{ type: "text" as const, text: `Goodbye, ${subject}! It was a pleasure.` }],
    })
  );
}
