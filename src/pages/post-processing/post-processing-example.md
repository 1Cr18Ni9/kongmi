下面我直接写一个 **Three.js 自定义 postprocess 效果**，目标是：

- 用 `EffectComposer + RenderPass + ShaderPass`
- 自定义一个最常见也最好理解的效果：**扫描波纹 + 轻微色偏**
- 重点展示一个完整自定义后期效果该怎么写

这个例子很适合作为模板，后面你改 fragment shader 就能做出很多自己的效果。

---

# 一、效果说明

这个自定义后期效果会做三件事：

1. 正常读取屏幕纹理 `tDiffuse`
2. 基于时间 `uTime` 做一个从中心向外扩散的波纹扰动
3. 叠加一点 RGB 偏移，制造“能量扫描”感

本质上就是：

- `RenderPass` 先把场景渲染到纹理
- `ShaderPass` 再对这张纹理做二次处理

---

# 二、完整示例代码

下面是一份可以直接运行的示例。

## 1）主程序

```js
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

// -----------------------------
// 基础场景
// -----------------------------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.style.margin = '0';
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0f1220');

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 1, 5);

// -----------------------------
// 灯光
// -----------------------------
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
dirLight.position.set(3, 4, 2);
scene.add(dirLight);

// -----------------------------
// 模型
// -----------------------------
const group = new THREE.Group();
scene.add(group);

const geometry1 = new THREE.TorusKnotGeometry(0.8, 0.28, 180, 24);
const material1 = new THREE.MeshStandardMaterial({
  color: '#6aa9ff',
  metalness: 0.25,
  roughness: 0.2
});
const mesh1 = new THREE.Mesh(geometry1, material1);
mesh1.position.x = -1.2;
group.add(mesh1);

const geometry2 = new THREE.IcosahedronGeometry(0.9, 1);
const material2 = new THREE.MeshStandardMaterial({
  color: '#ffb86b',
  metalness: 0.1,
  roughness: 0.35
});
const mesh2 = new THREE.Mesh(geometry2, material2);
mesh2.position.x = 1.2;
group.add(mesh2);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 20),
  new THREE.MeshStandardMaterial({
    color: '#1a1f35',
    roughness: 0.95,
    metalness: 0.05
  })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -1.6;
scene.add(floor);

// -----------------------------
// 自定义后期 Shader
// -----------------------------
const CustomWaveShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uStrength: { value: 0.03 }, // 扰动强度
    uSpeed: { value: 1.2 }, // 波纹速度
    uWaveWidth: { value: 0.12 } // 波纹宽度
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
    uniform vec2 uResolution;
    uniform float uStrength;
    uniform float uSpeed;
    uniform float uWaveWidth;

    varying vec2 vUv;

    void main() {
      vec2 uv = vUv;

      // 将 uv 转成以屏幕中心为原点的坐标
      vec2 center = vec2(0.5, 0.5);
      vec2 dir = uv - center;

      // 修正宽高比，避免圆形波纹变椭圆
      dir.x *= uResolution.x / uResolution.y;

      float dist = length(dir);

      // 一个随时间向外扩散的波前
      float waveFront = fract(uTime * uSpeed);

      // dist 与 waveFront 越接近，说明当前像素越靠近波纹边缘
      float wave = 1.0 - smoothstep(0.0, uWaveWidth, abs(dist - waveFront));

      // 朝径向方向扰动 uv
      vec2 offset = normalize(dir + 1e-6) * wave * uStrength;

      // 做轻微 RGB 色偏，增强后期感
      vec4 colorR = texture2D(tDiffuse, uv + offset * 1.2);
      vec4 colorG = texture2D(tDiffuse, uv + offset * 0.8);
      vec4 colorB = texture2D(tDiffuse, uv + offset * 0.4);

      vec4 finalColor;
      finalColor.r = colorR.r;
      finalColor.g = colorG.g;
      finalColor.b = colorB.b;
      finalColor.a = 1.0;

      // 给波纹区域增加一点亮度
      finalColor.rgb += wave * 0.12;

      gl_FragColor = finalColor;
    }
  `
};

