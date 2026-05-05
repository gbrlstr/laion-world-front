<script setup>
import IconArrowUpRight from "@/components/icons/ArrowUpRight.vue";

import { useGlobalStore } from "@/stores/global";
import { useGlobeStore } from "@/stores/globe";
import { useExpediaStore } from "@/stores/expedia";

const globalStore = useGlobalStore();
const globeStore = useGlobeStore();
const expediaStore = useExpediaStore();
const GET_STARTED_PAGES = ["explore", "achievements", "settings"];
</script>

<template>
    <Transition name="fade" appear>
        <div v-if="
            globalStore.panelActive('getStarted') &&
            !globeStore.selectedCountry &&
            GET_STARTED_PAGES.includes(globalStore.activePage)
        "
            class="get-started bg-marine-800 border-marine-500 relative isolate flex flex-col justify-between border-r p-6">
            <div class="border-marine-500 flex flex-col gap-2.5 lg:gap-2 lg:border-b lg:pb-3">
                <p class="h5 leading-[0.9] font-bold uppercase">
                    O Fortaleza
                    <br />
                    <span class="font-extrabold text-fortaleza-red">
                        em todo o mundo
                    </span>
                </p>
                <p class="body-sm leading-relaxed">
                    Explore a presença da torcida tricolor em cada canto do planeta.
                    <a href="https://fortaleza1918.com.br" target="_blank" class="text-white underline font-bold">Apoie
                        o seu time</a>
                    e ajude a expandir nossa história além das fronteiras.
                </p>
            </div>
            <div class="body-xs flex w-full flex-col gap-2 leading-tight lg:gap-3">
                <p class="text-md opacity-40 font-bold tracking-wider leading-tight mt-2">
                    Este é um projeto experimental independente feito com amor pela nação tricolor.
                    Não possuímos nenhum vínculo oficial com o Fortaleza Esporte Clube.
                </p>
                <p class="text-xs opacity-40 leading-tight">
                    Todas as marcas, logos e imagens relacionadas ao Fortaleza Esporte Clube são de propriedade
                    exclusiva do clube ou de seus respectivos licenciadores. Os modelos 3D dos jogadores foram criados
                    de forma independente para este projeto, que utiliza os ativos do clube para fins demonstrativos e
                    de celebração da cultura tricolor.
                </p>
                <p class="opacity-60">
                    &copy; {{ new Date().getFullYear() }} Desenvolvido por <a href="https://gbrldev.com" target="_blank"
                        class="text-white underline font-bold">GBRLDEV</a>.
                </p>
                <div class="flex flex-wrap mt-2 gap-2">
                    <router-link :to="{ name: 'about' }"
                        class="faded-text uppercase underline transition-opacity hover:opacity-100">
                        Sobre
                    </router-link>
                    <!-- <a href="#" target="_blank"
                        class="faded-text uppercase underline transition-opacity hover:opacity-100">
                        Termos e Condições
                    </a> -->
                    <a href="#" target="_blank"
                        class="faded-text uppercase underline transition-opacity hover:opacity-100">
                        Política de Privacidade
                    </a>
                    <!-- <button id="ot-sdk-btn"
                        class="ot-sdk-show-settings faded-text uppercase underline transition-opacity hover:opacity-100">
                        Configurações de Cookies
                    </button> -->
                    <!-- <a href="mailto:gabriel.developed@gmail.com"
                        class="faded-text uppercase underline transition-opacity hover:opacity-100">
                        Fale Conosco
                    </a> -->
                </div>
            </div>
            <IconArrowUpRight class="absolute top-4 right-4 h-5 text-fortaleza-red" />
        </div>
    </Transition>
</template>

<style scoped>
.get-started {
    grid-column: 1 / 7;
    grid-row: -6 / -1;
    z-index: 2;
}

:deep(#ot-sdk-btn.ot-sdk-show-settings) {
    background: transparent;
    color: inherit;
    height: auto;
    white-space: inherit;
    word-wrap: inherit;
    padding: 0;
    font-size: inherit;
    line-height: inherit;
}

@media (max-width: 1024px) {
    .get-started {
        grid-column: 1 / -1;
    }
}
</style>
