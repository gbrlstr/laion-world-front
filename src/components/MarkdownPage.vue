<script setup>
import { computed, ref, onMounted } from "vue";
import { marked } from "marked";
import LegalPanel from "@/components/LegalPanel.vue";

const props = defineProps({
    title: { type: String, default: null },
    slug: { type: String, required: true },
    close: { type: Function, default: null },
});

const html = ref("");
const apiTitle = ref("");
const loading = ref(true);

const resolvedTitle = computed(() => props.title ?? apiTitle.value);

// Dynamically import all markdown files from the assets folder
const modules = import.meta.glob("../assets/markdown/*.md", {
    query: "?raw",
    import: "default",
    eager: false,
});

onMounted(async () => {
    try {
        const path = `../assets/markdown/${props.slug}.md`;
        const loadMd = modules[path];

        if (loadMd) {
            const data = await loadMd();
            html.value = data ? marked.parse(data) : "";
        } else {
            console.error(`Markdown file not found: ${path}`);
            html.value = `<p class="text-red-500">Erro: Arquivo "${props.slug}.md" não encontrado.</p>`;
        }
    } catch (error) {
        console.error("Failed to load markdown", error);
        html.value = `<p class="text-red-500">Erro ao carregar o conteúdo.</p>`;
    } finally {
        loading.value = false;
    }
});
</script>

<template>
    <LegalPanel :title="resolvedTitle" :close="close">
        <div v-if="loading" class="flex flex-1 items-center justify-center">
            <svg class="size-6 animate-spin text-yellow-400" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" stroke-opacity="0.25" />
                <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
            </svg>
        </div>
        <section v-else class="markdown body-sm leading-[1.4] faded-text mt-10">
            <div v-html="html" />
        </section>
    </LegalPanel>
</template>

<style scoped>
.markdown {
    padding-bottom: 2rem;
}

.markdown :deep(h1) {
    font-size: 1.25rem;
    line-height: 1.1;
    margin-bottom: 1.5rem;
    color: #fff;
    font-weight: 800;
    text-transform: uppercase;
}

.markdown :deep(h2) {
    font-size: 1rem;
    line-height: 1.2;
    margin-top: 2rem;
    margin-bottom: 1rem;
    color: #fff;
    font-weight: 700;
    text-transform: uppercase;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    padding-bottom: 0.5rem;
}

.markdown :deep(h3) {
    font-size: 0.875rem;
    line-height: 1.2;
    margin-top: 1.5rem;
    margin-bottom: 0.75rem;
    color: var(--color-fortaleza-red, #e1251b);
    font-weight: 700;
    text-transform: uppercase;
}

.markdown :deep(p) {
    margin-bottom: 1.25rem;
    line-height: 1.6;
}

.markdown :deep(strong) {
    color: #fff;
    font-weight: 700;
}

.markdown :deep(hr) {
    border: none;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    margin: 2rem 0;
}

.markdown :deep(a) {
    color: var(--color-fortaleza-blue, #005696);
    text-decoration: underline;
    transition: opacity 0.2s;
}

.markdown :deep(a:hover) {
    opacity: 0.8;
}

.markdown :deep(ul) {
    margin-bottom: 1.5rem;
    padding-left: 1.25rem;
}

.markdown :deep(li) {
    margin-bottom: 0.5rem;
    list-style-type: disc;
}
</style>
