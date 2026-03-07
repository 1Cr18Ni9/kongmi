import { defineConfig, loadEnv } from 'vite';
import { generateRollupInput, pages } from './config/pages.config.js';
import fs from 'fs';
import path from 'path';

const isCodeSandbox = 'SANDBOX_URL' in process.env || 'CODESANDBOX_HOST' in process.env;

// 插件：开发环境路由重写
function devRewritePlugin() {
  return {
    name: 'dev-rewrite-plugin',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // 根路径重定向到home
        if (req.url === '/') {
          res.writeHead(302, { Location: '/home' });
          res.end();
          return;
        }

        // 检查是否是无后缀的页面路由请求
        const pageNames = Object.keys(pages);
        let rewritten = false;

        // 检查是否是静态资源请求（main.js, style.css等）
        if (req.url === '/main.js' || req.url === '/style.css') {
          // 默认重写到home页面的资源
          const homePage = pages['home'];
          const pageDir = path.dirname(homePage.template);
          const resourcePath = req.url.substring(1); // 移除开头的'/'
          req.url = path.join(pageDir, resourcePath).replace(process.cwd(), '');
          rewritten = true;
        } else {
          // 处理页面路由和带路径的静态资源
          for (const pageName of pageNames) {
            const page = pages[pageName];

            // 处理页面路由本身
            if (req.url === page.route) {
              // 重写路由到实际的HTML文件
              req.url = page.template.replace(process.cwd(), '');
              rewritten = true;
              break;
            }

            // 处理页面下的静态资源
            const pageRouteWithSlash = page.route + '/';
            if (req.url.startsWith(pageRouteWithSlash)) {
              // 提取资源路径
              const resourcePath = req.url.substring(pageRouteWithSlash.length);
              // 重写路由到实际的资源文件
              const pageDir = path.dirname(page.template);
              req.url = path.join(pageDir, resourcePath).replace(process.cwd(), '');
              rewritten = true;
              break;
            }
          }
        }

        next();
      });
    }
  };
}

// 插件：重命名HTML文件到dist根目录
function renameHtmlFiles() {
  return {
    name: 'rename-html-files',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');

      // 先复制所有HTML文件到根目录并修正路径
      Object.keys(pages).forEach((pageName) => {
        const page = pages[pageName];
        const sourcePath = path.join(distDir, page.template.replace(process.cwd(), ''));
        const targetPath = path.join(distDir, page.filename);

        if (fs.existsSync(sourcePath)) {
          const targetDir = path.dirname(targetPath);
          if (!fs.existsSync(targetDir)) {
            fs.mkdirSync(targetDir, { recursive: true });
          }

          // 读取HTML文件内容
          let htmlContent = fs.readFileSync(sourcePath, 'utf-8');

          // 修正资源路径，将相对路径改为相对于dist根目录的路径
          htmlContent = htmlContent.replace(/\.\.\/\.\.\/\.\.\/assets\//g, './assets/');

          // 写入目标文件
          fs.writeFileSync(targetPath, htmlContent);
        }
      });

      // 然后删除原始的src/pages目录结构
      const pagesDir = path.join(distDir, 'src', 'pages');
      if (fs.existsSync(pagesDir)) {
        deleteDirectoryRecursive(pagesDir);
      }

      // 如果src目录为空，也删除它
      const srcDir = path.join(distDir, 'src');
      if (fs.existsSync(srcDir)) {
        try {
          fs.rmdirSync(srcDir);
        } catch (e) {
          // src目录不为空，忽略错误
        }
      }
    }
  };
}

// 递归删除目录
function deleteDirectoryRecursive(dirPath) {
  if (fs.existsSync(dirPath)) {
    fs.readdirSync(dirPath).forEach((file) => {
      const filePath = path.join(dirPath, file);
      if (fs.lstatSync(filePath).isDirectory()) {
        deleteDirectoryRecursive(filePath);
      } else {
        fs.unlinkSync(filePath);
      }
    });
    fs.rmdirSync(dirPath);
  }
}

export default defineConfig(({ mode }) => {
  // const env = loadEnv(mode, process.cwd(), ""); // 加载所有变量
  // console.log(env);

  return {
    root: './',
    publicDir: './public/',
    base: './',
    plugins: [devRewritePlugin(), renameHtmlFiles()],
    server: {
      host: true,
      open: !isCodeSandbox // Open if it's not a CodeSandbox
    },
    build: {
      outDir: './dist',
      emptyOutDir: true,
      sourcemap: true,
      rollupOptions: {
        input: generateRollupInput()
      }
    }
  };
});
