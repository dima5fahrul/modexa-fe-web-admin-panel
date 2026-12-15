// Test helper: runs a state factory (createApiResource, $derived...) inside an effect root, as a
// component would, and returns its state plus a dispose function.
import { flushSync } from "svelte";

export function inRoot<T>(factory: () => T): { state: T; dispose: () => void } {
  let state!: T;
  const dispose = $effect.root(() => { state = factory(); });
  flushSync();
  return { state, dispose };
}
