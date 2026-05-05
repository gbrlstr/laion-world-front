import { createApp, h } from 'vue'
import { RouterView } from 'vue-router'
import { createPinia } from 'pinia'
import axios from 'axios';



import router from './router'
import './assets/css/main.css'
import './assets/css/app.css'
import { useWorldStore } from '@/stores/world';
import { useTourStore } from '@/stores/tour';
import { initDevToolsBlocker } from '@/utils/security';

const pinia = createPinia();
pinia.use(({ store }) => {
  store.router = router;
});
const app = createApp({ render: () => h(RouterView) }).use(router).use(pinia);


const world = useWorldStore();
const tour = useTourStore();
world.setup();
tour.setup();
(window as any).axios = axios;
axios.defaults.baseURL = 'http://localhost:3000/';

// initDevToolsBlocker();

app.mount('#app')
