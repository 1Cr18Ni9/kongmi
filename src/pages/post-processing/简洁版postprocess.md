下面给你一个**最小可用**的 Three.js postprocess 模板，核心目标只有两件事：

- 跑通 `EffectComposer + RenderPass + ShaderPass`
- 展示“如何自定义一个后期 shader”

这份模板已经尽量压缩到最少，但保留了最关键的结构。

---

## 最小版完整代码

```js
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

// 1. renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.style.margin = '0';
document.body.appendChild(renderer.domElement);

// 2. scene / camera
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x202025);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 3;

// 3. mesh
const mesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshNormalMaterial());
scene.add(mesh);

// 4. 自定义后期 Shader
const MyPostShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 }
  },

  vertexShader: `
    varying vec2 vUv;

    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,

  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    varying vec2 vUv;

    void main() {
      vec2 uv = vUv;

      // 一个最简单的横向波动
      uv.y += sin(uv.x * 10.0 + uTime * 2.0) * 0.02;

      vec4 color = texture2D(tDiffuse, uv);
      gl_FragColor = color;
    }
  `
};

// 5. composer
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const myPass = new ShaderPass(MyPostShader);
composer.addPass(myPass);

// 6. animate
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const t = clock.getElapsedTime();
  mesh.rotation.x = t * 0.8;
  mesh.rotation.y = t * 1.2;

  myPass.material.uniforms.uTime.value = t;

  composer.render();
}

animate();

// 7. resize
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;

  camera.aspect = w / h;
  camera.updateProjectionMatrix();

  renderer.setSize(w, h);
  composer.setSize(w, h);
});
```

---

## 这个模板里最重要的 4 个点

### 1. 必须先有 `RenderPass`

```js
composer.addPass(new RenderPass(scene, camera));
```

它先把场景渲染成一张纹理，后面的自定义 shader 才有东西可处理。

---

### 2. `tDiffuse` 是上一道结果

```glsl
uniform sampler2D tDiffuse;
```

在 `ShaderPass` 里，`tDiffuse` 通常就是上一道 pass 的输出纹理。

这句最关键：

```glsl
vec4 color = texture2D(tDiffuse, uv);
```

意思就是“读取当前屏幕图像”。

---

### 3. 顶点着色器通常几乎固定

```glsl
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
```

后期处理一般不改顶点逻辑，主要在 fragment shader 里做文章。

---

### 4. 真正的自定义效果都在 fragment shader

这个例子里我只做了一个最简单的 UV 扰动：

```glsl
uv.y += sin(uv.x * 10.0 + uTime * 2.0) * 0.02;
```

本质就是：

- 先拿原始 `uv`
- 改一下采样坐标
- 再去采样 `tDiffuse`

这就是大多数后期特效的基本套路。

---

## 你以后写自定义 postprocess，最小骨架可以直接记成这个

```js
const MyShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 }
  },
  vertexShader: `...`,
  fragmentShader: `...`
};

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const pass = new ShaderPass(MyShader);
composer.addPass(pass);

// render loop
pass.material.uniforms.uTime.value = time;
composer.render();
```

---

## 如果你想要一个“完全空白”的模板

连波动都不要，只保留结构，可以用这个：

```js
const MyPostShader = {
  uniforms: {
    tDiffuse: { value: null }
  },

  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,

  fragmentShader: `
    uniform sampler2D tDiffuse;
    varying vec2 vUv;

    void main() {
      vec4 color = texture2D(tDiffuse, vUv);
      gl_FragColor = color;
    }
  `
};
```

这就是一个**什么都不改，只透传屏幕纹理**的最小后期模板。
你后面只要改 `fragmentShader` 就行。

---

## 最后给你一句最实用的理解方式

写 postprocess，最核心就一句：

> **对 `tDiffuse` 这张屏幕纹理重新采样，然后把结果输出。**

你后面做的所有效果，基本都是这几类变化：

- 改 `uv`
- 多次采样
- 混色
- 加噪声
- 做邻域卷积

如果你要，我下一条可以继续给你一份：
