<script setup>
import { ref, computed, watch, nextTick } from "vue";
import { useMediaQuery } from "@vueuse/core";
import { gsap } from "gsap";
import { useGlobalStore } from "@/stores/global";
import { useGlobeStore } from "@/stores/globe";
import { useDataStore } from "@/stores/data";
import { useExpediaStore } from "@/stores/expedia";
import { useFansStore } from "@/stores/fans";

import IconX from "@/components/icons/X.vue";
import IconPin from "@/components/icons/Pin.vue";
import Button from "@/components/Button.vue";
import IconArrowUpRight from "@/components/icons/ArrowUpRight.vue";
import IconExpediaMark from "@/components/icons/ExpediaMark.vue";
import IconEye from "@/components/icons/Eye.vue";
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/css";

const rootEl = ref(null);

function playReveal({ excludePersistent = false } = {}) {
    if (!rootEl.value) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const selector = excludePersistent
        ? "[data-reveal]:not([data-reveal-persistent])"
        : "[data-reveal]";
    const targets = rootEl.value.querySelectorAll(selector);
    if (!targets.length) return;

    gsap.killTweensOf(targets);
    gsap.fromTo(
        targets,
        { opacity: 0, y: 16 },
        {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: "power2.out",
            stagger: 0.06,
        },
    );
}

const globalStore = useGlobalStore();
const globeStore = useGlobeStore();
const dataStore = useDataStore();
const expediaStore = useExpediaStore();
const fansStore = useFansStore();

const mode = ref("summary");
const activeTab = ref("info");
const isMobile = useMediaQuery("(max-width: 1024px)");

// Form State
const fanEmail = ref("");
const fanPhoto = ref(null);
const showFanForm = ref(false);
const fanFormSuccess = ref(false);
const selectedPhoto = ref(null);

function openPhoto(url) {
    selectedPhoto.value = url;
}

function onFileChange(e) {
    const file = e.target.files[0];
    if (file) fanPhoto.value = file;
}

async function submitFanForm() {
    if (!fanEmail.value || !fanPhoto.value) return;
    const success = await fansStore.registerFan(
        fanEmail.value,
        globeStore.selectedRegion || activeCountry.value,
        fanPhoto.value,
        globeStore.selectedLat,
        globeStore.selectedLng,
        globeStore.selectedActualCountry
    );
    if (success) {
        fanFormSuccess.value = true;
        fanEmail.value = "";
        fanPhoto.value = null;
        showFanForm.value = false;

        // Atualiza os marcadores no globo e a lista lateral
        dataStore.loadFanMarkers();
        fansStore.fetchFans(activeCity.value?.countryName || activeCountry.value);

        setTimeout(() => {
            fanFormSuccess.value = false;
        }, 5000);
    }
}

function close() {
    globeStore.clearSelection();
    globalStore.hidePanel("countryInfo");
    globalStore.hidePanel("clips");
    mode.value = "summary";
    activeTab.value = "info";
}

function openClip(clip) {
    globalStore.setModal([
        "clip",
        { clip, cityName: activeCountry.value },
        true,
        true,
        true,
    ]);
}

const activeCountry = computed(
    () => globeStore.selectedCountry ?? globeStore.hoveredCountry,
);

const activeContinent = computed(
    () => globeStore.selectedContinent ?? globeStore.hoveredContinent,
);

const isLocked = computed(() =>
    globeStore.selectedCountry
        ? globeStore.selectedLocked
        : globeStore.hoveredLocked,
);

const continentLabel = computed(
    () => dataStore.continentLabels[activeContinent.value] ?? "",
);

const activeCountryData = computed(() => {
    if (!activeCountry.value) return null;
    return dataStore.countryByName.get(activeCountry.value) ?? null;
});