// -----------------------------
// 后期处理管线
// -----------------------------
const composer = new EffectComposer(renderer);

const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);

const customPass = new ShaderPass(CustomWaveShader);
composer.addPass(customPass);

// -----------------------------
// 动画
// -----------------------------
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const elapsed = clock.getElapsedTime();

  group.rotation.y = elapsed * 0.35;
  mesh1.rotation.x = elapsed * 0.8;
  mesh2.rotation.y = elapsed * 0.9;

  customPass.material.uniforms.uTime.value = elapsed;

  composer.render();
}

animate();

// -----------------------------
// 自适应
// -----------------------------
window.addEventListener('resize', () => {
  const width = window.innerWidth;
  const height = window.innerHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
  composer.setSize(width, height);

  customPass.material.uniforms.uResolution.value.set(width, height);
});
```

---

# 三、这个自定义 postprocess 的结构怎么理解

## 1）为什么一定要先有 `RenderPass`

因为后处理的输入不是 Mesh，而是“场景渲染结果纹理”。

这句：

```js
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);
```

意思就是先把 `scene` 渲染出来，生成一张纹理。

后面的 `ShaderPass` 实际处理的是这张纹理。

---

## 2）`ShaderPass` 里最关键的 uniform 是 `tDiffuse`

```js
uniforms: {
  tDiffuse: {
    value: null;
  }
}
```

`ShaderPass` 会自动把上一道 pass 的结果传进来，默认塞给 `tDiffuse`。

所以你在 fragment shader 里这样写：

```glsl
vec4 color = texture2D(tDiffuse, uv);
```

拿到的就是“当前屏幕图像”。

---

## 3）顶点着色器为什么这么简单

```glsl
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
```

因为后期处理本质上是在画一个全屏几何体。

这里 vertex shader 的任务只是：

- 把 `uv` 传给 fragment shader
- 正常输出顶点位置

后处理真正的逻辑基本都在 fragment shader 里。

---

# 四、fragment shader 核心逻辑拆解

---

## 1）先拿当前像素坐标

```glsl
vec2 uv = vUv;
```

`vUv` 范围是 `[0,1]`。

例如：

- 左下角大概 `(0, 0)`
- 中心大概 `(0.5, 0.5)`
- 右上角大概 `(1, 1)`

---

## 2）计算当前像素到屏幕中心的距离

```glsl
vec2 center = vec2(0.5, 0.5);
vec2 dir = uv - center;
dir.x *= uResolution.x / uResolution.y;
float dist = length(dir);
```

这里 `dist` 就表示“这个像素离屏幕中心有多远”。

`dir.x *= uResolution.x / uResolution.y` 是为了修正宽高比，不然圆形波纹会拉伸成椭圆。

---

## 3）让波纹往外扩散

```glsl
float waveFront = fract(uTime * uSpeed);
```

这会让 `waveFront` 在 `0~1` 之间循环变化。

你可以把它理解成“当前波纹半径”。

---

## 4）判断当前像素是不是位于波纹边缘

```glsl
float wave = 1.0 - smoothstep(0.0, uWaveWidth, abs(dist - waveFront));
```

意思是：

- 如果当前像素距离 `dist` 和波纹半径 `waveFront` 非常接近
- 那它就在波纹带上
- `wave` 就接近 1
- 否则接近 0

这就是一个“环形权重”。

---

## 5）用这个权重去扰动采样坐标

```glsl
vec2 offset = normalize(dir + 1e-6) * wave * uStrength;
```

这一步很关键。

它表示：

- 沿着从中心指向当前像素的方向
- 把采样位置稍微推开一点

这样采样到的就不是原像素，而是“附近被拉扯过”的像素，于是就产生扭曲效果。

---

## 6）做 RGB 偏移

```glsl
vec4 colorR = texture2D(tDiffuse, uv + offset * 1.2);
vec4 colorG = texture2D(tDiffuse, uv + offset * 0.8);
vec4 colorB = texture2D(tDiffuse, uv + offset * 0.4);
```

这不是必须的，但特别适合演示“后期效果感”。

因为：

- R 通道采样得更远一点
- G 通道采样得中间一点
- B 通道采样得近一点

最后拼回去后，会出现轻微色散。

---

# 五、如果你想把它改成“更像一个真正自定义效果”，可以怎么改

下面给你几个很常见的改法。

---

## 1）改成黑白扫描

把最后输出改成灰度：

```glsl
float gray = dot(finalColor.rgb, vec3(0.299, 0.587, 0.114));
finalColor.rgb = mix(finalColor.rgb, vec3(gray), 0.6);
```

---

## 2）改成热浪扭曲

不要做环形波纹，而是按 y 方向做正弦偏移：

```glsl
vec2 distortedUv = uv;
distortedUv.x += sin(uv.y * 20.0 + uTime * 4.0) * 0.01;
vec4 color = texture2D(tDiffuse, distortedUv);
```

---

## 3）改成故障 glitch

增加随机跳变：

```glsl
float noise = fract(sin(dot(uv + uTime, vec2(12.9898, 78.233))) * 43758.5453);
uv.x += (noise - 0.5) * 0.02;
```

---

## 4）改成 vignette 暗角

```glsl
float d = distance(vUv, vec2(0.5));
finalColor.rgb *= smoothstep(0.8, 0.2, d);
```

---

# 六、你写自定义后期时最该记住的套路

其实就 4 步：

## 第一步：定义 uniforms

常见有：

- `tDiffuse`
- `uTime`
- `uResolution`
- `uMouse`
- `uStrength`

---

## 第二步：顶点着色器传 `uv`

几乎固定模板：

```glsl
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
```

---

## 第三步：fragment shader 里基于 `uv` 改采样

最核心就是这句：

```glsl
vec4 color = texture2D(tDiffuse, uv);
```

你要做的所有效果，基本都是围绕：

- 改 `uv`
- 多次采样
- 混合颜色
- 加噪声
- 做卷积

展开的。

---

## 第四步：把 pass 挂到 composer

```js
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new ShaderPass(CustomShader));
```

渲染时记住：

```js
composer.render();
```

不要再直接 `renderer.render(scene, camera)`。

---

# 七、一个更工程化的封装写法

如果你不想把 shader 对象直接写在主文件里，可以封装成模块：

```js
import * as THREE from 'three';

export const CustomWaveShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uStrength: { value: 0.03 },
    uSpeed: { value: 1.2 },
    uWaveWidth: { value: 0.12 }
  },
  vertexShader: `...`,
  fragmentShader: `...`
};
```

主文件里直接：

```js
const customPass = new ShaderPass(CustomWaveShader);
composer.addPass(customPass);
```

这样会清晰很多。

---

# 八、你可以把它理解成一个最小自定义模板

这个例子已经覆盖了自定义 postprocess 的几个关键点：

- 自己写 `ShaderPass`
- 使用 `tDiffuse`
- 使用 `uResolution`
- 使用 `uTime`
- 做 UV 扰动
- 多次采样做颜色偏移
- 在 resize 时更新 uniform

这些已经足够你继续做：

- 扫描线
- Glitch
- Bloom 前置 mask
- 局部色偏
- CRT
- VHS
- 热浪
- 冲击波
- 水波纹

---

如果你要，我下一条可以继续给你两种版本里的任意一种：

1. **更简洁的最小版 postprocess 模板**
2. **更炫一点的 glitch 自定义效果**
3. **只对某个 Mesh 生效的 postprocess 示例**
