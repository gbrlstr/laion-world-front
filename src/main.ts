import { createApp, h } from 'vue'
import { RouterView } from 'vue-router'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import './assets/css/main.css'
import { useWorldStore } from '@/stores/world';

const pinia = createPinia();
const app = createApp({ render: () => h(RouterView) }).use(router).use(pinia);

const world = useWorldStore();
world.setup();

app.mount('#app')
