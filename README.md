# Callback-ref update loop in TanStack Redact

Redact can loop when a child passes a new callback ref on each render and the
callback updates an external store that an ancestor reads with
`useSyncExternalStore`. This is a single browser page using `createRoot`.

## Reproduce

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the Redact build](http://127.0.0.1:4318/), leave the checkbox unchecked,
and click **Mount target**. The page should show **Ref attached**. Instead,
the interaction hangs and the browser console reports:

```text
Error: flushPending exceeded 50 iterations — suspected infinite update loop.
```

Reload, check **Use a stable callback ref**, and click **Mount target** again.
The page now shows **Ref attached**.

For the React control, run `pnpm dev:react` and open
[the React build](http://127.0.0.1:4317/). Click **Mount target** with the
checkbox unchecked. It shows **Ref attached**.

## What loops

React re-renders the store subscriber and reuses its unchanged child. Redact
also re-renders the child, which creates a new ref. Detaching the old ref and
attaching the new one updates the store again.

Tested with Redact 0.3.1, React and React DOM 19.3.1, esbuild 0.28.2, and
Chromium 159.0.8154.6 on macOS arm64.
