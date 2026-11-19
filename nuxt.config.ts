export default defineNuxtConfig({
  app: { head: { title: 'Ruang Undangan', htmlAttrs: { lang: 'id' } } },
  css: ['~/assets/main.css'],
  nitro: {
    routeRules: {

      '/api/**': { headers: { 'cache-control': 'no-store' }, proxy: (process.env.API_ORIGIN || 'http://127.0.0.1:4000') + '/api/**' },
    },
  },
})
