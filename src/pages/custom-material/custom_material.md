# 扩展：Three.js 着色器常用修改点

## 一、顶点着色器修改点

### 1.1 顶点变换相关

| 包含文件                 | 功能         | 位置           | 应用场景           | 示例代码                                  |
| ------------------------ | ------------ | -------------- | ------------------ | ----------------------------------------- |
| `<begin_vertex>`         | 顶点变换开始 | 顶点着色器中部 | 基础顶点变换       | `transformed += sin(uTime) * 0.1;`        |
| `<project_vertex>`       | 顶点投影     | 顶点着色器末尾 | 透视效果修改       | `gl_Position.z *= 0.9;`                   |
| `<worldpos_vertex>`      | 世界空间位置 | 顶点着色器中部 | 基于世界位置的效果 | `vWorldPos = worldPosition;`              |
| `<defaultnormal_vertex>` | 法线计算     | 顶点着色器中部 | 法线修改、凹凸效果 | `objectNormal = normalize(objectNormal);` |
| `<morphtarget_vertex>`   | morph 目标   | 顶点着色器中部 | 形状动画           | 调整 morph 权重                           |

### 1.2 UV 坐标相关

| 包含文件                   | 功能        | 位置           | 应用场景     | 示例代码                  |
| -------------------------- | ----------- | -------------- | ------------ | ------------------------- |
| `<uv_vertex>`              | UV 坐标处理 | 顶点着色器中部 | 纹理坐标变换 | `vUv = uv * 2.0 + uTime;` |
| `<uv2_vertex>`             | 第二 UV 集  | 顶点着色器中部 | 多重纹理     | `vUv2 = uv2 * 0.5;`       |
| `<displacementmap_vertex>` | 位移贴图    | 顶点着色器中部 | 高度场效果   | 自定义位移计算            |

### 1.3 颜色和材质相关

| 包含文件               | 功能         | 位置           | 应用场景     | 示例代码                |
| ---------------------- | ------------ | -------------- | ------------ | ----------------------- |
| `<color_vertex>`       | 顶点颜色     | 顶点着色器中部 | 顶点颜色混合 | `vColor = color * 0.5;` |
| `<skinning_vertex>`    | 蒙皮动画     | 顶点着色器中部 | 骨骼动画修改 | 调整蒙皮权重            |
| `<logdepthbuf_vertex>` | 对数深度缓冲 | 顶点着色器末尾 | 深度精度优化 | 自定义深度计算          |

---

## 二、片元着色器修改点

### 2.1 颜色和纹理相关

| 包含文件                 | 功能       | 位置           | 应用场景     | 示例代码                               |
| ------------------------ | ---------- | -------------- | ------------ | -------------------------------------- |
| `<color_fragment>`       | 颜色处理   | 片元着色器中部 | 基础颜色修改 | `diffuseColor.rgb *= 0.8;`             |
| `<map_fragment>`         | 纹理映射   | 片元着色器中部 | 纹理效果     | `diffuseColor *= texture2D(map, vUv);` |
| `<alphamap_fragment>`    | 透明度贴图 | 片元着色器中部 | 透明效果     | 自定义透明度计算                       |
| `<aomap_fragment>`       | 环境光遮蔽 | 片元着色器中部 | 阴影细节     | 调整 AO 强度                           |
| `<emissivemap_fragment>` | 自发光贴图 | 片元着色器中部 | 发光效果     | 增强自发光                             |

### 2.2 光照和阴影相关

| 包含文件                     | 功能         | 位置           | 应用场景     | 示例代码         |
| ---------------------------- | ------------ | -------------- | ------------ | ---------------- |
| `<lights_fragment_begin>`    | 光照计算开始 | 片元着色器中部 | 光照模型修改 | 自定义光照计算   |
| `<lights_fragment_maps>`     | 光照贴图     | 片元着色器中部 | 光照贴图效果 | 调整光照贴图影响 |
| `<shadowmap_fragment>`       | 阴影贴图     | 片元着色器中部 | 阴影效果     | 自定义阴影计算   |
| `<clipping_planes_fragment>` | 裁剪平面     | 片元着色器开头 | 裁剪效果     | 添加自定义裁剪   |

### 2.3 后期效果相关

