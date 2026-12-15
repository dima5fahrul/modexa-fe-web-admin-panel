import { QueryObserver } from "@tanstack/svelte-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { queryClient } from "./queryClient";
import { refetchActivePaths } from "./resource.svelte";

afterEach(() => { queryClient.clear(); });

function seed(path: string, active: boolean) {
  const fn = vi.fn(async () => path);
  queryClient.setQueryData(["api", path], "old");
  const observer = new QueryObserver(queryClient, { queryKey: ["api", path], queryFn: fn, staleTime: Infinity });
  if (active) observer.subscribe(() => {});
  return fn;
}

describe("refetchActivePaths", () => {
  it("refetches only active queries whose path matches", async () => {
    const activeMatch = seed("/budgets/1/usage", true);
    const inactiveMatch = seed("/budgets/2/usage", false);
    const activeOther = seed("/budgets", true);
    await refetchActivePaths((p) => p.endsWith("/usage"));
    expect(activeMatch).toHaveBeenCalledTimes(1);
    expect(inactiveMatch).not.toHaveBeenCalled();
    expect(activeOther).not.toHaveBeenCalled();
  });
});