const activeCity = computed(() => {
    if (globeStore.selectedCountry) {
        return dataStore.pinnedCities.find(
            (c) => c.name === globeStore.selectedCountry,
        );
    }
    if (globeStore.hoveredCountry) {
        return dataStore.pinnedCities.find(
            (c) => c.countryName === globeStore.hoveredCountry,
        );
    }
    return null;
});

const clips = computed(() => activeCity.value?.clips ?? []);

const activities = computed(() => activeCity.value?.activities ?? []);

const lastVisit = computed(() => {
    const date = activeCity.value?.lastVisit || activeCity.value?.unlockedAt;
    if (!date) return null;
    return new Date(date).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
    });
});

const placesVisited = computed(() => activeCity.value?.visited ?? 0);

const showDetails = computed(() => mode.value === "details");

watch(
    () => globeStore.selectedCountry,
    async (name) => {
        if (name) {
            mode.value = "details";
            activeTab.value = "info";
            await nextTick();
            playReveal();
        }
    },
    { immediate: true },
);

watch(activeTab, async (newTab) => {
    if (newTab === 'fans') {
        fansStore.fetchFans(activeCountry.value);
    }
    if (!isMobile.value || !showDetails.value) return;
    await nextTick();
    playReveal({ excludePersistent: true });
});

watch(() => activeCountry.value, (newCountry) => {
    if (activeTab.value === 'fans' && newCountry) {
        fansStore.fetchFans(newCountry);
    }
});

watch(
    () => globeStore.hoveredCountry,
    () => {
        if (!globeStore.selectedCountry) mode.value = "summary";
    },
);

function trackActivity(name) {
    if (typeof window.gtag === "function") {
        window.gtag("event", "clicked_activity", {
            activity_name: name,
            country_name: activeCity.value?.countryName ?? activeCountry.value,
            location_name: activeCity.value?.name,
        });
    }
}

function trackHotel() {
    if (typeof window.gtag === "function") {
        window.gtag("event", "clicked_hotel", {
            country_name: activeCity.value?.countryName ?? activeCountry.value,
            location_name: activeCity.value?.name,
        });
    }
}

function trackFlight() {
    if (typeof window.gtag === "function") {
        window.gtag("event", "clicked_flight", {
            country_name: activeCity.value?.countryName ?? activeCountry.value,
            location_name: activeCity.value?.name,
        });
    }
}
</script>