| 包含文件                         | 功能       | 位置           | 应用场景   | 示例代码        |
| -------------------------------- | ---------- | -------------- | ---------- | --------------- |
| `<fog_fragment>`                 | 雾效       | 片元着色器末尾 | 雾效修改   | 自定义雾效计算  |
| `<tonemapping_fragment>`         | 色调映射   | 片元着色器末尾 | 色彩调整   | 自定义色调映射  |
| `<encodings_fragment>`           | 颜色编码   | 片元着色器末尾 | 颜色空间   | 调整颜色编码    |
| `<dithering_fragment>`           | 抖动       | 片元着色器末尾 | 抗锯齿     | 自定义抖动效果  |
| `<premultiplied_alpha_fragment>` | 预乘 alpha | 片元着色器末尾 | 透明度处理 | 调整 alpha 混合 |

---

## 三、高级修改点

### 3.1 材质特定修改点

| 材质类型                 | 特有修改点                | 应用场景   | 示例代码         |
| ------------------------ | ------------------------- | ---------- | ---------------- |
| **MeshStandardMaterial** | `<metalnessmap_fragment>` | 金属度调整 | 自定义金属度计算 |
| **MeshStandardMaterial** | `<roughnessmap_fragment>` | 粗糙度调整 | 自定义粗糙度计算 |
| **MeshStandardMaterial** | `<normalmap_fragment>`    | 法线贴图   | 自定义法线计算   |
| **MeshPhongMaterial**    | `<specularmap_fragment>`  | 高光贴图   | 自定义高光计算   |
| **MeshToonMaterial**     | `<toon_fragment>`         | 卡通效果   | 调整卡通着色     |

### 3.2 几何特定修改点

| 几何类型            | 推荐修改点          | 应用场景       | 示例代码               |
| ------------------- | ------------------- | -------------- | ---------------------- |
| **点精灵 (Points)** | `<begin_vertex>`    | 点大小调整     | `gl_PointSize = 10.0;` |
| **线条 (Line)**     | `<begin_vertex>`    | 线宽调整       | 自定义线宽计算         |
| **平面 (Plane)**    | `<uv_vertex>`       | 纹理平铺       | `vUv = uv * 10.0;`     |
| **球体 (Sphere)**   | `<worldpos_vertex>` | 基于位置的效果 | 球面坐标计算           |

---

## 四、实用修改示例

### 4.1 顶点动画

```javascript
// 波浪效果
shader.vertexShader = shader.vertexShader.replace(
  '#include <begin_vertex>',
  `#include <begin_vertex>
   // 波浪动画
   float wave = sin(position.x * 0.1 + uTime * 2.0) * 0.5;
   transformed.y += wave;
  `
);
```

### 4.2 纹理效果

```javascript
// 扭曲纹理
shader.vertexShader = shader.vertexShader.replace(
  '#include <uv_vertex>',
  `#include <uv_vertex>
   // 纹理扭曲
   vUv.x += sin(vUv.y * 10.0 + uTime) * 0.05;
  `
);
```

### 4.3 颜色效果

```javascript
// 彩虹效果
shader.fragmentShader = shader.fragmentShader.replace(
  '#include <color_fragment>',
  `#include <color_fragment>
   // 彩虹颜色
   float hue = fract(vUv.x + uTime * 0.1);
   diffuseColor.rgb = hsv2rgb(vec3(hue, 1.0, 1.0));
  `
);
```

### 4.4 光照效果

```javascript
// 自定义光照
shader.fragmentShader = shader.fragmentShader.replace(
  '#include <lights_fragment_begin>',
  `#include <lights_fragment_begin>
   // 额外的点光源
   vec3 lightDirection = normalize(vec3(1.0, 1.0, 1.0));
   float diff = max(dot(normal, lightDirection), 0.0);
   diffuseColor.rgb += diff * vec3(0.5, 0.5, 1.0);
  `
);
```

### 4.5 后期效果

```javascript
// 发光效果
shader.fragmentShader = shader.fragmentShader.replace(
  '#include <dithering_fragment>',
  `#include <dithering_fragment>
   // 边缘发光
   float glow = smoothstep(0.8, 1.0, length(vUv - 0.5) * 2.0);
   gl_FragColor.rgb += glow * vec3(1.0, 0.5, 0.0);
  `
);
```

---

## 五、修改点选择指南

### 5.1 按效果类型选择

| 效果类型     | 推荐修改点                               | 优先级 |
| ------------ | ---------------------------------------- | ------ |
| **位置变换** | `<begin_vertex>`, `<project_vertex>`     | 高     |
| **纹理效果** | `<uv_vertex>`, `<map_fragment>`          | 高     |
| **颜色效果** | `<color_vertex>`, `<color_fragment>`     | 中     |
| **光照效果** | `<lights_fragment_begin>`                | 中     |
| **后期效果** | `<dithering_fragment>`, `<fog_fragment>` | 低     |

### 5.2 按材质类型选择

