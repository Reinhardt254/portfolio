import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const AUTHOR_EMAIL = "reinhardtlagat@gmail.com";

const PREVIOUS_PORTFOLIO_SLUGS = [
  "fetching-data-nextjs-app-router",
  "prisma-queries-that-stay-cheap",
  "contact-form-that-survives-bots",
  "react-native-lessons-shipping-small-apps",
  "session-auth-without-taking-over",
  "pairing-fastapi-with-nextjs",
  "admin-dashboard-that-feels-like-a-tool",
  "tiptap-html-readable-public-blog",
  "postgres-or-mongodb-for-portfolio-stack",
];

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function codeBlock(language: string, code: string) {
  return `<pre><code class="language-${language}">${escapeHtml(
    code.trim()
  )}</code></pre>`;
}

function p(...paragraphs: string[]) {
  return paragraphs.map((text) => `<p>${text}</p>`).join("");
}

function h2(text: string) {
  return `<h2>${text}</h2>`;
}

type SeedPost = {
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  tags: string[];
  publishedAt: string;
  content: string;
};

const posts: SeedPost[] = [
  {
    title: "Using AbortController to fix race conditions in React effects",
    slug: "abort-controller-in-react-effects",
    excerpt:
      "Fast typing and quick tab switches can return stale responses out of order. Cancelling in-flight fetches solves it cleanly.",
    category: "Frontend",
    tags: ["React", "TypeScript", "JavaScript"],
    publishedAt: "2024-02-18T09:30:00.000Z",
    content: [
      p(
        "A search input fires a request on every keystroke. The user types <code>re</code>, pauses for a split second, and finishes typing <code>react</code>. If the first request takes 400ms and the second takes 120ms, the older response lands last and overwrites the newer results.",
        "I used to patch this with a boolean <code>ignore</code> flag inside <code>useEffect</code>. That stops the stale state update, though the browser still downloads a response the page will throw away. Passing an <code>AbortController</code> signal to <code>fetch</code> cancels the network work too."
      ),
      h2("Cancel the previous request on cleanup"),
      codeBlock(
        "tsx",
        `import { useEffect, useState } from "react";

type SearchResult = {
  id: string;
  title: string;
};

export function useSearch(query: string) {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    async function run() {
      try {
        const res = await fetch(
          \`/api/search?q=\${encodeURIComponent(trimmed)}\`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error("Search failed");
        const data: SearchResult[] = await res.json();
        setResults(data);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        console.error(err);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    run();
    return () => controller.abort();
  }, [query]);

  return { results, loading };
}`
      ),
      h2("Watch the finally block"),
      p(
        "One bug I hit early on was setting <code>loading</code> to <code>false</code> inside <code>finally</code> without checking <code>controller.signal.aborted</code>. When the first effect cleaned up, it flipped the spinner off even while the second request was still running.",
        "Checking <code>controller.signal.aborted</code> before touching state avoids that flicker. If your app already uses TanStack Query or SWR, those libraries pass an abort signal into your query function for free, so wire it straight into <code>fetch</code>."
      ),
    ].join(""),
  },
  {
    title: "Composite indexes in PostgreSQL and why column order matters",
    slug: "composite-indexes-postgresql-column-order",
    excerpt:
      "A two-column index only helps the queries that match its leftmost columns. Check EXPLAIN ANALYZE before adding another one.",
    category: "Backend",
    tags: ["PostgreSQL", "SQL", "Performance"],
    publishedAt: "2024-05-29T11:15:00.000Z",
    content: [
      p(
        "When an orders table crosses a few hundred thousand rows, single-column indexes often stop carrying their weight. Most application queries filter by an owner or status and sort by a timestamp at the same time.",
        "A composite B-tree index covers both in one pass, provided the columns are in the right order."
      ),
      h2("Put equality columns before range or sort columns"),
      p(
        "Suppose your main query loads the 25 most recent invoices for one workspace. The equality filter is <code>workspace_id</code>, and the sort is <code>created_at DESC</code>."
      ),
      codeBlock(
        "sql",
        `CREATE INDEX idx_invoices_workspace_created
ON invoices (workspace_id, created_at DESC);

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total_cents, status, created_at
FROM invoices
WHERE workspace_id = 'ws_9f2a1'
ORDER BY created_at DESC
LIMIT 25;`
      ),
      p(
        "With <code>(workspace_id, created_at DESC)</code>, Postgres jumps straight to that workspace's slice in the B-tree and reads 25 rows already in order. Flip the columns to <code>(created_at DESC, workspace_id)</code> and Postgres has to scan recent invoices across every workspace until it happens to find 25 matches."
      ),
      h2("Verify against real row counts"),
      p(
        "On a tiny local database with 50 rows, Postgres will happily pick a sequential scan even when the index exists. That is normal because reading one heap page is cheaper than walking a tree. Test query plans on a realistic row count, or seed a staging copy with enough rows that the planner takes index costs seriously.",
        "Every extra index also slows down inserts and updates, so drop single-column indexes that are completely covered by the left prefix of a newer composite index."
      ),
    ].join(""),
  },
  {
    title: "Adding idempotency keys to payment and write endpoints",
    slug: "idempotency-keys-for-apis",
    excerpt:
      "Mobile networks drop right after a server commits a charge. Idempotency keys keep retries from creating duplicate records.",
    category: "Backend",
    tags: ["Node.js", "API", "TypeScript"],
    publishedAt: "2024-09-10T14:00:00.000Z",
    content: [
      p(
        "A user taps Pay on a spotty connection. Your server receives the request, creates the charge, and tries to send back a 201 response. The client times out before the response arrives, so the user taps Pay again.",
        "Without idempotency, your server treats the retry as a brand-new order. With an <code>Idempotency-Key</code> header generated by the client per checkout attempt, the server recognizes the repeat and returns the first result."
      ),
      h2("Store the key with a unique constraint"),
      codeBlock(
        "sql",
        `CREATE TABLE idempotency_keys (
  key TEXT NOT NULL,
  user_id TEXT NOT NULL,
  status_code INT NOT NULL,
  response_body JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, key)
);`
      ),
      h2("Check or insert inside the handler"),
      codeBlock(
        "ts",
        `import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const key = request.headers.get("idempotency-key")?.trim();
  const userId = await requireUserId(request);

  if (!key) {
    return NextResponse.json(
      { error: "Missing Idempotency-Key header" },
      { status: 400 }
    );
  }

  const cached = await db.idempotencyKey.findUnique({
    where: { userId_key: { userId, key } },
  });

  if (cached) {
    return NextResponse.json(cached.responseBody, {
      status: cached.statusCode,
    });
  }

  const payload = await request.json();
  const order = await createOrder(userId, payload);

  await db.idempotencyKey.create({
    data: {
      userId,
      key,
      statusCode: 201,
      responseBody: order,
    },
  });

  return NextResponse.json(order, { status: 201 });
}`
      ),
      p(
        "For high-concurrency endpoints, wrap the check and write in a database transaction or insert a pending lock row first so two simultaneous retries do not both run <code>createOrder</code>. Also scope keys by user ID so one account can never collide with another account's key, and prune keys older than 24 or 48 hours on a scheduled job."
      ),
    ].join(""),
  },
  {
    title: "Discriminated unions beat boolean flag bags in TypeScript",
    slug: "discriminated-unions-in-typescript",
    excerpt:
      "Modeling async UI states with three booleans lets impossible combinations slip through. A tagged union makes the compiler catch them.",
    category: "Programming",
    tags: ["TypeScript", "React", "Frontend"],
    publishedAt: "2024-12-04T10:20:00.000Z",
    content: [
      p(
        "Most frontend codebases have a state object that looks like <code>{ isLoading: boolean; error: string | null; data: Invoice | null }</code>. It starts fine, then a bug leaves <code>isLoading: true</code> and <code>error: \"Timeout\"</code> set at the same time, and the screen renders both a spinner and an error banner."
      ),
      h2("Represent each state as its own branch"),
      codeBlock(
        "ts",
        `type RequestState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: T };`
      ),
      p(
        "Now <code>data</code> only exists when <code>status</code> is <code>\"ready\"</code>, and <code>message</code> only exists when <code>status</code> is <code>\"error\"</code>. TypeScript narrows the object automatically in a <code>switch</code> statement."
      ),
      codeBlock(
        "tsx",
        `function InvoicePanel({ state }: { state: RequestState<Invoice> }) {
  switch (state.status) {
    case "idle":
      return <p>Select an invoice to inspect.</p>;
    case "loading":
      return <Spinner />;
    case "error":
      return <p role="alert">{state.message}</p>;
    case "ready":
      return <InvoiceDetails invoice={state.data} />;
  }
}`
      ),
      p(
        "If you later add a <code>\"refreshing\"</code> branch that keeps the previous data on screen while fetching an update, the compiler flags every component that forgot to handle it. You get that check without writing extra runtime guards or defensive optional chains everywhere."
      ),
    ].join(""),
  },
  {
    title: "Keeping React Native lists usable on flaky mobile connections",
    slug: "flaky-networks-react-native-lists",
    excerpt:
      "Mobile connections drop in elevators and on commuter rides. Explicit timeouts, retry controls, and careful FlatList pagination make apps feel solid.",
    category: "Mobile",
    tags: ["React Native", "Mobile", "JavaScript"],
    publishedAt: "2025-03-19T08:45:00.000Z",
    content: [
      p(
        "Testing a React Native app on office Wi-Fi hides half the problems users run into. On 3G or spotty 4G, requests hang for 30 seconds, scroll pagination fires three times in a row, and users stare at a blank footer wondering if the app froze."
      ),
      h2("Add an explicit timeout to fetch"),
      codeBlock(
        "ts",
        `export async function fetchWithTimeout<T>(
  url: string,
  timeoutMs = 10000
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(\`HTTP \${response.status}\`);
    }
    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}`
      ),
      h2("Guard onEndReached against double fires"),
      p(
        "In <code>FlatList</code>, <code>onEndReached</code> can fire multiple times while a page is still loading. Keep a ref or boolean guard so you only request the next cursor once, and show a retry button in <code>ListFooterComponent</code> when a page fails."
      ),
      codeBlock(
        "tsx",
        `const loadingMoreRef = useRef(false);

async function loadNextPage() {
  if (loadingMoreRef.current || !nextCursor) return;
  loadingMoreRef.current = true;
  setFooterError(null);

  try {
    const page = await fetchWithTimeout<FeedPage>(
      \`\${API_URL}/feed?cursor=\${encodeURIComponent(nextCursor)}\`
    );
    setItems((prev) => [...prev, ...page.items]);
    setNextCursor(page.nextCursor);
  } catch {
    setFooterError("Could not load more items.");
  } finally {
    loadingMoreRef.current = false;
  }
}`
      ),
      p(
        "Keep whatever items are already loaded on screen when a refresh fails. Wiping a populated list to show a full-screen error screen is one of the fastest ways to frustrate someone on a bad connection."
      ),
    ].join(""),
  },
  {
    title: "Validating API boundaries cleanly with FastAPI and Pydantic",
    slug: "validating-payloads-fastapi-pydantic",
    excerpt:
      "Push normalization and input checks into Pydantic models so route handlers stay short and predictable.",
    category: "Backend",
    tags: ["FastAPI", "Python", "API"],
    publishedAt: "2025-06-25T13:10:00.000Z",
    content: [
      p(
        "When validation lives inside route functions, handlers quickly grow into walls of <code>if</code> statements that strip whitespace, lowercase emails, and check date ranges. Moving those rules into Pydantic models keeps the endpoints focused on business logic and gives callers consistent 422 errors."
      ),
      h2("Normalize at the model layer"),
      codeBlock(
        "python",
        `from datetime import date
from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator

class CreateBookingRequest(BaseModel):
    guest_name: str = Field(min_length=2, max_length=100)
    guest_email: EmailStr
    check_in: date
    check_out: date
    guests: int = Field(ge=1, le=10)

    @field_validator("guest_name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        cleaned = " ".join(value.split())
        if len(cleaned) < 2:
            raise ValueError("Name must contain at least two characters")
        return cleaned

    @model_validator(mode="after")
    def validate_dates(self) -> "CreateBookingRequest":
        if self.check_out <= self.check_in:
            raise ValueError("check_out must be after check_in")
        return self`
      ),
      h2("Keep the route thin"),
      codeBlock(
        "python",
        `from fastapi import FastAPI, status

app = FastAPI()

@app.post("/bookings", status_code=status.HTTP_201_CREATED)
async def create_booking(payload: CreateBookingRequest):
    booking = await booking_service.create(payload)
    return {"id": booking.id, "status": booking.status}`
      ),
      p(
        "One habit that pays off: use separate Pydantic models for request bodies and responses. Returning database ORM objects directly works on day one, then leaks internal columns the first time someone adds a field to the table."
      ),
    ].join(""),
  },
  {
    title: "Switching from offset pagination to cursor pagination",
    slug: "cursor-pagination-over-offset",
    excerpt:
      "OFFSET slows down on deep pages and duplicates rows whenever new items arrive. Keyset cursors fix both.",
    category: "Backend",
    tags: ["PostgreSQL", "Prisma", "API"],
    publishedAt: "2025-10-14T15:30:00.000Z",
    content: [
      p(
        "<code>LIMIT 20 OFFSET 40</code> is easy to write, which is why most APIs start there. Two problems show up as soon as traffic grows. First, Postgres still has to walk and discard all skipped rows, so page 500 is much slower than page 1. Second, if a new record is inserted while a user is reading page 1, the last item from page 1 shifts down and appears again at the top of page 2."
      ),
      h2("Paginate from the last seen row"),
      p(
        "Cursor pagination passes an opaque marker pointing to the last row on the current page. When sorting by <code>created_at DESC</code>, include <code>id DESC</code> as a tiebreaker so two rows with the same timestamp never swap places."
      ),
      codeBlock(
        "sql",
        `SELECT id, title, created_at
FROM posts
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 21;`
      ),
      p(
        "Fetch one extra row (21 for a page size of 20). If 21 rows come back, there is a next page, so slice the response to 20 and encode the 20th row's timestamp and ID as the next cursor."
      ),
      codeBlock(
        "ts",
        `export function encodeCursor(row: { createdAt: Date; id: string }) {
  return Buffer.from(
    JSON.stringify({ t: row.createdAt.toISOString(), id: row.id })
  ).toString("base64url");
}

export function decodeCursor(cursor: string) {
  const parsed = JSON.parse(
    Buffer.from(cursor, "base64url").toString("utf8")
  );
  return { createdAt: new Date(parsed.t), id: String(parsed.id) };
}`
      ),
      p(
        "Offset pagination still has a place in admin tables where someone needs to jump straight to page 7. For feeds, logs, and activity streams where users move forward through time, cursor pagination stays fast at any depth."
      ),
    ].join(""),
  },
  {
    title: "Making keyboard focus and modals behave properly on the web",
    slug: "keyboard-focus-and-modals",
    excerpt:
      "Most broken dialogs fail on two basics: focus escapes to the background page, and closing the modal drops focus back to the top of the document.",
    category: "Frontend",
    tags: ["UI/UX", "Accessibility", "CSS"],
    publishedAt: "2026-02-09T09:00:00.000Z",
    content: [
      p(
        "Building a modal with a fixed <code>div</code> and a dark backdrop takes ten lines of CSS, so teams do it from scratch all the time. Then someone hits Tab, and focus wanders behind the backdrop into links they cannot see. They hit Escape, nothing closes. Or they click Cancel and their keyboard focus resets to the browser address bar."
      ),
      h2("What a dialog actually needs"),
      p(
        "Four behaviors cover almost every real bug: move focus inside the dialog when it opens, keep Tab cycling inside it, close on Escape (unless an async delete is mid-flight), and restore focus to the button that opened it.",
        "Modern browsers support the native <code>&lt;dialog&gt;</code> element with <code>showModal()</code>, which gives you backdrop handling, Escape dismissal, and inert background behavior out of the box. In React apps, Radix Dialog or AlertDialog handles those details consistently across browsers."
      ),
      codeBlock(
        "tsx",
        `<AlertDialog open={open} onOpenChange={setOpen}>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Delete webhook?</AlertDialogTitle>
      <AlertDialogDescription>
        Delivery logs for this endpoint will stop immediately.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction onClick={handleDelete}>
        Delete
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`
      ),
      h2("Leave focus rings visible for keyboard users"),
      p(
        "If a default outline looks loud on mouse clicks, use <code>:focus-visible</code> so keyboard navigation stays clear without showing a ring on every pointer tap."
      ),
      codeBlock(
        "css",
        `.icon-button:focus-visible {
  outline: 2px solid var(--link);
  outline-offset: 2px;
}`
      ),
      p(
        "Test every new dialog once without touching the mouse. Ten seconds of Tab, Shift+Tab, Enter, and Escape catches issues that code review usually misses."
      ),
    ].join(""),
  },
  {
    title: "Structured logging in Node.js so production errors are searchable",
    slug: "structured-logging-nodejs",
    excerpt:
      "Plain console.log strings are hard to filter under load. Emit JSON logs with a request ID and duration so you can trace one failing call.",
    category: "Backend",
    tags: ["Node.js", "TypeScript", "Debugging"],
    publishedAt: "2026-05-11T12:15:00.000Z",
    content: [
      p(
        "<code>console.log(\"failed to update user\", userId)</code> looks fine in local development when one request hits the server every few seconds. In production with hundreds of concurrent calls, two lines from the same request end up separated by fifty unrelated lines, and grep turns into guesswork."
      ),
      h2("Log one JSON object per event"),
      p(
        "Switching to structured JSON logs takes almost no setup. Include a request ID, the route, a duration in milliseconds, and the error name and stack when something throws."
      ),
      codeBlock(
        "ts",
        `type LogLevel = "info" | "warn" | "error";

export function log(
  level: LogLevel,
  event: string,
  fields: Record<string, unknown> = {}
) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    event,
    ...fields,
  };

  const line = JSON.stringify(entry);
  if (level === "error") {
    console.error(line);
  } else {
    console.log(line);
  }
}`
      ),
      h2("Attach a request ID at the entry point"),
      codeBlock(
        "ts",
        `import crypto from "node:crypto";

export async function withRequestLogging(
  request: Request,
  handler: (requestId: string) => Promise<Response>
) {
  const requestId =
    request.headers.get("x-request-id") ?? crypto.randomUUID();
  const start = performance.now();

  try {
    const response = await handler(requestId);
    log("info", "http_request", {
      requestId,
      method: request.method,
      path: new URL(request.url).pathname,
      status: response.status,
      durationMs: Math.round(performance.now() - start),
    });
    return response;
  } catch (err) {
    const error = err as Error;
    log("error", "http_request_failed", {
      requestId,
      method: request.method,
      path: new URL(request.url).pathname,
      durationMs: Math.round(performance.now() - start),
      errorName: error.name,
      errorMessage: error.message,
      stack: error.stack,
    });
    throw err;
  }
}`
      ),
      p(
        "Never log raw authorization headers, session cookies, or full request bodies that might contain passwords. Once your logs are JSON, filtering by <code>requestId</code> or <code>status >= 500</code> in any log viewer takes two seconds."
      ),
    ].join(""),
  },
  {
    title: "How CSS Grid minmax() stops cards from breaking on narrow screens",
    slug: "css-grid-minmax-responsive-cards",
    excerpt:
      "Using min(100%, 280px) inside auto-fit gives you a responsive card grid without a stack of media queries or horizontal overflow.",
    category: "Frontend",
    tags: ["CSS", "UI/UX", "Frontend"],
    publishedAt: "2024-01-19T10:15:00.000Z",
    content: [
      p(
        "Writing <code>repeat(auto-fit, minmax(280px, 1fr))</code> works fine on desktop and most phones until someone opens your page on a 320px screen with side padding. Because 280px plus padding is wider than the viewport, the track refuses to shrink and the whole page grows a horizontal scrollbar.",
        "Wrapping the minimum track size in <code>min()</code> keeps the minimum from ever exceeding the container width."
      ),
      h2("Clamp the minimum track width to the container"),
      codeBlock(
        "css",
        `.card-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
}

.card-grid > * {
  min-width: 0;
}`
      ),
      h2("Do not forget min-width: 0 on grid children"),
      p(
        "Grid items default to <code>min-width: auto</code>, which means a long URL or a code block inside a card can push the column past its allotted <code>1fr</code> share. Setting <code>min-width: 0</code> on direct children lets text truncate and scrollable code blocks stay inside their borders.",
        "Between those two rules, most card grids stop needing custom breakpoints at 640px, 768px, and 1024px."
      ),
    ].join(""),
  },
  {
    title: "Preventing N+1 queries when loading nested records",
    slug: "preventing-n-plus-one-queries",
    excerpt:
      "Fetching a list of 30 rows and then querying a relation inside a loop turns one page load into 31 database round trips.",
    category: "Backend",
    tags: ["SQL", "Prisma", "Performance"],
    publishedAt: "2024-04-08T13:40:00.000Z",
    content: [
      p(
        "An N+1 query sneaks in whenever code loads a parent list and then hits the database once per item to fetch counts, authors, or tags. Locally with 5 rows and a 1ms loopback socket, nobody notices. Over a managed cloud database with 15ms network latency, 40 items turn into 600ms of pure waiting."
      ),
      h2("The slow loop"),
      codeBlock(
        "ts",
        `// Avoid: 1 query for projects + N queries for task counts
const projects = await prisma.project.findMany({ take: 30 });

const enriched = await Promise.all(
  projects.map(async (project) => {
    const openTasks = await prisma.task.count({
      where: { projectId: project.id, done: false },
    });
    return { ...project, openTasks };
  })
);`
      ),
      h2("Batch the counts in one query"),
      codeBlock(
        "ts",
        `const projects = await prisma.project.findMany({ take: 30 });
const projectIds = projects.map((p) => p.id);

const counts = await prisma.task.groupBy({
  by: ["projectId"],
  where: {
    projectId: { in: projectIds },
    done: false,
  },
  _count: { _all: true },
});

const countByProject = new Map(
  counts.map((row) => [row.projectId, row._count._all])
);

const enriched = projects.map((project) => ({
  ...project,
  openTasks: countByProject.get(project.id) ?? 0,
}));`
      ),
      p(
        "In raw SQL, a <code>LEFT JOIN</code> against a grouped subquery does the same job in one round trip. Turn on Prisma query logging in development for a day and watch your terminal during a normal page load. Seeing the same <code>SELECT</code> print twenty times in a row makes N+1 bugs obvious immediately."
      ),
    ].join(""),
  },
  {
    title: "Writing Express middleware that catches async errors",
    slug: "express-async-error-middleware",
    excerpt:
      "In Express 4, a rejected promise inside a route handler leaves the request hanging unless you forward the error to next().",
    category: "Backend",
    tags: ["Node.js", "Express", "TypeScript"],
    publishedAt: "2024-07-15T16:10:00.000Z",
    content: [
      p(
        "Express 4 was written before <code>async/await</code> existed, so it only catches synchronous throws automatically. If an <code>async</code> route throws after an <code>await</code>, the promise rejects unhandled and the HTTP client hangs until the gateway times out.",
        "Express 5 fixes this, though plenty of production services still run Express 4. A small wrapper and a central error handler keep routes clean."
      ),
      h2("Wrap async handlers once"),
      codeBlock(
        "ts",
        `import type { Request, Response, NextFunction, RequestHandler } from "express";

type AsyncHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<unknown>;

export function asyncHandler(fn: AsyncHandler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}`
      ),
      h2("Centralize status codes in one error middleware"),
      codeBlock(
        "ts",
        `export class HttpError extends Error {
  constructor(public statusCode: number, message: string) {
    super(message);
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof HttpError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  console.error(err);
  res.status(500).json({ error: "Internal server error" });
}`
      ),
      p(
        "Register <code>errorHandler</code> as the very last <code>app.use(...)</code> call and keep all four parameters in its signature. Express checks <code>fn.length === 4</code> to tell error middleware apart from normal middleware."
      ),
    ].join(""),
  },
  {
    title: "Multi-stage Docker builds for smaller Node.js images",
    slug: "multistage-docker-builds-nodejs",
    excerpt:
      "Shipping build tools and devDependencies in production containers bloats deploy times. Split dependency install, build, and runtime into stages.",
    category: "DevOps",
    tags: ["Docker", "Node.js", "Performance"],
    publishedAt: "2024-10-27T08:50:00.000Z",
    content: [
      p(
        "A single-stage Dockerfile that runs <code>npm install</code> and <code>npm run build</code> on top of <code>node:22</code> easily passes 1.2GB. It ships TypeScript compilers, test runners, build caches, and source files that the running server never touches.",
        "Splitting the Dockerfile into a builder stage and a slim runtime stage cuts the image down to a couple hundred megabytes and shrinks the attack surface."
      ),
      h2("Separate build tools from the runtime image"),
      codeBlock(
        "dockerfile",
        `FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
USER node
COPY --from=builder --chown=node:node /app/package.json ./
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist
EXPOSE 3000
CMD ["node", "dist/server.js"]`
      ),
      h2("Add a .dockerignore before anything else"),
      p(
        "Always ignore <code>node_modules</code>, <code>.git</code>, <code>.env</code>, and local build directories in <code>.dockerignore</code>. Otherwise Docker copies gigabytes of local files into the build context before running line one, and accidental secrets in <code>.env</code> can leak into image layers."
      ),
    ].join(""),
  },
  {
    title: "Using git bisect to find the exact commit that broke a build",
    slug: "git-bisect-finding-regressions",
    excerpt:
      "When a bug appeared sometime in the last 60 commits, binary search with git bisect finds the culprit in six steps.",
    category: "Programming",
    tags: ["Git", "Debugging", "Productivity"],
    publishedAt: "2025-01-30T11:05:00.000Z",
    content: [
      p(
        "Scrolling through dozens of merged PRs trying to guess which refactor broke date parsing wastes an afternoon. If you know one commit where things worked and one where they broke, <code>git bisect</code> binary-searches the history for you.",
        "Sixty-four commits take at most six checks."
      ),
      h2("Run it manually when you need to eyeball the UI"),
      codeBlock(
        "bash",
        `git bisect start
git bisect bad HEAD
git bisect good v1.4.0

# Test the checked-out commit, then mark it:
git bisect good   # if it works
git bisect bad    # if the bug is present

# Return to your original branch once git prints the commit:
git bisect reset`
      ),
      h2("Automate it with a test command"),
      p(
        "If a failing unit test or build script reproduces the bug, hand that command to <code>git bisect run</code> and let Git do the whole search unattended."
      ),
      codeBlock(
        "bash",
        `git bisect start HEAD v1.4.0
git bisect run npm test -- src/dates.test.ts`
      ),
      p(
        "Any exit code of 0 tells Git the commit is good. Exit codes 1 through 127 (except 125) mark it bad. Exit code 125 skips a commit that cannot even compile so a broken intermediate commit does not derail the search."
      ),
    ].join(""),
  },
  {
    title: "Rate limiting public API routes with Redis sliding windows",
    slug: "redis-sliding-window-rate-limiting",
    excerpt:
      "In-memory Maps reset on every deploy and break across multiple instances. A small Redis sorted-set limiter stays accurate across nodes.",
    category: "Backend",
    tags: ["Redis", "Node.js", "Security"],
    publishedAt: "2025-05-06T14:25:00.000Z",
    content: [
      p(
        "Storing request counts in a JavaScript <code>Map</code> works on a single server, until your app scales to three containers or runs on serverless functions where memory disappears between cold starts. Moving the counter to Redis gives every instance the same view of traffic."
      ),
      h2("Track timestamps in a Redis sorted set"),
      p(
        "A fixed 1-minute bucket allows a burst of 2x traffic right across the minute boundary (for example at 12:00:59 and 12:01:01). A sliding window using a sorted set removes timestamps older than the window and counts what remains in one pipeline."
      ),
      codeBlock(
        "ts",
        `import type Redis from "ioredis";

export async function checkRateLimit(
  redis: Redis,
  identifier: string,
  limit = 60,
  windowMs = 60_000
) {
  const now = Date.now();
  const windowStart = now - windowMs;
  const key = \`ratelimit:\${identifier}\`;
  const member = \`\${now}-\${Math.random().toString(36).slice(2, 8)}\`;

  const results = await redis
    .multi()
    .zremrangebyscore(key, 0, windowStart)
    .zadd(key, now, member)
    .zcard(key)
    .pexpire(key, windowMs)
    .exec();

  const count = Number(results?.[2]?.[1] ?? 0);
  return {
    allowed: count <= limit,
    remaining: Math.max(0, limit - count),
  };
}`
      ),
      p(
        "Return a <code>429 Too Many Requests</code> status along with a <code>Retry-After</code> header when <code>allowed</code> is false. For authenticated routes, key on the user ID; for login and signup endpoints, key on the client IP behind your trusted proxy header."
      ),
    ].join(""),
  },
  {
    title: "Using MongoDB aggregation pipelines for grouped reporting",
    slug: "mongodb-aggregation-pipelines-reporting",
    excerpt:
      "Pulling ten thousand documents into Node.js just to sum revenue by month wastes memory and bandwidth. Let MongoDB aggregate them first.",
    category: "Backend",
    tags: ["MongoDB", "Node.js", "Backend"],
    publishedAt: "2025-08-22T10:00:00.000Z",
    content: [
      p(
        "When teams first build a reporting screen on MongoDB, they often fetch every matching document with <code>find()</code> and reduce the array in JavaScript. That holds up for a few hundred documents and falls over once a customer has a year of transactions.",
        "Aggregation pipelines push filtering, grouping, and sorting down to the database so Node.js only receives the final summary rows."
      ),
      h2("Filter early so indexes still help"),
      p(
        "Always place <code>$match</code> as the first stage in the pipeline. MongoDB can use a compound index on <code>{ organizationId: 1, paidAt: 1 }</code> to narrow the scan before <code>$group</code> ever sees a document."
      ),
      codeBlock(
        "ts",
        `const monthlyRevenue = await db
  .collection("invoices")
  .aggregate([
    {
      $match: {
        organizationId,
        status: "paid",
        paidAt: { $gte: startOfYear },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: "$paidAt" },
          month: { $month: "$paidAt" },
        },
        totalCents: { $sum: "$amountCents" },
        invoiceCount: { $sum: 1 },
      },
    },
    {
      $sort: { "_id.year": 1, "_id.month": 1 },
    },
  ])
  .toArray();`
      ),
      p(
        "Run <code>.explain(\"executionStats\")</code> on any pipeline that powers a dashboard chart. Checking <code>totalDocsExamined</code> against the actual matched count tells you right away whether your first <code>$match</code> stage is hitting an index."
      ),
    ].join(""),
  },
  {
    title: "Writing React tests around user behavior and visible text",
    slug: "testing-react-components-user-behavior",
    excerpt:
      "Tests tied to component state names or CSS classes break on every refactor. Query by accessible roles and labels so tests verify what users see.",
    category: "Frontend",
    tags: ["React", "Testing", "TypeScript"],
    publishedAt: "2025-12-11T15:00:00.000Z",
    content: [
      p(
        "Early in my career I wrote component tests that checked internal hook state and asserted on class names like <code>.btn-primary-active</code>. Every time we renamed a prop or tweaked styling, twenty tests turned red even though the screen still worked fine.",
        "Testing Library pushed me toward a simpler rule: interact with the component the way a person does, through labels, roles, and visible feedback."
      ),
      h2("Assert on roles, labels, and outcomes"),
      codeBlock(
        "tsx",
        `import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { InviteForm } from "./InviteForm";

test("shows a validation message when email is empty", async () => {
  const user = userEvent.setup();
  const onSubmit = jest.fn();

  render(<InviteForm onSubmit={onSubmit} />);

  await user.click(screen.getByRole("button", { name: /send invite/i }));

  expect(screen.getByRole("alert")).toHaveTextContent(/enter an email/i);
  expect(onSubmit).not.toHaveBeenCalled();
});

test("submits a valid email address", async () => {
  const user = userEvent.setup();
  const onSubmit = jest.fn().mockResolvedValue(undefined);

  render(<InviteForm onSubmit={onSubmit} />);

  await user.type(screen.getByLabelText(/email/i), "ada@example.com");
  await user.click(screen.getByRole("button", { name: /send invite/i }));

  expect(onSubmit).toHaveBeenCalledWith("ada@example.com");
});`
      ),
      p(
        "A nice side effect of querying with <code>getByRole</code> and <code>getByLabelText</code> is that inaccessible markup becomes annoying to test. If you cannot find an input by its label or a button by its accessible name, screen readers cannot either."
      ),
    ].join(""),
  },
  {
    title: "Graceful shutdowns in Node.js HTTP servers",
    slug: "graceful-shutdown-nodejs-servers",
    excerpt:
      "Killing a Node process on SIGTERM drops active requests mid-flight. Stop accepting new connections, finish in-flight work, and close DB pools cleanly.",
    category: "Backend",
    tags: ["Node.js", "TypeScript", "Backend"],
    publishedAt: "2026-03-17T09:45:00.000Z",
    content: [
      p(
        "Every deploy or container restart sends <code>SIGTERM</code> to your running Node.js process before forcing it down. If your server ignores that signal, clients talking to your API during a deploy see abrupt socket resets and half-finished writes."
      ),
      h2("Drain active requests before closing connections"),
      codeBlock(
        "ts",
        `import http from "node:http";
import { prisma } from "./db";

const server = http.createServer(app);
let shuttingDown = false;

async function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(\`Received \${signal}, closing server\`);

  const forceExit = setTimeout(() => {
    console.error("Timed out waiting for requests to finish");
    process.exit(1);
  }, 10_000);
  forceExit.unref();

  server.close(async (err) => {
    if (err) {
      console.error("Error closing HTTP server", err);
      process.exit(1);
    }
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));`
      ),
      p(
        "Calling <code>forceExit.unref()</code> lets Node exit as soon as <code>server.close</code> and <code>prisma.$disconnect()</code> complete, while still guaranteeing the process will not hang forever if a keep-alive socket refuses to close."
      ),
    ].join(""),
  },
  {
    title: "Storing timestamps in UTC and formatting dates in the browser",
    slug: "utc-timestamps-and-browser-formatting",
    excerpt:
      "Mixing server local time with user timezones causes off-by-one-day bugs. Keep database columns in UTC and format with Intl.DateTimeFormat.",
    category: "Full Stack",
    tags: ["JavaScript", "PostgreSQL", "TypeScript"],
    publishedAt: "2026-06-24T11:30:00.000Z",
    content: [
      p(
        "An event scheduled for 11:30 PM in Nairobi shows up on the next day for someone in UTC, or the wrong hour after a daylight-saving shift in Europe. Most timezone bugs come from converting timestamps too early on the backend or storing naive strings without an offset."
      ),
      h2("Use TIMESTAMPTZ in Postgres"),
      codeBlock(
        "sql",
        `CREATE TABLE appointments (
  id TEXT PRIMARY KEY,
  starts_at TIMESTAMPTZ NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'UTC'
);`
      ),
      p(
        "Postgres stores <code>TIMESTAMPTZ</code> internally in UTC and returns unambiguous ISO-8601 strings over JSON. For future recurring events like a weekly 9:00 AM standup, also store the IANA timezone name (such as <code>Africa/Nairobi</code> or <code>America/New_York</code>) so daylight-saving rule changes do not shift the wall-clock hour."
      ),
      h2("Format at the edge with Intl.DateTimeFormat"),
      codeBlock(
        "ts",
        `export function formatLocalDateTime(isoString: string, locale = "en-US") {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(isoString));
}`
      ),
      p(
        "One catch in Next.js and React SSR: formatting with the browser's local timezone during initial render can cause a hydration mismatch if the server runs in UTC. Format user-local times inside a client effect, or render a consistent UTC date string for static metadata like article publish dates."
      ),
    ].join(""),
  },
];

