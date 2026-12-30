import { Connect, defineConfig } from 'vite'
import preact from '@preact/preset-vite'

// Firebase adds this trailing slash in production; without it Vite would silently serve the homepage.
const redirectWebgpu: Connect.NextHandleFunction = (req, res, next) => {
  if (req.url !== '/webgpu') return next()
  res.writeHead(302, { Location: '/webgpu/' }).end()
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    preact(),
    {
      name: 'redirect-webgpu',
      configureServer: server => void server.middlewares.use(redirectWebgpu),
      configurePreviewServer: server => void server.middlewares.use(redirectWebgpu),
    },
  ],
  resolve: {
    alias: {
      react: 'preact/compat',
      'react-dom/test-utils': 'preact/test-utils',
      'react-dom': 'preact/compat',
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: './index.html',
        cv: './cv.html',
        webgpu: './webgpu/index.html',
      },
    },
  },
})
