import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
    coverage: {
      provider: 'v8',
      // lcov is the file SonarQube imports; text prints the table in the Jenkins console
      reporter: ['text', 'lcov'],
      reportsDirectory: './coverage',
      // measure every source file, not only the ones a test happens to import
      include: ['src/**/*.{js,jsx}'],
      // main.jsx only mounts <App /> into the page; test files are not app code
      exclude: ['src/main.jsx', 'src/setupTests.js', 'src/**/*.test.{js,jsx}'],
    },
  },
})
