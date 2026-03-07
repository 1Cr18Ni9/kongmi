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

// 生成Vite构建配置的output对象
export const generateRollupOutput = () => {
  return {
    entryFileNames: 'assets/[name]-[hash].js',
    chunkFileNames: 'assets/[name]-[hash].js',
    assetFileNames: 'assets/[name]-[hash].[ext]'
  };
};
