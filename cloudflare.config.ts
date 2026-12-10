import {defineConfig} from 'cf/config';

export default defineConfig({
  worker: {
    name: 'resume',
    compatibilityDate: '2024-01-01',
    domains: ['resume.evanpurkhiser.com'],
  },
});