| 材质                     | 推荐修改点                                           | 适用效果       |
| ------------------------ | ---------------------------------------------------- | -------------- |
| **MeshBasicMaterial**    | `<color_fragment>`, `<map_fragment>`                 | 基础颜色、纹理 |
| **MeshLambertMaterial**  | `<lights_fragment_begin>`                            | 漫反射光照     |
| **MeshPhongMaterial**    | `<lights_fragment_begin>`, `<specularmap_fragment>`  | 高光效果       |
| **MeshStandardMaterial** | `<lights_fragment_begin>`, `<metalnessmap_fragment>` | PBR 效果       |
| **MeshToonMaterial**     | `<toon_fragment>`                                    | 卡通效果       |

### 5.3 按性能考虑选择

| 性能优先级 | 推荐修改点         | 原因                 |
| ---------- | ------------------ | -------------------- |
| **高**     | 顶点着色器修改     | 顶点数量通常少于片元 |
| **中**     | 早期片元着色器修改 | 减少后续计算         |
| **低**     | 后期片元着色器修改 | 影响所有片元         |

---

## 六、实际应用案例

### 6.1 案例 1：水面效果

```javascript
// 水面波动效果
material.onBeforeCompile = (shader) => {
  shader.uniforms.time = { value: 0 };

  // 顶点动画
  shader.vertexShader = shader.vertexShader.replace(
    '#include <begin_vertex>',
    `#include <begin_vertex>
     // 波浪动画
     float wave1 = sin(position.x * 0.1 + uTime * 2.0) * 0.1;
     float wave2 = sin(position.y * 0.15 + uTime * 1.5) * 0.05;
     transformed.y += wave1 + wave2;
    `
  );

  // 法线修改
  shader.vertexShader = shader.vertexShader.replace(
    '#include <defaultnormal_vertex>',
    `#include <defaultnormal_vertex>
     // 动态法线
     vec3 waveNormal = vec3(
       -cos(position.x * 0.1 + uTime * 2.0) * 0.1,
       1.0,
       -cos(position.y * 0.15 + uTime * 1.5) * 0.05
     );
     objectNormal = normalize(objectNormal + waveNormal * 0.5);
    `
  );
};
```

### 6.2 案例 2：熔岩效果

```javascript
// 熔岩材质
material.onBeforeCompile = (shader) => {
  shader.uniforms.time = { value: 0 };

  // UV 动画
  shader.vertexShader = shader.vertexShader.replace(
    '#include <uv_vertex>',
    `#include <uv_vertex>
     // 流动效果
     vUv.y += uTime * 0.1;
     vUv.x += sin(vUv.y * 5.0) * 0.02;
    `
  );

  // 颜色效果
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <color_fragment>',
    `#include <color_fragment>
     // 熔岩颜色
     float noise = sin(vUv.x * 20.0 + uTime * 5.0) * 0.5 + 0.5;
     diffuseColor.rgb = mix(
       vec3(1.0, 0.2, 0.0),  // 红色
       vec3(1.0, 0.6, 0.0),  // 橙色
       noise
     );
    `
  );
};
```

### 6.3 案例 3：玻璃效果

```javascript
// 玻璃材质
material.onBeforeCompile = (shader) => {
  // 透明度处理
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <alpha_fragment>',
    `#include <alpha_fragment>
     // 边缘透明度
     float edge = 1.0 - smoothstep(0.0, 0.1, length(vUv - 0.5) * 2.0);
     diffuseColor.a = mix(0.1, 0.9, edge);
    `
  );

  // 折射效果
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <dithering_fragment>',
    `#include <dithering_fragment>
     // 简单折射
     vec3 refracted = refract(
       normalize(vViewPosition),
       normalize(vNormal),
       1.0 / 1.5  // 折射率
     );
     // 这里可以添加环境贴图采样
    `
  );
};
```

---

## 七、总结

| 修改点类型   | 数量 | 应用场景       | 推荐度     |
| ------------ | ---- | -------------- | ---------- |
| **顶点变换** | 10+  | 位置、形状动画 | ⭐⭐⭐⭐⭐ |
| **UV 处理**  | 5+   | 纹理效果       | ⭐⭐⭐⭐   |
| **颜色处理** | 8+   | 颜色效果       | ⭐⭐⭐⭐   |
| **光照计算** | 6+   | 光照效果       | ⭐⭐⭐     |
| **后期效果** | 5+   | 最终效果       | ⭐⭐⭐     |

通过掌握这些常用修改点，你可以在不通读所有源码的情况下，快速定位并修改 Three.js 材质的着色器代码，实现各种自定义效果。每个修改点都有其特定的用途和应用场景，选择合适的修改点可以让你的 shader 修改更加高效和精准。
