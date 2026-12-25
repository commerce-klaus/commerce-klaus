<script setup lang="ts">
import { useData, useRoute } from "vitepress"
import { computed, onMounted, onUnmounted, ref } from "vue"

import { versionHref, type VersionedTheme } from "./doc-versioning"

const props = defineProps<{ screenMenu?: boolean; menu?: boolean; notice?: boolean }>()
const { theme } = useData<VersionedTheme>()
const route = useRoute()
const root = ref<HTMLDetailsElement>()
const mounted = ref(false)
const versioning = computed(() => theme.value.docVersioning)
const selected = computed(() =>
  versioning.value.versions.find((version) => version.id === versioning.value.currentId),
)
const alternatives = computed(() =>
  versioning.value.versions.filter((version) => version.id !== versioning.value.currentId),
)
const latest = computed(() => versioning.value.versions[0])

function href(version: (typeof versioning.value.versions)[number]): string {
  return versionHref(
    version,
    route.data.relativePath,
    mounted.value ? route.query : "",
    mounted.value ? route.hash : "",
  )
}

function closeOnOutsideClick(event: PointerEvent) {
  if (root.value && event.target instanceof Node && !root.value.contains(event.target)) {
    root.value.open = false
  }
}

function closeOnEscape(event: KeyboardEvent) {
  if (event.key === "Escape" && root.value?.open && root.value.contains(document.activeElement)) {
    root.value.open = false
    root.value.querySelector("summary")?.focus()
  }
}

onMounted(() => {
  mounted.value = true
  document.addEventListener("pointerdown", closeOnOutsideClick)
  document.addEventListener("keydown", closeOnEscape)
})
onUnmounted(() => {
  document.removeEventListener("pointerdown", closeOnOutsideClick)
  document.removeEventListener("keydown", closeOnEscape)
})
</script>

<template>
  <div
    v-if="props.notice && selected && selected.id !== latest.id"
    class="doc-version-notice"
    role="note"
  >
    <span>You are reading {{ selected.label }} documentation.</span>
    <a :href="href(latest)" target="_self">View current docs &rarr;</a>
  </div>
  <li v-else-if="props.menu && selected" class="doc-version-overflow">
    <span>{{ selected.label }}</span>
    <a v-for="version in alternatives" :key="version.id" :href="href(version)" target="_self">
      {{ version.label }}
    </a>
  </li>
  <details
    v-else-if="!props.notice && selected"
    ref="root"
    class="doc-version-switcher"
    :class="{ screen: props.screenMenu }"
  >
    <summary :aria-label="`Switch documentation version, ${selected.label}`">
      <svg class="version-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="4" cy="3" r="1.5" stroke="currentColor" />
        <circle cx="4" cy="13" r="1.5" stroke="currentColor" />
        <circle cx="12" cy="3" r="1.5" stroke="currentColor" />
        <path d="M4 4.5v7M12 4.5v1C12 8 4 7 4 10" stroke="currentColor" />
      </svg>
      <span>{{ selected.shortLabel }}</span>
      <span class="vpi-chevron-down chevron" aria-hidden="true" />
    </summary>
    <ul class="version-options">
      <li v-for="version in alternatives" :key="version.id">
        <a :href="href(version)" target="_self">{{ version.label }}</a>
      </li>
    </ul>
  </details>
</template>
