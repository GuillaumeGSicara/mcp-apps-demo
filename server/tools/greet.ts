import { registerAppTool } from "@modelcontextprotocol/ext-apps/server";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function registerGreetTool(server: McpServer, resourceUri: string): void {
  registerAppTool(
    server,
    "greet",
    {
      title: "Greeter",
      description: "Greet someone or something by name. Opens an interactive UI where you can say hello or goodbye.",
      inputSchema: {
        subject: z.string().describe("The name or thing to greet"),
      },
      _meta: { ui: { resourceUri } },
    },
    async ({ subject }) => ({
      content: [{
          type: "text",
          text: `Greeter opened for: ${subject}`
      }],
    })
  );
}
