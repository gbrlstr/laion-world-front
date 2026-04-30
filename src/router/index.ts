import { createRouter, createWebHistory } from 'vue-router'
import { useGlobalStore } from '@/stores/global'

import App from '@/App.vue'

/* Pages */
import Explore from '@/pages/Explore.vue'

const routes = [
  {
    path: "/",
    component: App,
    children: [
      { path: "", name: "landing", component: { render: () => null } },
      { path: "explore", name: "explore", component: Explore },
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

  if (isPageRoute && global.mode === "landing") {
    if (global.globeReady) {
      global.mode = "playing";
      return true;
    } else {
      global.pendingRoute = to.name;
      return { name: "landing" };
    }
  } else if (to.name === "landing" && global.mode === "playing") {
    global.mode = "landing";
  }
});


export default router
