/// <reference types="vitest/config" />
import { defineConfig } from 'vite'

process.env.TZ = 'Asia/Tokyo'

export default defineConfig({
  test: {
    globals: true,
    include: ['integration/**/*.spec.ts'],
    reporters: ['verbose'],
    env: { TZ: 'Asia/Tokyo' },
    fileParallelism: false,
    sequence: { concurrent: false },
    testTimeout: 30000,
    hookTimeout: 30000,
  },
})
