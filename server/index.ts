import { RESOURCE_MIME_TYPE, registerAppResource } from "@modelcontextprotocol/ext-apps/server";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ReadResourceResult } from "@modelcontextprotocol/sdk/types.js";
import fs from "node:fs/promises";
import path from "node:path";
import { registerGreetTool } from "./tools/greet.js";
import { registerSayTools } from "./tools/say.js";

const DIST_DIR = import.meta.filename.endsWith(".ts")
  ? path.resolve(import.meta.dirname, "..", "dist")
  : path.resolve(import.meta.dirname, "..");

const APP_RESOURCE_URI = "ui://mcp-app-demo/mcp-app.html";

export function createServer(): McpServer {
  const server = new McpServer({ name: "MCP App Demo", version: "0.1.0" });

  registerGreetTool(server, APP_RESOURCE_URI);
  registerSayTools(server);

  registerAppResource(
    server,
    APP_RESOURCE_URI,
    APP_RESOURCE_URI,
    { mimeType: RESOURCE_MIME_TYPE },
    async (): Promise<ReadResourceResult> => {
      const html = await fs.readFile(path.join(DIST_DIR, "mcp-app.html"), "utf-8");
      return {
        contents: [{ uri: APP_RESOURCE_URI, mimeType: RESOURCE_MIME_TYPE, text: html }],
      };
    }
  );

  return server;
}
