下面给你一个**只对某个 Mesh 生效**的 **postprocess 精简示例**，思路尽量简单：

- 正常渲染整个场景
- 单独把目标 Mesh 渲染到一张 `RenderTarget`
- 对这张目标纹理做一个简单后期效果
- 最后把它叠加回主场景

这个方案最适合作为“单对象后期”的入门模板，因为逻辑很直观。

---

# 方案思路

我们只做两层：

### 第 1 层：主场景

正常渲染整个场景。

### 第 2 层：目标 Mesh

只渲染你想加效果的那个 Mesh 到离屏纹理，然后在后处理 shader 里给它做一点 UV 扰动 / 发光，再叠加回屏幕。

---

# 完整精简示例

```js
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

// =====================
// 1. renderer / scene / camera
// =====================
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.style.margin = '0';
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x202025);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 1.2, 5);

// =====================
// 2. light
// =====================
scene.add(new THREE.AmbientLight(0xffffff, 0.8));

const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
dirLight.position.set(3, 4, 2);
scene.add(dirLight);

// =====================
// 3. objects
// =====================
const normalMesh = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshStandardMaterial({ color: 0x4f8ef7 })
);
normalMesh.position.x = -1.5;
scene.add(normalMesh);

// 这个是“只对它生效 postprocess”的目标 Mesh
const targetMesh = new THREE.Mesh(
  new THREE.SphereGeometry(0.7, 32, 32),
  new THREE.MeshStandardMaterial({ color: 0xff8844 })
);
targetMesh.position.x = 1.5;
scene.add(targetMesh);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(10, 10),
  new THREE.MeshStandardMaterial({ color: 0x2a2a35, roughness: 1.0 })
);
floor.rotation.x = -Math.PI * 0.5;
floor.position.y = -1;
scene.add(floor);

// =====================
// 4. 单独给目标 Mesh 准备一个 scene
// =====================
const targetScene = new THREE.Scene();

// 关键：目标 scene 里只放需要做 postprocess 的物体
targetScene.add(targetMesh);

// 注意：如果你把 targetMesh 加进 targetScene，它会从原 scene 脱离。
// 所以更稳妥的做法是 clone 一个“显示代理”：
scene.remove(targetMesh);

const targetMeshMain = targetMesh;
scene.add(targetMeshMain);

const targetMeshFX = targetMesh.clone();
targetMeshFX.material = targetMesh.material.clone();
targetScene.add(targetMeshFX);

// =====================
// 5. 离屏 RenderTarget：只渲染目标 Mesh
// =====================
const targetRT = new THREE.WebGLRenderTarget(
  window.innerWidth * Math.min(window.devicePixelRatio, 2),
  window.innerHeight * Math.min(window.devicePixelRatio, 2),
  {
    depthBuffer: false,
    stencilBuffer: false
  }
);

// =====================
// 6. 主场景 composer
// =====================
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

// =====================
// 7. 自定义 ShaderPass：把目标 RT 叠加回主画面
// =====================
const SelectivePostShader = {
  uniforms: {
    tDiffuse: { value: null }, // 主场景
    tTarget: { value: targetRT.texture }, // 目标 Mesh 单独纹理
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
    uniform sampler2D tTarget;
    uniform float uTime;
    varying vec2 vUv;

    void main() {
      vec2 uv = vUv;

      // 主场景颜色
      vec4 baseColor = texture2D(tDiffuse, uv);

      // 只属于目标 Mesh 的离屏纹理
      vec2 fxUv = uv;
      fxUv.y += sin(fxUv.x * 12.0 + uTime * 3.0) * 0.01;

      vec4 targetColor = texture2D(tTarget, fxUv);

      // 目标层做一点增强
      targetColor.rgb *= 1.4;

      // 利用 alpha / 颜色强度作为混合依据
      // 黑背景 + 有色目标物时，这样足够当作最小示例
      float mask = max(targetColor.r, max(targetColor.g, targetColor.b));
      mask = smoothstep(0.05, 0.2, mask);

      vec3 finalColor = mix(baseColor.rgb, baseColor.rgb + targetColor.rgb, mask);

      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};

const selectivePass = new ShaderPass(SelectivePostShader);
composer.addPass(selectivePass);

// =====================
// 8. 动画
// =====================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const t = clock.getElapsedTime();

  normalMesh.rotation.x = t * 0.8;
  normalMesh.rotation.y = t * 1.1;

  targetMeshMain.rotation.y = t * 1.2;
  targetMeshMain.rotation.x = t * 0.6;

  // 保持 targetScene 里的代理物体和主场景同步
  targetMeshFX.position.copy(targetMeshMain.position);
  targetMeshFX.rotation.copy(targetMeshMain.rotation);
  targetMeshFX.scale.copy(targetMeshMain.scale);

  // 1) 先把目标 Mesh 单独渲染到 targetRT
  renderer.setRenderTarget(targetRT);
  renderer.clear();
  renderer.render(targetScene, camera);

  // 2) 再跑主 composer
  renderer.setRenderTarget(null);

  selectivePass.material.uniforms.uTime.value = t;
  composer.render();
}

animate();

// =====================
// 9. resize
// =====================
window.addEventListener('resize', () => {
  const dpr = Math.min(window.devicePixelRatio, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;

  camera.aspect = w / h;
  camera.updateProjectionMatrix();

  renderer.setSize(w, h);
  composer.setSize(w, h);
  targetRT.setSize(w * dpr, h * dpr);
});
```