<template>
    <Transition name="panel" appear>
        <div v-if="globalStore.panelActive('countryInfo')" ref="rootEl"
            class="country-info bg-marine-800 border-marine-500 flex flex-col border-b" :class="mode">
            <div class="flex min-h-0 flex-1 flex-col overflow-y-auto">
                <div class="relative flex shrink-0 flex-col gap-2 p-6 max-lg:pt-6">
                    <div class="flex items-start justify-between">
                        <div class="flex flex-col gap-0.5 lg:gap-2">
                            <div class="flex items-center gap-2">
                                <p class="h8 font-bold uppercase">
                                    {{ continentLabel }}
                                </p>
                                <template v-if="
                                    showDetails && activeCity?.countryName
                                ">
                                    <svg class="size-4 text-yellow-400" viewBox="0 0 16 16" fill="none"
                                        xmlns="http://www.w3.org/2000/svg">
                                        <path d="M6 4L10 8L6 12" stroke="currentColor" stroke-width="2"
                                            stroke-linecap="round" stroke-linejoin="round" />
                                    </svg>
                                    <p class="h8 font-bold uppercase">
                                        {{ activeCity.countryName }}
                                    </p>
                                </template>
                            </div>
                            <div class="country-name lg:h3 h4 leading-none font-extrabold text-yellow-400 uppercase">
                                {{ activeCity?.displayName || activeCountry }}
                            </div>
                        </div>
                        <div class="size-8 shrink-0" v-if="showDetails">
                            <button
                                class="text-marine-800 border-marine-600 flex size-full items-center justify-center rounded-sm border-2 bg-yellow-400 shadow-[0_4px_0_0_var(--color-marine-600)]"
                                @click="close">
                                <span class="sr-only">Close</span>
                                <IconX class="size-3.5" />
                            </button>
                        </div>
                    </div>
                </div>

                <div class="border-marine-400 border-b flex px-4" v-if="showDetails">
                    <button v-for="tab in [
                        { id: 'info', label: 'Info' },
                        { id: 'fans', label: 'Torcida' },
                        ...(clips.length > 0
                            ? [
                                {
                                    id: 'clips',
                                    label: `Clips (${clips.length})`,
                                },
                            ]
                            : []),
                        ...(activities.length > 0
                            ? [{ id: 'laion', label: 'Activities' }]
                            : []),
                    ]" :key="tab.id" :class="[
                        'body-sm flex h-10 flex-1 items-center justify-center border-b-2 px-2 py-4 font-medium uppercase transition-colors lg:px-6',
                        activeTab === tab.id
                            ? 'border-yellow-400 text-yellow-400'
                            : 'faded-text border-transparent',
                    ]" @click="activeTab = tab.id">
                        {{ tab.label }}
                    </button>
                </div>

                <!-- Summary block: description + stats (visible on hover & details) -->
                <div v-if="!showDetails || activeTab === 'info'" class="flex shrink-0 flex-col gap-6 px-6 pb-4">
                    <!-- Country description (hover/summary) -->
                    <p v-if="!showDetails && activeCountryData?.description" class="body-sm max-lg:pt-4">
                        {{ activeCountryData.description }}
                    </p>
                    <!-- City description (details) -->
                    <p v-if="showDetails && activeCity?.description" class="body-sm max-lg:pt-4">
                        {{ activeCity.description }}
                    </p>
                    <div v-if="!showDetails && activeCity" class="grid w-full grid-cols-2 gap-3">
                        <div v-if="placesVisited > 0">
                            <IconPin class="mb-3 size-4 text-yellow-400" />
                            <div class="flex flex-col gap-1.5">
                                <p class="body-sm leading-none font-bold uppercase">
                                    Places visited
                                </p>
                                <p class="body-md leading-none font-bold text-yellow-400 uppercase">
                                    {{ placesVisited }}
                                    {{
                                        placesVisited === 1 ? "place" : "places"
                                    }}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-if="showDetails" class="country-info__content px-6 pt-4 pb-0 lg:pb-6">
                    <!-- Conteúdo da Aba INFO -->
                    <div v-if="activeTab === 'info'" class="flex flex-col gap-10">
                        <div v-if="activeCity?.guide_url" data-reveal class="flex flex-col gap-3">
                            <p class="body-sm faded-text leading-none font-bold uppercase">Stay like Fortaleza</p>
                            <a :href="expediaStore.href(activeCity.guide_url)" target="_blank"
                                class="flex w-full items-center overflow-clip">
                                <img v-if="activeCity.guide_image" :src="activeCity.guide_image"
                                    class="bg-marine-400 size-16 shrink-0 object-cover" />
                                <div
                                    class="-hotel-card bg-marine-600 flex grow flex-col justify-center gap-2 px-6 py-4">
                                    <p class="h8 leading-none font-extrabold text-yellow-400 uppercase">Book hotels in
                                        {{ activeCountry
                                        }}</p>
                                    <p class="body-xs faded-text leading-none font-bold uppercase">Explore stays on
                                        Expedia</p>
                                </div>
                            </a>
                        </div>

                        <div v-if="!isMobile && activities.length > 0" class="flex flex-col gap-3">
                            <p class="body-sm faded-text leading-none font-bold uppercase">Activities</p>
                            <ul class="flex w-full flex-col gap-1">
                                <li v-for="activity in activities" :key="activity.id">
                                    <a :href="expediaStore.href(activity.guide_url)" target="_blank"
                                        class="flex w-full items-center overflow-clip">
                                        <img :src="activity.guide_image" class="size-16 shrink-0 object-cover" />
                                        <div class="flex grow flex-col gap-2 p-2">
                                            <p class="body-md leading-none font-bold uppercase">{{ activity.name }}</p>
                                        </div>
                                        <IconExpediaMark class="size-6 shrink-0" />
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <!-- Conteúdo da Aba TORCIDA -->
                    <div v-if="activeTab === 'fans'" class="flex flex-col gap-6">
                        <div class="flex items-center justify-between">
                            <p class="body-sm faded-text font-bold uppercase">Torcida em {{ activeCountry }}</p>
                            <button v-if="!showFanForm" @click="showFanForm = true"
                                class="body-xs bg-yellow-400 text-marine-800 px-3 py-1 font-bold rounded uppercase">
                                Eu tô aqui!
                            </button>
                        </div>

                        <div v-if="fanFormSuccess"
                            class="bg-green-600/20 text-green-400 p-3 rounded text-center body-sm font-bold uppercase">
                            Foto enviada! Aguardando aprovação.
                        </div>

                        <div v-if="fansStore.error"
                            class="bg-red-600/20 text-red-400 p-3 rounded text-center body-sm font-bold uppercase">
                            {{ fansStore.error }}
                        </div>

                        <div v-if="showFanForm"
                            class="bg-marine-700 p-4 rounded flex flex-col gap-4 border border-marine-500">
                            <p v-if="globeStore.selectedRegionName || globeStore.selectedRegion"
                                class="body-xs text-yellow-400 font-bold uppercase">
                                Local detectado: {{ globeStore.selectedRegionName || globeStore.selectedRegion }}
                            </p>
                            <input v-model="fanEmail" type="email" placeholder="Seu e-mail"
                                class="bg-marine-800 border border-marine-500 p-2 rounded body-sm text-white focus:outline-none focus:border-yellow-400" />
                            <input type="file" @change="onFileChange" accept="image/*"
                                class="body-xs text-marine-400" />
                            <div class="flex gap-2">
                                <button @click="submitFanForm" :disabled="fansStore.loading"
                                    class="flex-1 bg-yellow-400 text-marine-800 py-2 font-bold rounded uppercase disabled:opacity-50">
                                    {{ fansStore.loading ? 'Enviando...' : 'Enviar' }}
                                </button>
                                <button @click="showFanForm = false"
                                    class="px-4 border border-marine-500 py-2 font-bold rounded uppercase">
                                    X
                                </button>
                            </div>
                        </div>

                        <div v-if="fansStore.fans.length === 0 && !fansStore.loading"
                            class="text-center py-10 opacity-50 border border-dashed border-marine-500 rounded">
                            <p class="body-sm">Nenhum torcedor registrado ainda.</p>
                        </div>

                        <!-- Grid de fotos (Desktop) ou Carrossel (Mobile) -->
                        <div v-if="fansStore.fans.length > 0">
                            <div v-if="!isMobile" class="grid grid-cols-2 gap-4">
                                <div v-for="fan in fansStore.fans" :key="fan.id"
                                    class="aspect-square bg-marine-700 rounded overflow-hidden cursor-pointer group"
                                    @click="openPhoto(fansStore.getPhotoUrl(fan.photoFilename))">
                                    <img :src="fansStore.getPhotoUrl(fan.photoFilename)"
                                        class="w-full h-full object-cover transition-transform group-hover:scale-110" />
                                </div>
                            </div>
                            <Swiper v-else :slides-per-view="2.2" :space-between="12">
                                <SwiperSlide v-for="fan in fansStore.fans" :key="fan.id">
                                    <div class="aspect-square bg-marine-700 rounded overflow-hidden"
                                        @click="openPhoto(fansStore.getPhotoUrl(fan.photoFilename))">
                                        <img :src="fansStore.getPhotoUrl(fan.photoFilename)"
                                            class="w-full h-full object-cover" />
                                    </div>
                                </SwiperSlide>
                            </Swiper>
                        </div>
                    </div>

                    <!-- Conteúdo da Aba CLIPS (Mobile) -->
                    <div v-if="activeTab === 'clips'" class="-mx-6">
                        <Swiper :slides-per-view="1.2" :space-between="12" :slides-offset-before="24"
                            :slides-offset-after="24">
                            <SwiperSlide v-for="(clip, i) in clips" :key="i">
                                <button type="button" class="flex w-full cursor-pointer flex-col text-left"
                                    @click="openClip(clip)">
                                    <img :src="clip.poster" class="bg-marine-400 aspect-video w-full object-cover" />
                                    <div class="bg-marine-600 flex flex-col gap-2 p-3">
                                        <p class="body-md leading-none font-bold uppercase">{{ clip.title }}</p>
                                        <div v-if="clip.views" class="flex items-center gap-1">
                                            <IconEye class="size-3" />
                                            <p class="body-sm leading-none font-bold uppercase">{{ clip.views }} Views
                                            </p>
                                        </div>
                                    </div>
                                </button>
                            </SwiperSlide>
                        </Swiper>
                    </div>

                    <!-- Conteúdo da Aba ACTIVITIES (Mobile) -->
                    <div v-if="activeTab === 'laion' && activities.length > 0" class="flex flex-col gap-10">
                        <ul class="flex w-full flex-col gap-1">
                            <li v-for="activity in activities" :key="activity.id">
                                <a :href="expediaStore.href(activity.guide_url)" target="_blank"
                                    class="flex w-full items-center overflow-clip">
                                    <img :src="activity.guide_image" class="size-16 shrink-0 object-cover" />
                                    <div class="flex grow flex-col gap-2 p-2">
                                        <p class="body-md leading-none font-bold uppercase">{{ activity.name }}</p>
                                    </div>
                                    <IconExpediaMark class="size-6 shrink-0" />
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            <!-- Lightbox Modal -->
            <Transition name="fade">
                <div v-if="selectedPhoto"
                    class="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 lg:p-10"
                    @click="selectedPhoto = null">
                    <button class="absolute top-6 right-6 text-white hover:text-yellow-400">
                        <IconX class="size-8" />
                    </button>
                    <img :src="selectedPhoto" class="max-w-full max-h-full object-contain shadow-2xl rounded-lg"
                        @click.stop />
                </div>
            </Transition>

            <div v-if="showDetails && activeCity?.flight_url" data-reveal data-reveal-persistent
                class="country-info__cta shrink-0 pt-4 max-lg:px-0 max-lg:pb-0 lg:p-6 lg:pt-4">
                <Button :href="expediaStore.href(activeCity?.flight_url)" className="justify-between! px-4! w-full!"
                    target="_blank" @click="trackFlight">
                    <span>Book a flight on Expedia</span>
                    <div class="bg-marine-600 flex size-8 items-center justify-center rounded-md text-yellow-400">
                        <IconArrowUpRight class="size-5" />
                    </div>
                </Button>
            </div>
        </div>
    </Transition>
</template>

<style scoped>
.country-info {
    grid-column: -7 / -1;
    z-index: 2;
}

.country-info.summary {
    grid-row: 2;
    align-self: start;
}

.country-info.details {
    grid-row: 2 / -1;
}

@media (max-width: 1024px) {

    .country-info,
    .country-info.summary,
    .country-info.details {
        grid-column: 1 / -1;
        grid-row: -2 / -1;
        align-self: end;
        max-height: 50svh;
        height: auto;
    }
}

.country-name {
    text-shadow: 0 0.15em 0 var(--marine-base, #19233b);
    -webkit-text-stroke-width: 0.125em;
    -webkit-text-stroke-color: var(--Marine-600, #19233b);
    paint-order: stroke fill;
}

.-hotel-card {
    background-image: repeating-linear-gradient(135deg,
            transparent 0,
            transparent 5px,
            var(--color-marine-700) 5px,
            var(--color-marine-700) 6px);
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>
