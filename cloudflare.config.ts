export default {
  name: 'tasbih-online',
  compatibilityDate: '2026-12-30',
  build: {
    command: 'npm run build',
  },
  assets: {
    directory: './dist',
    notFoundHandling: 'single-page-application',
  },
  observability: {
    enabled: true,
    traces: {
      enabled: true,
    },
  },
};
