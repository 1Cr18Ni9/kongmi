import { resolve } from 'path';
import { readdirSync } from 'fs';

const PAGES_DIR = resolve(__dirname, '../src/pages');

/**
 * 页面文件夹过滤：返回 true 保留，false 排除。
 * 便于后续扩展：排除内部目录、公共组件、测试目录等。
 */
function pageFilter(dirName) {
  if (dirName.startsWith('_')) return false; // 约定 _ 开头为内部/私有
  if (dirName.startsWith('.')) return false; // 隐藏目录
  // 可追加： dirName === 'components'、dirName === 'shared' 等
  return true;
}

/** 从 src/pages 读取子目录列表，经 filter 后得到页面名列表 */
function getPageNames() {
  return readdirSync(PAGES_DIR, { withFileTypes: true })
    .filter((dirent) => dirent.isDirectory() && pageFilter(dirent.name))
    .map((dirent) => dirent.name)
    .sort(); // 保证顺序稳定，如希望 home 优先可改为自定义排序
}

// 根据文件夹名自动生成多页面配置：路由名与路径均与文件夹名一致
const pageNames = getPageNames();
export const pages = Object.fromEntries(
  pageNames.map((name) => [
    name,
    {
      entry: resolve(PAGES_DIR, name, 'main.js'),
      template: resolve(PAGES_DIR, name, 'index.html'),
      filename: `${name}.html`,
      route: `/${name}`,
      title: `${name
        .split('-')
        .map((s) => s[0].toUpperCase() + s.slice(1))
        .join(' ')}`
    }
  ])
);

// 生成Vite构建配置的input对象
export const generateRollupInput = () => {
  const input = {};
  Object.keys(pages).forEach((pageName) => {
    input[pageName] = pages[pageName].template;
  });
  return input;
};

// 生成Vite构建配置的output对象
export const generateRollupOutput = () => {
  return {
    entryFileNames: 'assets/[name]-[hash].js',
    chunkFileNames: 'assets/[name]-[hash].js',
    assetFileNames: 'assets/[name]-[hash].[ext]'
  };
};
