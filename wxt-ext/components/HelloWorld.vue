<script lang="ts" setup>
defineProps({
  msg: {
    type: String,
    default: "Hello World",
  },
});
</script>

<template>
  <h1 class="flex border border-zinc-600 text-4xl p-8 font-bold text-blue-500">
    <span>
      {{ msg }}
    </span>
  </h1>
</template>