---

# 这个示例为什么“只对某个 Mesh 生效”

关键在这里：

```js
const targetScene = new THREE.Scene();
targetScene.add(targetMeshFX);
```

然后每帧先做：

```js
renderer.setRenderTarget(targetRT);
renderer.clear();
renderer.render(targetScene, camera);
```

这一步只会把 `targetMeshFX` 渲染到 `targetRT` 里。

所以后面 shader 里的：

```glsl
vec4 targetColor = texture2D(tTarget, fxUv);
```

读到的就只有目标 Mesh 对应的图像。

也就是说：

- `tDiffuse` = 全场景
- `tTarget` = 只有那个目标物体

最终你只对 `tTarget` 做波动和增强，再混回 `tDiffuse`，效果就只会出现在那个 Mesh 上。

---

# 这个例子里最值得记住的结构

## 1. 两路输入

```glsl
uniform sampler2D tDiffuse;
uniform sampler2D tTarget;
```

- `tDiffuse` 是主场景
- `tTarget` 是目标物体单独图层

---

## 2. 只改目标层

```glsl
vec2 fxUv = uv;
fxUv.y += sin(fxUv.x * 12.0 + uTime * 3.0) * 0.01;
vec4 targetColor = texture2D(tTarget, fxUv);
```

这里的波动只作用于目标层，不改主场景。

---

## 3. 最后合成

```glsl
vec3 finalColor = mix(baseColor.rgb, baseColor.rgb + targetColor.rgb, mask);
```

所以视觉上看起来就是：

> 只有那个球体有 postprocess，别的物体没有。

---

# 这个精简方案的优点

### 优点

- 非常直观
- 容易调试
- 最适合做 selective glow / selective distortion / selective glitch
- 很容易扩展成只对一组 Mesh 生效

### 缺点

- 需要多一次渲染
- 目标物体多了以后成本会上升
- 透明物体时要更仔细处理混合关系

---

# 如果你想更进一步精简

还可以把“单独 scene + clone”换成 **layers** 方案，这样不用 clone mesh。

思路是：

- 主相机渲染 layer 0
- 目标 Mesh 放到 layer 1
- 用同一个 camera 切换 layer 分别渲染主场景和目标层

但对入门来说，我更建议你先理解上面这个版本，因为它最容易看懂。

---

# 一句话总结

这个示例的本质是：

> **先把目标 Mesh 单独渲染成一张纹理，再只对这张纹理做后期，最后把它叠加回主场景。**

如果你愿意，我下一条可以直接给你一个更实用的版本：

---

下面我把它压到一个**真正更短的最小版**。

目标：

- pass 自己提供 `setTargetMesh(mesh)`
- 内部自动“只渲染这个 mesh”
- 最后做一个很轻的波动合成
- 尽量只保留核心结构

---

## 1）最小版 `SelectiveMeshPass`