async function upsertCategory(name: string) {
  const slug = name.toLowerCase().replace(/\s+/g, "-");
  return prisma.blogCategory.upsert({
    where: { slug },
    update: { name },
    create: {
      name,
      slug,
      description: `${name} posts`,
    },
  });
}

async function upsertTag(name: string) {
  const existing = await prisma.blogTag.findFirst({ where: { name } });
  if (existing) return existing;
  return prisma.blogTag.create({ data: { name } });
}

async function main() {
  const author = await prisma.user.findUnique({
    where: { email: AUTHOR_EMAIL },
  });

  if (!author) {
    throw new Error(`Author not found for ${AUTHOR_EMAIL}`);
  }

  const deleted = await prisma.blog.deleteMany({
    where: { slug: { in: PREVIOUS_PORTFOLIO_SLUGS } },
  });

  if (deleted.count > 0) {
    console.log(`Removed ${deleted.count} previous seeded posts`);
  }

  for (const post of posts) {
    const category = await upsertCategory(post.category);
    const existing = await prisma.blog.findUnique({
      where: { slug: post.slug },
    });

    const publishedAt = new Date(post.publishedAt);
    const data = {
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      status: "published",
      featuredImage: null as string | null,
      categoryId: category.id,
      authorId: author.id,
      publishedAt,
      createdAt: publishedAt,
      updatedAt: publishedAt,
    };

    const blog = existing
      ? await prisma.blog.update({
          where: { id: existing.id },
          data: {
            title: data.title,
            excerpt: data.excerpt,
            content: data.content,
            status: data.status,
            categoryId: data.categoryId,
            publishedAt: data.publishedAt,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          },
        })
      : await prisma.blog.create({ data });

    await prisma.blogPostTag.deleteMany({ where: { blogId: blog.id } });

    for (const tagName of post.tags) {
      const tag = await upsertTag(tagName);
      await prisma.blogPostTag.create({
        data: {
          blogId: blog.id,
          tagId: tag.id,
        },
      });
    }

    console.log(`Seeded: ${post.title} (${post.publishedAt.slice(0, 10)})`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
