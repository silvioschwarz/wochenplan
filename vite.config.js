import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/wochenplan/', // Falls du auf username.github.io/volksgarten/ deployst
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor',
              test: /node_modules/,
              maxSize: 250000, // Teilt Chunks über 250 kB automatisch auf
            },
          ],
        },
      },
    },
  },
   plugins: [react()],
})
