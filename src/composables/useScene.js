import { nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { useRoute } from "vue-router";

import ThreeEngine from "../utils/three/ThreeEngine";
import ThreePlayers from "../utils/three/players";

import { useGlobalStore } from "../stores/global";
import { useCamera } from "./useCamera";
import { useGlobe } from "./useGlobe";
export const useScene = () => {
    const canvasRef = ref();
    const globalStore = useGlobalStore();
    const route = useRoute();

    const { cameraRig } = useCamera();
    const { globe } = useGlobe();
    const players = new ThreePlayers();

    let engine = undefined;

    watch(
        () => route.path,
        (path) => {
            const name = route.name;
            const page = !name || name === "landing" ? "explore" : name;
            
            if (page === "players") {
                console.log("[useScene] Triggering PLAYER ASCEND");
                globe.descend();
                players.ascend();
            } else {
                console.log("[useScene] Triggering GLOBE ASCEND");
                globe.ascend();
                players.descend();
            }
        },
        { immediate: true },
    );
    
    // Debug
    window.scene_debug = { globe, players, cameraRig, globalStore, route };
    
    // Import gsap at the top if not already there

    onMounted(async () => {
        await nextTick();

        // Atrasa levemente a inicialização pesada do WebGL para permitir que a interface e LCP sejam pintados
        setTimeout(() => {
            engine = new ThreeEngine(canvasRef);

            engine.addObject(globe);
            engine.addObject(players);
            engine.addObject(cameraRig, false);

            globe.onReady = () =>
                cameraRig.startEntrance(() => globalStore.setGlobeReady());
            if (globe.isReady)
                cameraRig.startEntrance(() => globalStore.setGlobeReady());
        }, 150);
    });

    onUnmounted(() => {
        engine?.destroy();
        engine = undefined;
    });

    return { canvasRef, cameraRig };
};
