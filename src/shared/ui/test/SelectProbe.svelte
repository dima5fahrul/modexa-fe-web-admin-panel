<script lang="ts">
  import Select from "../Select.svelte";
  type Option = { value: string; label: string; disabled?: boolean };
  const DEFAULT_OPTIONS: Option[] = [
    { value: "", label: "Pick one" },
    { value: "a", label: "Alpha" },
    { value: "b", label: "Beta", disabled: true },
    { value: "c", label: "Gamma" },
  ];
  let { initial = "", onValueChange = () => {}, options = DEFAULT_OPTIONS }: { initial?: string; onValueChange?: (v: string) => void; options?: Option[] } = $props();
  // svelte-ignore state_referenced_locally
  let value = $state(initial);
</script>

<Select label="Scope" {value} onValueChange={(v) => { value = v; onValueChange(v); }} {options} />
