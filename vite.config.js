```js
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/the-last-bell/',

  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true
  }
});
```
