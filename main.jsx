import { useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'

let attached = false
const listeners = new Set()

function subscribe(listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function updateRef(node) {
  const next = node !== null
  if (attached === next) return
  attached = next
  for (const listener of listeners) listener()
}

function Subscriber({ children }) {
  const isAttached = useSyncExternalStore(subscribe, () => attached)
  return (
    <section>
      <p role="status">{isAttached ? 'Ref attached' : 'Waiting for ref'}</p>
      {children}
    </section>
  )
}

function RefTarget({ stable }) {
  return <div ref={stable ? updateRef : (node) => updateRef(node)}>Ref target</div>
}

function App() {
  const [mounted, setMounted] = useState(false)
  const [stable, setStable] = useState(false)

  return (
    <main>
      <h1>Callback ref and external store reproduction</h1>
      <label>
        <input type="checkbox" checked={stable} onChange={(event) => setStable(event.target.checked)} />
        Use a stable callback ref
      </label>
      <button type="button" disabled={mounted} onClick={() => setMounted(true)}>
        Mount target
      </button>
      {mounted && (
        <Subscriber>
          <RefTarget stable={stable} />
        </Subscriber>
      )}
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
