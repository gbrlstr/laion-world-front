import { createRouter, createWebHistory } from 'vue-router'
import { useGlobalStore } from '@/stores/global'



/* Pages */
import Explore from '@/pages/Explore.vue'
import Settings from '@/pages/Settings.vue'
import Players from '@/pages/Players.vue'
import About from '@/pages/About.vue'
import Privacy from '@/pages/Privacy.vue'
import Trivia from '@/pages/Trivia.vue'
import Campeonato from '@/pages/Campeonato.vue'

const routes = [
  {
    path: "/",
    component: () => import('@/App.vue'),
    children: [
      { path: "", name: "landing", component: { render: () => null } },
      { path: "explore", name: "explore", component: Explore },
      { path: "trivia", name: "trivia", component: Trivia },
      { path: "players", name: "players", component: Players },
      { path: "campeonato", name: "campeonato", component: Campeonato },
      { path: "about", name: "about", component: About },
      { path: "privacy", name: "privacy", component: Privacy },
      { path: "settings", name: "settings", component: Settings },
      {
        path: "/:catchAll(.*)",
        name: "404",
        redirect: { name: "landing" },
      },
    ]
  }
]

const router = createRouter({
  scrollBehavior(to, from, savedPosition) {
    if (to.name === from.name && !to.hash) {
      return { top: 0, behavior: "smooth" };
    } else if (to.hash) {
      return {
        el: to.hash,
        top: 100,
        behavior: "smooth",
      };
    } else {
      return {
        top: 0,
      };
    }
  },
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach((to) => {
  const global = useGlobalStore();
  const isPageRoute = to.name && to.name !== "landing" && to.name !== "404";

  // Update current page for UI tracking
  global.setCurrentPage(to.name);

  if (isPageRoute && global.mode === "landing") {
    if (global.globeReady) {
      global.mode = "playing";
      return true;
    } else {
      global.pendingRoute = to.name as any;
      return { name: "landing" };
    }
  } else if (to.name === "landing" && global.mode === "playing") {
    global.mode = "landing";
  }
});


export default router
