import { defineStore } from "pinia";

import { useDataStore } from "./data";

export const useGlobeStore = defineStore("globe", {
    state: () => ({
        showLocked: true,
        showLines: true,
        showMarkers: true,
        autoRotateEnabled: true,

        hoveredCountry: null,
        hoveredLocked: false,
        hoveredContinent: null,

        selectedCountry: null,
        selectedRegion: null,
        selectedRegionName: null,
        selectedActualCountry: null,
        selectedContinent: null,
        selectedLocked: false,
        selectedLat: null,
        selectedLng: null,

        searchOpen: false,
        searchQuery: "",

        shootingStars: [],

        easterEggsFound: [],
        easterEggModal: null,

        lightboxClip: null,
    }),

    getters: {
        searchResults: (state) => {
            const q = state.searchQuery.trim().toLowerCase();
            if (!q) return [];
            const dataStore = useDataStore();
            return dataStore.searchableCities
                .filter((c) => c.displayName.toLowerCase().includes(q))
                .slice(0, 8);
        },

        hasClipsPanel: (state) =>
            !!state.selectedCountry && !state.selectedLocked,
    },

    actions: {
        setHover(name, locked = false, continent = null) {
            this.hoveredCountry = name;
            this.hoveredLocked = locked;
            this.hoveredContinent = continent;
        },

        clearHover() {
            this.hoveredCountry = null;
            this.hoveredLocked = false;
            this.hoveredContinent = null;
        },

        selectCountry(name, locked, continent, lat = null, lng = null, geoCode = null, regionName = null, actualCountry = null) {
            this.selectedCountry = name;
            this.selectedRegion = geoCode;
            this.selectedRegionName = regionName;
            this.selectedActualCountry = actualCountry;
            this.selectedLocked = locked;
            this.selectedContinent = continent;
            this.selectedLat = lat;
            this.selectedLng = lng;
        },

        clearSelection() {
            this.selectedCountry = null;
            this.selectedRegion = null;
            this.selectedRegionName = null;
            this.selectedActualCountry = null;
            this.selectedLocked = false;
            this.selectedContinent = null;
            this.selectedLat = null;
            this.selectedLng = null;
        },

        openSearch() {
            this.searchOpen = true;
        },

        closeSearch() {
            this.searchOpen = false;
            this.searchQuery = "";
        },

        selectFromSearch(name, locked, continent) {
            this.selectCountry(name, locked, continent);
            this.closeSearch();
        },

        spawnStar() {
            const id = Date.now() + Math.random();
            this.shootingStars.push({
                id,
                top: Math.random() * 40,
                left: Math.random() * 80 + 10,
                angle: 25 + Math.random() * 20,
            });
            return id;
        },

        removeStar(id) {
            this.shootingStars = this.shootingStars.filter((s) => s.id !== id);
        },

        triggerEasterEgg(egg) {
            if (this.easterEggsFound.includes(egg.id)) return;
            this.easterEggsFound.push(egg.id);
            this.easterEggModal = egg;
        },

        closeEasterEggModal() {
            this.easterEggModal = null;
        },

        toggleLocked() {
            this.showLocked = !this.showLocked;
        },
        toggleLines() {
            this.showLines = !this.showLines;
        },
        toggleMarkers() {
            this.showMarkers = !this.showMarkers;
        },
        toggleAutoRotate() {
            this.autoRotateEnabled = !this.autoRotateEnabled;
        },
    },
});
