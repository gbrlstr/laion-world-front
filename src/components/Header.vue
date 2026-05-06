<script setup>
import { useGlobalStore } from "@/stores/global";
import { useTriviaStore } from "@/stores/trivia";
import IconX from "@/components/icons/X.vue";
import IconMenu from "@/components/icons/Menu.vue";
import IconArrowLeft from "@/components/icons/ArrowLeft.vue";
import { navLinks } from "../utils/navLinks";
import imgPortal from "@/assets/elements/BANNER-PORTAL-LEAO-TRANSPARENTE-PNG.webp";
import imgLeao from "@/assets/elements/leao.png";
import imgSocio from "@/assets/elements/socioTorcedor.png";

const globalStore = useGlobalStore();
const triviaStore = useTriviaStore();

function needsTriviaConfirm() {
    return (
        globalStore.activePage === "trivia" && triviaStore.gameState !== "intro"
    );
}

function navigate(link) {
    const prev = globalStore.activePage;

    if (link.name === "trivia") {
        if (needsTriviaConfirm()) {
            globalStore.openModal("leaveTriviaConfirm", { payload: "trivia" });
            return;
        }
        globalStore.setPage("trivia");
        globalStore.showPanel("trivia");
        triviaStore.reset();
    } else {
        if (prev === "trivia" && needsTriviaConfirm()) {
            globalStore.openModal("leaveTriviaConfirm", {
                payload: link.name,
            });
            return;
        }
        if (prev === "trivia") {
            globalStore.hidePanel("trivia");
            triviaStore.reset();
        }
        globalStore.setPage(link.name);
    }
}

function handleBack() {
    if (globalStore.activePage === "explore") {
        globalStore.exitToLanding();
        return;
    }
    if (needsTriviaConfirm()) {
        globalStore.openModal("leaveTriviaConfirm", { payload: "explore" });
        return;
    }
    globalStore.hidePanel("trivia");
    triviaStore.reset();
    globalStore.setPage("explore");
}
</script>

<template>
    <header class="header bg-marine-800 border-marine-500 border-b">
        <nav class="header--nav flex grid-cols-[repeat(var(--cols),minmax(0,1fr))]">
            <button
                class="body-xs border-marine-500 text-marine-800 relative isolate flex min-w-[calc(var(--cell-x)*2)] items-center justify-center gap-2 border-r bg-red-400 text-center font-bold uppercase"
                @click="handleBack()">
                <IconArrowLeft class="size-4" />
                <span class="mt-2">Voltar</span>
            </button>
            <button v-for="link in navLinks" :key="link.name" :class="[
                'body-xs border-marine-500 before:from-marine-600 relative isolate flex min-w-[calc(var(--cell-x)*2)] items-center justify-center gap-2 border-r text-center font-bold uppercase transition-colors before:absolute before:inset-0 before:-z-1 before:bg-linear-to-t before:to-transparent before:opacity-0 before:transition-opacity',
                globalStore.activePage === link.name
                    ? 'text-fortaleza-red before:opacity-100'
                    : 'before:opacity-0 hover:before:opacity-50',
            ]" @click="navigate(link)">
                <component :is="link.icon" class="size-4" />
                <span class="mt-2">{{ link.label }}</span>
            </button>
        </nav>

        <div class="header--nav-brand flex items-center justify-end px-4 gap-4 h-full">
            <div class="h-8 w-[1px] bg-marine-500/30 hidden lg:block"></div>

            <a href="https://www.leao1918.com.br" target="_blank"
                class="flex items-center opacity-70 hover:opacity-100 hover:scale-105 transition-all duration-300">
                <img :src="imgLeao" alt="Fortaleza EC" class="h-6 lg:h-7 w-auto object-contain" />
            </a>

            <div class="h-4 w-[1px] bg-marine-500/30"></div>

            <a href="https://sociofortaleza.com.br/" target="_blank"
                class="flex items-center opacity-70 hover:opacity-100 hover:scale-105 transition-all duration-300">
                <img :src="imgSocio" alt="Sócio Torcedor" class="h-6 lg:h-7 w-auto object-contain" />
            </a>

            <div class="h-4 w-[1px] bg-marine-500/30"></div>

            <a href="https://transparencia.fortaleza1918.com.br/portal-saf/" target="_blank"
                class="flex items-center opacity-70 hover:opacity-100 hover:scale-105 transition-all duration-300">
                <img :src="imgPortal" alt="Portal do Leão" class="h-7 lg:h-9 w-20 lg:w-24 object-contain" />
            </a>
        </div>

        <button class="header--burger border-marine-500 items-center justify-center border-l text-white"
            @click="globalStore.toggleMenu()">
            <IconX v-if="globalStore.menuOpen" class="size-6 text-fortaleza-red" />
            <IconMenu v-else class="size-6 text-fortaleza-red" />
        </button>
    </header>
</template>

<style scoped>
header {
    grid-column: 1 / -1;
    grid-row: 1 / span 1;
    z-index: 100;

    display: grid;
    grid-template-columns: subgrid;
    align-items: stretch;
}

.header--nav-brand {
    grid-column: -7 / -1;
}

.header--burger {
    display: none;
}

@media (max-width: 1326px) {
    .header--nav {
        display: none;
    }

    .header--nav-brand {
        grid-column: 1 / -2;
        justify-content: flex-start;
        padding-left: 12px;
    }

    .header--burger {
        display: flex;
        grid-column: -2 / -1;
    }
}
</style>
