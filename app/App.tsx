import { applyDocumentTheme, applyHostStyleVariables } from "@modelcontextprotocol/ext-apps";
import { useApp } from "@modelcontextprotocol/ext-apps/react";
import { useEffect, useState } from "react";
import "./global.css";

type Phase = "idle" | "sending" | "closing";

interface GreetInput {
  subject: string;
}

export function App() {
  const [subject, setSubject] = useState<string>("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [lastResult, setLastResult] = useState<string | null>(null);

  const { app, isConnected, error } = useApp({
    appInfo: { name: "MCP App Demo", version: "0.1.0" },
    capabilities: {},
    onAppCreated: (appInstance) => {
      appInstance.ontoolinput = (input) => {
        const args = input.arguments as unknown as GreetInput;
        setSubject(args.subject ?? "");
        setPhase("idle");
        setLastResult(null);
      };

      appInstance.onteardown = async () => {
        return {};
      };

      appInstance.onhostcontextchanged = (params) => {
        if (params.theme) applyDocumentTheme(params.theme);
        if (params.styles?.variables) applyHostStyleVariables(params.styles.variables);
      };
    },
  });

  useEffect(() => {
    if (app) {
      const ctx = app.getHostContext();
      if (ctx?.theme) applyDocumentTheme(ctx.theme);
      if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
    }
  }, [app]);

  const handleSayHello = async () => {
    if (!app) return;
    setPhase("sending");
    setLastResult(null);
    try {
      const result = await app.callServerTool({
        name: "say_hello",
        arguments: { subject: subject || "World" },
      });
      if (!result.isError) {
        const textItem = result.content.find((c) => c.type === "text");
        if (textItem && "text" in textItem) setLastResult(textItem.text);
      }
    } finally {
      setPhase("idle");
    }
  };

  const handleSayBye = async () => {
    if (!app || phase === "closing") return;
    setPhase("sending");
    setLastResult(null);
    try {
      const result = await app.callServerTool({
        name: "say_bye",
        arguments: { subject: subject || "World" },
      });
      if (!result.isError) {
        const textItem = result.content.find((c) => c.type === "text");
        if (textItem && "text" in textItem) setLastResult(textItem.text);
      }
      void app.requestTeardown();
    } finally {
      setPhase("closing");
    }
  };

  if (error) return <p className="status error">Error: {error.message}</p>;
  if (!isConnected) return <p className="status">Connecting…</p>;

  if (phase === "closing") {
    return (
      <div className="app">
        {lastResult && <p className="result">{lastResult}</p>}
        <p className="status">Closing…</p>
      </div>
    );
  }

  return (
    <div className="app">
      <h2>MCP App Demo</h2>
      {subject && (
        <p className="subject">
          Greeting: <strong>{subject}</strong>
        </p>
      )}
      <div className="actions">
        <button onClick={handleSayHello} disabled={phase === "sending"}>
          Say Hello
        </button>
        <button
          onClick={handleSayBye}
          disabled={phase === "sending"}
          className="ghost"
        >
          Say Bye
        </button>
      </div>
      {lastResult && <p className="result">{lastResult}</p>}
    </div>
  );
}
