import { createApp, h } from 'vue'
import { RouterView } from 'vue-router'
import { createPinia } from 'pinia'


import router from './router'
import './assets/css/main.css'
import './assets/css/app.css'
import { useWorldStore } from '@/stores/world';
import { useTourStore } from '@/stores/tour';

const pinia = createPinia();
pinia.use(({ store }) => {
  store.router = router;
});
const app = createApp({ render: () => h(RouterView) }).use(router).use(pinia);

const world = useWorldStore();
const tour = useTourStore();
world.setup();
tour.setup();

app.mount('#app')
