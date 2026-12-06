import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * True only after hydration. Use it to render state that comes from
 * localStorage (session, saved lists) without server/client mismatches.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
