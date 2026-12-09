import { defineConfig } from 'shaders/config'

export default defineConfig({
  // Components are imported from 'shaders/react'
  framework: 'react',
  // Shaders project this codebase is connected to
  project: 'c63e232e-81ae-40a1-8eab-40410b3a3afc',
  // Where `npx shaders install` writes component files
  outDir: 'src/components/shaders',
  // Your site's public folder: shader media is downloaded into its shaders/ folder
  publicDir: 'static',
})
