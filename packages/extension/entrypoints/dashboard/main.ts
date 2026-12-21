import { createApp } from 'vue';
import { i18n } from '@/composables/useI18n';
import '@hubtab/design/tokens.css';
import '@hubtab/ui/styles.css';
import './style.css';
import App from './App.vue';

const app = createApp(App)
app.use(i18n)
app.mount('#app')
