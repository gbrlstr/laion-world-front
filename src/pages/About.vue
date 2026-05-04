<script setup>
import MarkdownPage from "@/components/MarkdownPage.vue";
</script>

<template>
    <Transition name="panel" appear>
        <MarkdownPage title="Sobre" slug="about" />
    </Transition>
</template>
