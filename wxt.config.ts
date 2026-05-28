import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-vue'],
  manifest: {
    action: {},
    permissions: ['tabs'],
    privacy_policy_url: 'https://hubtab.hubgpt.cc/privacy.html',
  },
});
