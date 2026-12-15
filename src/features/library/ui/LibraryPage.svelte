<script lang="ts">
  import type { RouteSnapshot } from "sv-router";
  import { libraryKind } from "../domain/library";
  import LibraryManager from "./LibraryManager.svelte";

  // One route module for /prompt-repository and /skills-repository. The prototype has two pages
  // (P:PromptRepositoryPage, P:SkillsRepositoryPage), so switching starts over: {#key} remounts per kind.
  let { route }: { route: RouteSnapshot } = $props();
  const kind = $derived(libraryKind(route.pathname));
</script>

{#key kind}<LibraryManager {kind} />{/key}
