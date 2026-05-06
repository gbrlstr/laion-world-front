import { computed, ref, watch } from "vue";
import { defineStore } from "pinia";

import { useWorldStore } from "./world";
import { useFansStore } from "./fans";
import { transformContinents } from "../utils/dataTransform";

export const useDataStore = defineStore("data", () => {
    const worldStore = useWorldStore();
    const fansStore = useFansStore();
    const approvedFans = ref([]);

    const loaded = computed(
        () => worldStore.loaded
    );

    async function loadFanMarkers() {
        approvedFans.value = await fansStore.fetchAllFans();
    }

    watch(loaded, (val) => {
        if (val) loadFanMarkers();
    }, { immediate: true });

    const pinnedCities = computed(() => {
        return approvedFans.value.map(fan => {
            const normalizedCountry = fan.country?.toLowerCase() === 'brasil' ? 'brazil' : fan.country;
            const countryData = worldStore.searchableCountries.find(c => c.name.toLowerCase() === (normalizedCountry?.toLowerCase() || fan.region?.toLowerCase()));
            return {
                id: fan.id,
                name: fan.region || fan.country,
                displayName: fan.region || fan.country,
                countryName: fan.country || fan.region,
                countryCode: countryData?.code || "BR",
                lat: fan.latitude,
                lng: fan.longitude,
                continent: countryData?.continent || "SAM",
                laion: true,
                photo: fan.photoFilename,
                locked: false
            };
        });
    });
    const continentOrder = computed(() => {
        const order = {};
        pinnedCities.value.forEach(c => {
            if (!order["SAM"]) order["SAM"] = []; // Agrupando tudo em SAM por enquanto ou por continente real
            order["SAM"].push(c.name);
        });
        return order;
    });

    const searchableCities = computed(() => {
        return pinnedCities.value.map(c => ({
            id: c.id,
            name: c.displayName, // Agora name e displayName são iguais para fans
            displayName: c.displayName,
            countryName: c.countryName,
            countryCode: c.countryCode,
            locked: c.locked,
            continent: "SAM"
        }));
    });

    const continentLabels = computed(() => ({
        "SAM": "South America",
        "NA": "North America",
        "EU": "Europe",
        "AF": "Africa",
        "AS": "Asia",
        "OC": "Oceania"
    }));

    const countryCodeMap = computed(() => {
        const map = new Map();
        for (const continent of worldStore.world) {
            for (const country of continent.countries ?? []) {
                map.set(country.code, {
                    name: country.name,
                    locked: country.locked ?? false,
                    continent: continent.code,
                    description: country.description ?? null,
                });
            }
        }
        return map;
    });

    const countryByName = computed(() => {
        const map = new Map();
        for (const continent of worldStore.world) {
            for (const country of continent.countries ?? []) {
                map.set(country.name, country);
            }
        }
        return map;
    });

    return {
        loaded,
        pinnedCities,
        continentOrder,
        searchableCities,
        continentLabels,
        countryCodeMap,
        countryByName,
    };
});
