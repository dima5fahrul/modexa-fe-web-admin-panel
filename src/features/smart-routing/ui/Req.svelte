<script lang="ts">
  // P's req(): a label text with the required mark.
  let { text }: { text: string } = $props();
</script>

<span>{text} <span class="admin-required" aria-hidden="true">*</span></span>
