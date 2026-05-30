import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-vue'],
  manifest: {
    name: '__MSG_extName__',
    description: '__MSG_extDescription__',
    default_locale: 'zh_CN',
    action: {},
    permissions: ['tabs'],
    privacy_policy_url: 'https://hubtab.hubgpt.cc/privacy.html',
  },
});