```js id="roqtkq"
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';

export class SelectiveMeshPass extends Pass {
  constructor(scene, camera, width = 1, height = 1) {
    super();

    this.scene = scene;
    this.camera = camera;
    this.targetMesh = null;

    this.rt = new THREE.WebGLRenderTarget(width, height, {
      depthBuffer: true
    });

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
        tTarget: { value: this.rt.texture },
        uTime: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform sampler2D tTarget;
        uniform float uTime;
        varying vec2 vUv;

        void main() {
          vec4 base = texture2D(tDiffuse, vUv);

          vec2 uv = vUv;
          uv.y += sin(uv.x * 12.0 + uTime * 3.0) * 0.01;

          vec4 fx = texture2D(tTarget, uv);

          // 目标层透明背景，直接按 alpha 混合
          vec3 color = mix(base.rgb, base.rgb + fx.rgb, fx.a);

          gl_FragColor = vec4(color, 1.0);
        }
      `
    });

    this.fsQuad = new FullScreenQuad(this.material);
  }

  setTargetMesh(mesh) {
    this.targetMesh = mesh;
  }

  setSize(width, height) {
    this.rt.setSize(width, height);
  }

  render(renderer, writeBuffer, readBuffer) {
    this.material.uniforms.tDiffuse.value = readBuffer.texture;

    if (this.targetMesh) {
      const oldVisible = [];

      this.scene.traverse((obj) => {
        oldVisible.push([obj, obj.visible]);
        obj.visible = obj === this.targetMesh;
      });

      renderer.setRenderTarget(this.rt);
      renderer.setClearColor(0x000000, 0);
      renderer.clear();
      renderer.render(this.scene, this.camera);

      oldVisible.forEach(([obj, visible]) => {
        obj.visible = visible;
      });
    }

    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.fsQuad.render(renderer);
  }

  dispose() {
    this.rt.dispose();
    this.material.dispose();
    this.fsQuad.dispose();
  }
}
```

---

## 2）使用方式

```js id="st6z9y"
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { SelectiveMeshPass } from './SelectiveMeshPass.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.style.margin = '0';
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x202025);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 5;

scene.add(new THREE.AmbientLight(0xffffff, 1));

const box = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshNormalMaterial());
box.position.x = -1.5;
scene.add(box);

const sphere = new THREE.Mesh(
  new THREE.SphereGeometry(0.7, 32, 32),
  new THREE.MeshStandardMaterial({ color: 0xff8844 })
);
sphere.position.x = 1.5;
scene.add(sphere);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const selectivePass = new SelectiveMeshPass(scene, camera, window.innerWidth, window.innerHeight);
selectivePass.setTargetMesh(sphere);
composer.addPass(selectivePass);

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const t = clock.getElapsedTime();
  box.rotation.x = t * 0.8;
  box.rotation.y = t * 1.2;
  sphere.rotation.y = t;

  selectivePass.material.uniforms.uTime.value = t;

  composer.render();
}

animate();

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;

  camera.aspect = w / h;
  camera.updateProjectionMatrix();

  renderer.setSize(w, h);
  composer.setSize(w, h);
  selectivePass.setSize(w, h);
});
```

---

## 3）这版相比上一版进一步删掉了什么

删掉了这些非核心内容：

- `setTime()` 方法
- 单独的可见性缓存 `Map`
- 递归判断子节点逻辑
- clear color 恢复逻辑
- 额外的工程性保护

所以现在只保留最核心的 3 步：

### 第一步

从 `readBuffer` 拿主场景：

```js id="e44vcq"
this.material.uniforms.tDiffuse.value = readBuffer.texture;
```

### 第二步

把 `targetMesh` 单独渲染到 RT：

```js id="kq9pdk"
this.scene.traverse((obj) => {
  oldVisible.push([obj, obj.visible]);
  obj.visible = obj === this.targetMesh;
});
```

### 第三步

全屏 shader 合成：

```glsl id="ywm7i2"
vec4 base = texture2D(tDiffuse, vUv);
vec4 fx = texture2D(tTarget, uv);
vec3 color = mix(base.rgb, base.rgb + fx.rgb, fx.a);
```

---

## 4）这个最小版的限制

这版是“教学最小版”，所以有几个已知限制：

- 只适合单个独立 mesh
- 如果目标 mesh 还有子节点，这版不会自动保留子节点
- 每帧改全场景 `visible`，大型场景不够优雅
- 没处理透明物体的复杂情况

也就是说，它适合你现在这个目的：

> **理解“给 pass 指定一个 target mesh，然后只对它做 postprocess”这个模式**

但如果要进项目，我更建议你下一步升级成：

- `layers` 版
- 或“目标 mesh + 子树”版

---

## 5）一句话记住这个最小版

这个 pass 的本质就是：

> **先把目标 mesh 单独渲染到 `rt`，再在 fragment shader 里把 `rt.texture` 当作局部特效层叠回 `tDiffuse`。**

如果你愿意，我下一条可以继续给你一个**同样短，但改成 `layers` 实现的最小版**。
