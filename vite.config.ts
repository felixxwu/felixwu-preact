import { execFile } from 'node:child_process'
import { Connect, defineConfig, Plugin } from 'vite'
import preact from '@preact/preset-vite'

// Firebase adds this trailing slash in production; without it Vite would silently serve the homepage.
const redirectWebgpu: Connect.NextHandleFunction = (req, res, next) => {
  if (req.url !== '/webgpu') return next()
  res.writeHead(302, { Location: '/webgpu/' }).end()
}

/** Keeps the dev server's 3D laptop in step with its Rust source. */
function rebuildLaptop(): Plugin {
  let building = false
  let stale = false
  return {
    name: 'rebuild-laptop',
    apply: 'serve',
    configureServer(server) {
      const build = () => {
        if (building) return void (stale = true)
        building = true
        stale = false
        server.config.logger.info('Rebuilding the Rust laptop...')
        execFile('bash', ['laptop/build.sh'], { cwd: server.config.root }, (error, _, stderr) => {
          building = false
          if (stale) return build()
          if (error) return server.config.logger.error(stderr || error.message)
          server.config.logger.info('Rebuilt the Rust laptop')
          server.ws.send({ type: 'full-reload' })
        })
      }
      server.watcher.on('change', file => {
        if (/\/laptop\/(src\/|Cargo\.)/.test(file)) build()
      })
    },
    // The build writes these in several steps, so the page only reloads once it has finished.
    handleHotUpdate: ({ file }) => (file.includes('/laptop3d/pkg/') ? [] : undefined),
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    preact(),
    rebuildLaptop(),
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
