# 多页面应用架构配置方案

## 1. 目录结构设计

### 整体目录结构

```
├── config/                # 配置文件目录
│   └── pages.config.js    # 多页面配置文件
├── src/                   # 源代码目录
│   ├── pages/             # 页面目录
│   │   ├── home/          # 首页
│   │   │   ├── index.html # 页面入口HTML
│   │   │   ├── main.js    # 页面逻辑JavaScript
│   │   │   └── style.css  # 页面样式CSS
│   │   ├── page1/         # 页面1
│   │   │   ├── index.html
│   │   │   ├── main.js
│   │   │   └── style.css
│   │   └── page2/         # 页面2
│   │       ├── index.html
│   │       ├── main.js
│   │       └── style.css
│   └── Learn-GLSL-Shaders-from-Scratch.md
├── dist/                  # 构建输出目录
├── package.json           # 项目配置文件
└── vite.config.js         # Vite主配置文件
```

### 目录结构说明

- **config/**: 存放项目配置文件，特别是多页面配置
- **src/pages/**: 存放所有页面，每个页面是一个独立的目录
- **src/pages/[pageName]/**: 每个页面的独立目录，包含该页面的所有资源
- **dist/**: 构建输出目录，会根据页面结构自动生成对应目录

## 2. 配置文件拆分策略

### 2.1 多页面配置文件 (config/pages.config.js)

```javascript
import { resolve } from 'path';

// 多页面配置
export const pages = {
  home: {
    entry: resolve(__dirname, '../src/pages/home/main.js'),
    template: resolve(__dirname, '../src/pages/home/index.html'),
    filename: 'home.html',
    route: '/home',
    title: 'Home Page'
  },
  page1: {
    entry: resolve(__dirname, '../src/pages/page1/main.js'),
    template: resolve(__dirname, '../src/pages/page1/index.html'),
    filename: 'page1.html',
    route: '/page1',
    title: 'Page 1'
  },
  page2: {
    entry: resolve(__dirname, '../src/pages/page2/main.js'),
    template: resolve(__dirname, '../src/pages/page2/index.html'),
    filename: 'page2.html',
    route: '/page2',
    title: 'Page 2'
  }
};

// 生成Vite构建配置的input对象
export const generateRollupInput = () => {
  const input = {};
  Object.keys(pages).forEach((pageName) => {
    input[pageName] = pages[pageName].template;
  });
  return input;
};
```

### 2.2 Vite主配置文件 (vite.config.js)

```javascript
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
        for (const pageName of pageNames) {
          const page = pages[pageName];
          if (req.url === page.route) {
            // 重写路由到实际的HTML文件
            req.url = page.template.replace(process.cwd(), '');
            break;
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
```

### 2.3 插件说明

#### devRewritePlugin

- **作用**：开发环境路由重写和根路径重定向
- **原理**：
  - 拦截HTTP请求，将简洁的无后缀路由（如/home）重写为实际的HTML文件路径（如/src/pages/home/index.html）
  - 根路径（/）自动重定向到/home，提升用户体验
- **优势**：使开发环境的路由和生产环境保持一致，提高开发体验

#### renameHtmlFiles

- **作用**：生产环境HTML文件重命名和移动
- **原理**：构建完成后，将HTML文件从原始位置复制到dist根目录，并修正资源路径
- **优势**：实现简洁的生产环境路由，便于部署和访问

## 3. 页面路由规则

### 3.1 开发环境路由

- 根路径: http://localhost:5173/ (自动重定向到/home)
- 首页: http://localhost:5173/home
- 页面1: http://localhost:5173/page1
- 页面2: http://localhost:5173/page2

### 3.2 生产环境路由

- 首页: /home
- 页面1: /page1
- 页面2: /page2

### 3.3 页面间导航

在每个页面的HTML文件中，添加导航链接：

```html
<nav>
  <a href="/home">Home</a>
  <a href="/page1">Page 1</a>
  <a href="/page2">Page 2</a>
</nav>
```

### 3.4 路由配置说明

- 开发环境：通过自定义插件实现路由重写，将简洁的路由映射到实际的HTML文件
- 生产环境：通过构建插件自动将HTML文件重命名并移动到dist根目录，实现简洁的路由
- 两种环境的路由保持一致，便于开发和测试

## 4. 构建优化建议

### 4.1 代码分割

- 每个页面的JavaScript代码会被单独打包，避免不必要的资源加载
- 共享的依赖（如Three.js）会被提取到单独的chunk中，减少重复加载

### 4.2 资源按需加载

- 每个页面只加载自己需要的资源，不会加载其他页面的资源
- CSS文件会根据页面单独打包，避免样式冲突

### 4.3 缓存优化

- 构建输出的文件名包含哈希值，便于浏览器缓存
- 共享依赖的chunk文件名保持稳定，有利于长期缓存

## 5. 开发体验优化

### 5.1 热更新

- 支持开发服务器热更新功能，修改文件后会自动更新页面
- 热更新只影响修改的页面，不会影响其他页面

### 5.2 多页面同时开发

- 可以在浏览器中同时打开多个页面进行开发
- 每个页面的修改都会独立热更新

## 6. 页面隔离

### 6.1 JavaScript作用域隔离

- 每个页面的JavaScript代码在独立的模块作用域中运行
- 不会产生全局变量冲突

### 6.2 样式隔离

- 每个页面的CSS文件独立加载
- 建议使用CSS Modules或命名空间来进一步避免样式冲突

## 7. 新增页面流程

1. **创建页面目录**: 在 `src/pages/` 下创建新的页面目录，如 `new-page`
2. **创建页面文件**: 在新目录中创建 `index.html`、`main.js` 和 `style.css` 文件
3. **配置页面信息**: 在 `config/pages.config.js` 中添加新页面的配置
4. **构建和测试**: 运行 `yarn build` 构建项目，验证新页面是否正确构建

## 8. 扩展建议

### 8.1 公共组件

- 可以在 `src/components/` 目录中创建公共组件，供多个页面使用
- 使用ES模块导入方式在页面中使用公共组件

### 8.2 公共样式

- 可以在 `src/styles/` 目录中创建公共样式文件
- 在页面的CSS文件中导入公共样式

### 8.3 环境配置

- 可以在 `config/` 目录中添加环境配置文件，如 `env.config.js`
- 根据不同环境（开发、生产）配置不同的参数

## 9. 总结

本配置方案实现了以下目标：

- ✅ 多页面目录结构，每个页面拥有独立的资源
- ✅ 配置文件拆分，避免主配置文件体积过大
- ✅ 构建优化，资源按需加载，避免冗余
- ✅ 开发体验良好，支持热更新和多页面同时开发
- ✅ 页面隔离，JavaScript作用域和样式互不干扰

该方案兼顾了可维护性与扩展性，便于后续新增页面或调整现有页面结构。
