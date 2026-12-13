import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { join, resolve } from "node:path";

import type { BugRunContext } from "./types";

export type BrowserResponse = {
  url(): string;
  status(): number;
  headers(): Record<string, string>;
  headerValue(name: string): Promise<string | null>;
  json(): Promise<unknown>;
  request(): BrowserRequest;
};

export type BrowserWebSocketFrame = {
  payload: string | Buffer;
};

export type BrowserWebSocket = {
  url(): string;
  on(
    event: "framesent" | "framereceived",
    handler: (frame: BrowserWebSocketFrame) => void,
  ): void;
  on(event: "socketerror", handler: (error: string) => void): void;
};

export type BrowserRequest = {
  method(): string;
  url(): string;
  failure(): { errorText: string } | null;
  headerValue(name: string): Promise<string | null>;
};

export type BrowserRoute = {
  abort(): Promise<void>;
  request(): BrowserRequest;
  fetch(): Promise<BrowserResponse>;
  fulfill(options: { response: BrowserResponse }): Promise<void>;
};

export type BrowserLocator = {
  count(): Promise<number>;
  click(options?: Record<string, unknown>): Promise<void>;
  hover(options?: { position?: { x: number; y: number } }): Promise<void>;
  isVisible(): Promise<boolean>;
  textContent(): Promise<string | null>;
  boundingBox(): Promise<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>;
  locator(selector: string): BrowserLocator;
  last(): BrowserLocator;
  nth(index: number): BrowserLocator;
};

export type BrowserPage = {
  evaluate<T>(pageFunction: string): Promise<T>;
  goto(
    url: string,
    options?: { waitUntil?: string; timeout?: number },
  ): Promise<BrowserResponse | null>;
  locator(selector: string): BrowserLocator;
  on(event: "pageerror", handler: (error: Error) => void): void;
  on(event: "request", handler: (request: BrowserRequest) => void): void;
  on(event: "response", handler: (response: BrowserResponse) => void): void;
  on(event: "requestfailed", handler: (request: BrowserRequest) => void): void;
  on(event: "websocket", handler: (socket: BrowserWebSocket) => void): void;
  route(
    url: string,
    handler: (route: BrowserRoute) => Promise<void>,
  ): Promise<void>;
  unrouteAll(options: { behavior: "wait" }): Promise<void>;
  url(): string;
  waitForResponse(
    predicate: (response: BrowserResponse) => boolean,
    options?: { timeout?: number },
  ): Promise<BrowserResponse>;
  waitForTimeout(ms: number): Promise<void>;
};

type BrowserContext = {
  addInitScript(script: string): Promise<void>;
  addCookies(
    cookies: {
      name: string;
      value: string;
      url: string;
      httpOnly: boolean;
      sameSite: "Lax";
    }[],
  ): Promise<void>;
  newPage(): Promise<BrowserPage>;
  close(): Promise<void>;
};

type Browser = {
  newContext(options: {
    viewport: { width: number; height: number };
  }): Promise<BrowserContext>;
  close(): Promise<void>;
};

type PlaywrightModule = {
  chromium: {
    launch(options: {
      headless: boolean;
      channel?: "chrome";
    }): Promise<Browser>;
  };
};

type RuntimeState = {
  frontendUrl: string;
  frontend: ChildProcess;
  browser: Browser;
  output: string[];
};

let runtime: RuntimeState | undefined;
let runtimePromise: Promise<RuntimeState> | undefined;

type BrowserDiagnosticSpan = {
  start: number;
  end: number;
  replacement: string;
  secret: boolean;
};

const collectKnownSecretSpans = (
  text: string,
  knownSecrets: Iterable<string | undefined>,
  spans: BrowserDiagnosticSpan[],
) => {
  for (const secret of knownSecrets) {
    if (!secret || secret.length < 4) continue;
    let start = text.indexOf(secret);
    while (start !== -1) {
      spans.push({
        start,
        end: start + secret.length,
        replacement: "<REDACTED>",
        secret: true,
      });
      start = text.indexOf(secret, start + 1);
    }
  }
};

