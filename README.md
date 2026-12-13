# e2e-lab

Bug regression comparison for [Teable](https://teable.io): give it a list of
teable-ee commits, it runs the same bug cases against every one of them and
answers, in a single table, "is this bug still there on this revision" — so you
can see at a glance which two revisions a fix landed between, and whether
anything that was fixed has come back.

```
| case              | issue | status | `3f2a1c` | `8b4e77` | `a1c9f0` | transition               |
| record/t1481-...  | T1481 | fixed  |    ❌    |    ❌    |    ✅    | fixed 8b4e77..a1c9f0     |
| record/t1502-...  | T1502 | open   |    ⬜    |    ⬜    |    ⬜    |                          |
| field/t1520-...   | T1520 | fixed  |    ✅    |    ✅    |    ❌    | regressed 8b4e77..a1c9f0 |
```

## How it works

The execution skeleton is teable-perf-lab's, proven in production there:

- **Injection**: this repository's `cases/`, `framework/`, `registry.ts`, and
  spec are copied into a `teableio/teable-ee` checkout and run through
  teable-ee's own e2e harness (vitest, `initApp()`, seeded auth). Cases live
  here and evolve independently; historical commits of the product need no
  knowledge of them.
- **Pinning**: refs are resolved to SHAs once, up front; every job checks out
  the pinned SHA.
- **One job per commit**: isolated database built from that commit's own
  migrations, every selected case run once on v2, one JSON payload per case
  written _before_ any assertion throws — the payloads are the source of truth,
  and failures carry the server's own error body.
- **Fail-closed report**: every planned (case × commit) cell must have exactly
  one payload. Missing evidence fails the run; it never renders as an empty
  cell someone might read as green.

**One guarded engine.** The active regression matrix runs v2 only, because that
is where fixes land. v1 is not currently executed by this workflow.

What is this repository's own: the verdict model. Each case declares the bug
it reproduces and its believed status (`open` / `fixed`); the run observes
(`absent` / `present` / `error`) and the comparison judges. Known-unfixed bugs
failing is expected and green; a fixed bug reproducing on the **gating column**
(the newest commit) is a regression and red; the same observation on an older
column is just the world before the fix. A case that errors is red everywhere,
because it observed nothing. Details: [framework/verdict.ts](framework/verdict.ts)
and [docs/operations/e2e-lab.md](docs/operations/e2e-lab.md).

## Running

```bash
gh workflow run e2e-lab.yml \
  --repo teableio/teable-e2e-lab \
  --ref main \
  -f teable_ee_commits="<sha-before-fix>,<sha-after-fix>,develop" \
  -f case_filter=all
```

Commits go oldest-first; the last one is the gating column. The table lands in
the report job's GitHub summary; `comparison.json` in the
`e2e-lab-comparison-*` artifact. Local direction-finding runs follow the localrun skill, which is not published
with this repository; ask the team for it.

The workflow enables Nest `error,warn` logging so backend exception stacks
remain available in the existing Actions console output, with native Actions
secret masking. Raw runtime logs are not added to result artifacts. This
repository is public; result artifacts must not be treated as private storage.

The T7257 user-mode-switch runner includes bounded page errors (name, message,
stack), failed HTTP/network requests, phase timestamps, successful directions,
normalized direction failures, and a frontend output snapshot in its failure
evidence. Browser diagnostics remove URL credentials, queries and fragments,
redact known secrets, and read only request-id/traceparent correlation headers.
Network listeners never capture bodies, cookies or authorization headers.
HTTP/network events add evidence only. Any page error still fails the original
checkpoint, and setup failures remain case errors.

Each regression workflow invocation also runs the deterministic synthetic
redaction proof after Node setup:

```bash
node --experimental-strip-types --test framework/browser-runtime-redaction.test.js
```

The proof imports the actual sanitizer without starting a browser or server.
It checks URL delimiters inside known secrets as well as relative auth routes,
absolute URL credentials, and the existing credential redactions. Secret and
URL spans are found in the same original text; overlapping regions containing
a secret are redacted together, even when that removes the entire URL.

### Browser dependency archives

Before runtime bootstrap, the workflow selects official Ubuntu archive/security
hosts before the independent [Kernel.org mirror](https://mirrors.kernel.org/).
This avoids prioritizing the mirror that stalled browser dependency downloads,
while retaining a fallback when `ubuntu.com` resolution fails. Ubuntu signing
keys, repository suites/components, and APT/TLS verification are unchanged.

This bootstrap belongs to the Lab workflow, not to a helper introduced by a
new EE revision: historical comparison columns must remain runnable. Browser
cases still install Chromium with `--with-deps` and execute the original case
plan; dependency errors are never treated as a successful run.

The Chromium install is bounded: APT gives up on a dead connection after 30
seconds, each install attempt is capped at 6 minutes, and the step retries
three times before failing. A stalled mirror now fails the job within about 25
minutes with a clear error instead of holding it to the two-hour job timeout.

## Adding a case

Read [.agents/README.md](.agents/README.md) — the short version: one
declarative `cases/<group>/<name>.case.ts` (data only, typed against its
runner), one same-name `.md` documenting the bug and the checkpoint, one
registry entry. Execution logic lives in `framework/runners/`. `pnpm check`
validates everything that can be validated without a teable-ee checkout,
including a full type check against the runner/config contracts.

Security-sensitive bugs are not accepted until their fix has shipped — see
[CONTRIBUTING.md](CONTRIBUTING.md).

## Repository layout

```
cases/            declarative bug cases + per-case docs
framework/        types, verdict model, checkpoint seam, runners, artifacts
registry.ts       explicit case registration
e2e-lab.e2e-spec.ts   the single injected entry point
scripts/          planner, comparison table, acceptance gate, checks
.github/          e2e-lab.yml (the run), check.yml (secrets-free PR checks)
docs/             operations guide, cross-repo dispatch status
```
