<script lang="ts" setup>
import { ref } from "vue";

defineProps({
  msg: {
    type: String,
    default: "Hello World",
  },
});

const count = ref(0);
</script>

<template>
  <h1 class="flex border border-zinc-600 p-8 font-bold text-pink-500">
    {{ msg }}
    {{ count }}
  </h1>
</template>