const renderDiagnosticSpans = (
  text: string,
  spans: BrowserDiagnosticSpan[],
) => {
  spans.sort((left, right) => left.start - right.start || left.end - right.end);
  const merged: BrowserDiagnosticSpan[] = [];
  for (const span of spans) {
    const previous = merged[merged.length - 1];
    if (previous && span.start < previous.end) {
      previous.end = Math.max(previous.end, span.end);
      // Render the entire secret union before any replacement can hide an overlap.
      previous.secret ||= span.secret;
      if (previous.secret) previous.replacement = "<REDACTED>";
    } else {
      merged.push({ ...span });
    }
  }
  const parts: string[] = [];
  let cursor = 0;
  for (const span of merged) {
    parts.push(text.slice(cursor, span.start), span.replacement);
    cursor = span.end;
  }
  parts.push(text.slice(cursor));
  return parts.join("");
};

// Shared only by browser diagnostics and the frontend output snapshot.
export const sanitizeBrowserDiagnosticText = (
  text: string,
  secrets: readonly string[] = [],
) => {
  const original = text.replace(/\u001b\[[0-9;]*m/g, "");
  const spans: BrowserDiagnosticSpan[] = [];

  // One scan consumes each entire URL, so absolute URLs cannot also match as routes.
  for (const match of original.matchAll(
    /\b(?:https?|wss?|postgres(?:ql)?|redis):\/\/[^\s<>"'`]+|\/[^\s<>"'`]+/gi,
  )) {
    const raw = match[0];
    let replacement: string;
    if (raw.startsWith("/") && !raw.startsWith("//")) {
      replacement = raw.split(/[?#]/, 1)[0];
    } else {
      try {
        const url = new URL(raw.startsWith("//") ? `https:${raw}` : raw);
        const origin = raw.startsWith("//")
          ? `//${url.host}`
          : url.origin === "null"
            ? `${url.protocol}//${url.host}`
            : url.origin;
        replacement = `${origin}${url.pathname}`;
      } catch {
        replacement = "<REDACTED_URL>";
      }
    }
    spans.push({
      start: match.index,
      end: match.index + raw.length,
      replacement,
      secret: false,
    });
  }

  const knownSecrets = new Set([
    ...secrets,
    ...Object.entries(process.env)
      .filter(([key]) =>
        /token|secret|password|cookie|credential|private.?key|api.?key|access.?key/i.test(
          key,
        ),
      )
      .map(([, value]) => value),
  ]);
  collectKnownSecretSpans(original, knownSecrets, spans);
  const safe = renderDiagnosticSpans(original, spans)
    .replace(/\bBearer\s+[^\s"',}]+/gi, "Bearer <REDACTED>")
    .replace(
      /(["']?(?:authorization|(?:set-)?cookie|auth_session|[\w-]*(?:token|secret|password|api[_-]?key))["']?\s*[:=]\s*)(?:"[^"\n]*"|'[^'\n]*'|[^\s,;}]+)/gi,
      "$1<REDACTED>",
    )
    .replace(
      /\b(authorization|(?:set-)?cookie)\s*:\s*[^\r\n]+/gi,
      "$1: <REDACTED>",
    )
    .replace(
      /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,
      "<REDACTED>",
    );
  // URL normalization can introduce a known value absent from the original text.
  const finalSpans: BrowserDiagnosticSpan[] = [];
  collectKnownSecretSpans(safe, knownSecrets, finalSpans);
  return renderDiagnosticSpans(safe, finalSpans);
};

const findTeableRoot = () => {
  const candidates = [
    process.cwd(),
    resolve(process.cwd(), "../.."),
    resolve(process.cwd(), "../../.."),
  ];
  const requireFromHere = createRequire(import.meta.url);
  const fs = requireFromHere("node:fs") as {
    existsSync(path: string): boolean;
  };
  const root = candidates.find((candidate) =>
    fs.existsSync(join(candidate, "enterprise/app-ee/package.json")),
  );
  if (!root) {
    throw new Error(
      `Cannot locate the teable-ee root from ${process.cwd()} (expected enterprise/app-ee/package.json)`,
    );
  }
  return root;
};

const reservePort = async () => {
  const server = createServer();
  server.unref();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") {
    server.close();
    throw new Error("Could not reserve a local port for the Next.js server");
  }
  const port = address.port;
  await new Promise<void>((resolveClose, rejectClose) => {
    server.close((error) => (error ? rejectClose(error) : resolveClose()));
  });
  return port;
};

const stopChild = (child: ChildProcess) => {
  if (!child.pid || child.exitCode != null) return;
  try {
    if (process.platform === "win32") {
      child.kill("SIGTERM");
    } else {
      process.kill(-child.pid, "SIGTERM");
    }
  } catch {
    child.kill("SIGTERM");
  }
};

const waitForFrontend = async (
  frontendUrl: string,
  child: ChildProcess,
  output: string[],
) => {
  const deadline = Date.now() + 180_000;
  while (Date.now() < deadline) {
    if (child.exitCode != null) {
      throw new Error(
        `Next.js exited with ${child.exitCode} before becoming ready:\n${sanitizeBrowserDiagnosticText(output.slice(-40).join(""))}`,
      );
    }
    try {
      const response = await fetch(`${frontendUrl}/auth/login`);
      if (response.status < 500) return;
    } catch {
      // The frontend is still compiling or has not bound its port yet.
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 500));
  }
  throw new Error(
    `Next.js did not become ready at ${frontendUrl}:\n${sanitizeBrowserDiagnosticText(output.slice(-40).join(""))}`,
  );
};

/**
 * `next dev` compiles a route the first time it is requested, per route pattern rather than per
 * URL, and a case's own settle budget (30s) is far shorter than that first compile: the document
 * answers, the client bundle is still building, and the case reports the page as never mounted.
 * Requesting one URL of each pattern the browser cases use pays that cost once, up front, where a
 * slow compile shows up as run setup rather than as a bug reproducing. The ids are deliberately
 * fake — a 4xx/5xx answer compiles the route just as well as a real one.
 *
 * The runtime starts inside the first browser case, so this spends that case's timeout: the
 * requests go out together and are capped well below it, and a warm-up that does not finish in
 * time costs nothing beyond the case paying its own compile, exactly as it does today.
 */
const WARM_UP_TIMEOUT_MS = 90_000;

const warmRoutes = async (frontendUrl: string, log: (line: string) => void) => {
  const routes = [
    "/space",
    "/base/bseWarmUpNotARealBase/table/tblWarmUpNotAReal/viwWarmUpNotAReal",
  ];
  const started = Date.now();
  await Promise.all(
    routes.map(async (route) => {
      const routeStarted = Date.now();
      try {
        await fetch(`${frontendUrl}${route}`, {
          signal: AbortSignal.timeout(WARM_UP_TIMEOUT_MS),
        });
      } catch {
        // A failed warm-up only means the next case pays the compile itself.
      }
      log(`[e2e-lab] route:warm ${route} ${Date.now() - routeStarted}ms`);
    }),
  );
  log(`[e2e-lab] route:warm total ${Date.now() - started}ms`);
};

const startRuntime = async (context: BugRunContext): Promise<RuntimeState> => {
  const root = findTeableRoot();
  const backendPort = new URL(context.appUrl).port;
  const frontendPort = await reservePort();
  const frontendUrl = `http://127.0.0.1:${frontendPort}`;
  const output: string[] = [];
  const frontend = spawn(
    "corepack",
    [
      "pnpm",
      "-F",
      "@teable/app-ee",
      "exec",
      "next",
      "dev",
      "-p",
      String(frontendPort),
    ],
    {
      cwd: root,
      detached: process.platform !== "win32",
      env: {
        ...process.env,
        NODE_ENV: "development",
        PORT: String(frontendPort),
        PUBLIC_ORIGIN: frontendUrl,
        SERVER_PORT: backendPort,
        SOCKET_PORT: backendPort,
        NEXT_BUILD_ENV_CSP: "false",
        NEXT_BUILD_ENV_SENTRY_ENABLED: "false",
        NEXT_BUILD_ENV_TYPECHECK: "false",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );

  const collect = (chunk: unknown) => {
    output.push(String(chunk).slice(-16_384));
    if (output.length > 200) output.shift();
  };
  frontend.stdout?.on("data", collect);
  frontend.stderr?.on("data", collect);

  try {
    await waitForFrontend(frontendUrl, frontend, output);
    await warmRoutes(frontendUrl, (line) => console.log(line));
    const requireFromApp = createRequire(
      join(root, "enterprise/app-ee/package.json"),
    );
    const { chromium } = requireFromApp("@playwright/test") as PlaywrightModule;
    const browser = await chromium.launch(
      process.env.CI
        ? { headless: true, channel: "chrome" }
        : { headless: true },
    );
    return { frontendUrl, frontend, browser, output };
  } catch (error) {
    stopChild(frontend);
    throw error;
  }
};

const getRuntime = async (context: BugRunContext) => {
  if (runtime) return runtime;
  runtimePromise ??= startRuntime(context);
  runtime = await runtimePromise;
  return runtime;
};

const sessionCookie = (value: string | string[] | undefined) => {
  const cookie = Array.isArray(value) ? value.join("; ") : value;
  const part = cookie
    ?.split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith("auth_session="));
  if (!part) {
    throw new Error(
      "The browser session did not provide an auth_session cookie",
    );
  }
  return {
    name: "auth_session",
    value: part.slice("auth_session=".length),
  };
};

export const openBrowserPage = async (
  context: BugRunContext,
  options: {
    cookie?: string | string[];
    locale?: "zh";
    captureCanvasText?: boolean;
    captureCanvasStrokes?: boolean;
  } = {},
) => {
  const state = await getRuntime(context);
  const browserContext = await state.browser.newContext({
    viewport: { width: 1440, height: 960 },
  });
  if (options.captureCanvasText) {
    await browserContext.addInitScript(`
      (() => {
        const entries = [];
        Object.defineProperty(globalThis, "__e2eLabCanvasText", {
          configurable: false,
          value: entries,
        });
        const original = CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText = function(text, x, y, maxWidth) {
          entries.push({
            text: String(text),
            x: Number(x),
            y: Number(y),
            canvasWidth: this.canvas.width,
            canvasHeight: this.canvas.height,
          });
          if (entries.length > 20000) entries.splice(0, entries.length - 20000);
          return maxWidth === undefined
            ? original.call(this, text, x, y)
            : original.call(this, text, x, y, maxWidth);
        };
      })();
    `);
  }
  if (options.captureCanvasStrokes) {
    await browserContext.addInitScript(`
      (() => {
        const entries = [];
        let points = [];
        Object.defineProperty(globalThis, "__e2eLabCanvasStrokes", {
          configurable: false,
          value: entries,
        });
        const beginPath = CanvasRenderingContext2D.prototype.beginPath;
        const moveTo = CanvasRenderingContext2D.prototype.moveTo;
        const lineTo = CanvasRenderingContext2D.prototype.lineTo;
        const stroke = CanvasRenderingContext2D.prototype.stroke;
        CanvasRenderingContext2D.prototype.beginPath = function() {
          points = [];
          return beginPath.call(this);
        };
        CanvasRenderingContext2D.prototype.moveTo = function(x, y) {
          points.push({ x: Number(x), y: Number(y) });
          return moveTo.call(this, x, y);
        };
        CanvasRenderingContext2D.prototype.lineTo = function(x, y) {
          points.push({ x: Number(x), y: Number(y) });
          return lineTo.call(this, x, y);
        };
        CanvasRenderingContext2D.prototype.stroke = function(path) {
          entries.push({
            points: points.map((point) => ({ ...point })),
            stroke: String(this.strokeStyle),
            lineWidth: Number(this.lineWidth),
            canvasWidth: this.canvas.width,
            canvasHeight: this.canvas.height,
          });
          if (entries.length > 30000) entries.splice(0, entries.length - 30000);
          return path === undefined ? stroke.call(this) : stroke.call(this, path);
        };
      })();
    `);
  }
  const cookie = sessionCookie(options.cookie ?? context.cookie);
  await browserContext.addCookies([
    {
      ...cookie,
      url: state.frontendUrl,
      httpOnly: true,
      sameSite: "Lax",
    },
    ...(options.locale
      ? [
          {
            name: "NEXT_LOCALE",
            value: options.locale,
            url: state.frontendUrl,
            httpOnly: false,
            sameSite: "Lax" as const,
          },
        ]
      : []),
  ]);
  const page = await browserContext.newPage();
  return {
    page,
    frontendUrl: state.frontendUrl,
    frontendOutput: () =>
      sanitizeBrowserDiagnosticText(state.output.join(""), [
        cookie.value,
      ]).slice(-32_768),
    close: async () => {
      try {
        // Route handlers may still be fetching or delaying a response after the probe ends.
        await page.unrouteAll({ behavior: "wait" });
      } finally {
        await browserContext.close();
      }
    },
  };
};

export const closeBrowserRuntime = async () => {
  const state = runtime;
  runtime = undefined;
  runtimePromise = undefined;
  if (!state) return;
  await state.browser.close().catch(() => undefined);
  stopChild(state.frontend);
};
