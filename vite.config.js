import { defineConfig, loadEnv } from 'vite';

const isCodeSandbox = 'SANDBOX_URL' in process.env || 'CODESANDBOX_HOST' in process.env;

export default defineConfig(({ mode }) => {
  // const env = loadEnv(mode, process.cwd(), ""); // 加载所有变量
  // console.log(env);

  return {
    root: 'src/',
    publicDir: '../public/',
    base: './',
    server: {
      host: true,
      open: !isCodeSandbox // Open if it's not a CodeSandbox
    },
    build: {
      outDir: '../dist',
      emptyOutDir: true,
      sourcemap: true,
      rollupOptions: {
        input: {
          main: './index.html'
        }
      }
    }
  };
});
