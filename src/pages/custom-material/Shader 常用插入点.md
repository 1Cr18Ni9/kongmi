以下是 Three.js 内置 Shader Chunk 的完整插入点速查，按执行顺序排列。

---

## Vertex Shader 插入点

顶点着色器的执行顺序如下，每个 chunk 都是一个可替换的节点：

### 第一阶段：声明与初始化

| Chunk 名称                | 插入阶段          | 说明                                                                                                                                |
| ------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `common`                  | 全局声明最顶部    | 包含数学工具函数（`PI`、`saturate` 等）。**声明自定义 uniform / varying / 函数的黄金位置**，替换时在 `#include <common>` 后追加即可 |
| `uv_pars_vertex`          | UV 参数声明       | 声明 `vUv`、`vUv2` 等 varying。需要自定义 UV 坐标时在此追加声明                                                                     |
| `color_pars_vertex`       | 顶点色声明        | 声明 `vColor` varying                                                                                                               |
| `morphtarget_pars_vertex` | Morph Target 声明 | Morph 动画相关参数，一般不动                                                                                                        |
| `skinning_pars_vertex`    | 骨骼蒙皮声明      | 骨骼动画矩阵等参数，一般不动                                                                                                        |
| `fog_pars_vertex`         | 雾效参数声明      | 声明雾效相关 varying                                                                                                                |
| `shadowmap_pars_vertex`   | 阴影贴图声明      | 声明阴影相关 varying，一般不动                                                                                                      |

---

### 第二阶段：法线处理

| Chunk 名称             | 插入阶段       | 说明                                                                                                                                       |
| ---------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `beginnormal_vertex`   | 法线初始化     | 执行 `objectNormal = vec3(normal)`。**替换此处可修改初始法线**，搭配形变使用（解析法线 / 有限差分方案）                                    |
| `morphnormal_vertex`   | Morph 法线叠加 | Morph Target 对法线的影响，一般不动                                                                                                        |
| `skinbase_vertex`      | 骨骼基础矩阵   | 骨骼动画矩阵组合，一般不动                                                                                                                 |
| `skinnormal_vertex`    | 骨骼法线变换   | 骨骼蒙皮后的法线更新，一般不动                                                                                                             |
| `defaultnormal_vertex` | 法线最终变换   | 执行 `transformedNormal = objectNormalMatrix * objectNormal`，将法线变换到视图空间。修改 `objectNormal` 后此处自动生效，**通常不需要替换** |

---

### 第三阶段：位置处理

| Chunk 名称               | 插入阶段       | 说明                                                                                                                                                                         |
| ------------------------ | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `begin_vertex`           | 局部坐标初始化 | 执行 `transformed = vec3(position)`。**顶点形变的核心位置**，所有位移、波浪、噪声形变都在此修改 `transformed`                                                                |
| `morphtarget_vertex`     | Morph 位置叠加 | Morph Target 的位置偏移叠加，在此之后修改 `transformed` 可叠加在 Morph 结果之上                                                                                              |
| `skinning_vertex`        | 骨骼蒙皮变换   | 骨骼蒙皮后的位置，在此之后修改 `transformed` 可叠加在骨骼结果之上                                                                                                            |
| `displacementmap_vertex` | 位移贴图       | 内置 `displacementMap` 的位移应用，自定义形变时可替换此处避免与内置位移冲突                                                                                                  |
| `project_vertex`         | 投影变换       | 执行 `gl_Position = projectionMatrix * mvPosition`。**需要传递形变后世界坐标给 fragment 时，在此之后追加** `vDisplacedWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz` |

---

### 第四阶段：后处理传值

| Chunk 名称               | 插入阶段     | 说明                                                                                       |
| ------------------------ | ------------ | ------------------------------------------------------------------------------------------ |
| `logdepthbuf_vertex`     | 对数深度缓冲 | 对数深度相关，一般不动                                                                     |
| `clipping_planes_vertex` | 裁剪平面     | 裁剪平面 varying 赋值，一般不动                                                            |
| `worldpos_vertex`        | 世界坐标传递 | 传递世界坐标给 fragment，部分材质（如 MeshStandardMaterial）会用到                         |
| `shadowmap_vertex`       | 阴影贴图坐标 | 阴影 UV 坐标计算与传递，一般不动                                                           |
| `fog_vertex`             | 雾效深度     | 雾效深度值计算。**所有 varying 赋值的最后机会**，在此之后追加自定义 varying 传值是安全位置 |

---

## Fragment Shader 插入点

### 第一阶段：参数声明

| Chunk 名称                | 插入阶段         | 说明                                                                         |
| ------------------------- | ---------------- | ---------------------------------------------------------------------------- |
| `common`                  | 全局声明最顶部   | 同 Vertex，**声明自定义 varying / uniform 的位置**，两侧的 common 都需要替换 |
| `packing`                 | 深度打包工具函数 | 深度编解码工具，一般不动                                                     |
| `uv_pars_fragment`        | UV 参数声明      | 接收 `vUv` 等                                                                |
| `map_pars_fragment`       | 贴图参数声明     | 贴图 sampler 声明                                                            |
| `normalmap_pars_fragment` | 法线贴图声明     | 法线贴图相关函数声明                                                         |
| `fog_pars_fragment`       | 雾效参数声明     | 雾效相关 uniform 声明                                                        |
| `lights_pars_begin`       | 光照参数声明     | 灯光 uniform 声明，一般不动                                                  |
| `shadowmap_pars_fragment` | 阴影贴图声明     | 阴影相关函数声明，一般不动                                                   |

---

### 第二阶段：颜色组装（diffuseColor 的形成过程）

```
diffuseColor = vec4(1.0)  ← 初始值白色
    → map_fragment        ← 贴图颜色写入
    → color_fragment      ← 顶点色叠加
    → alphamap_fragment   ← Alpha 贴图修改透明度
    → alphatest_fragment  ← Alpha 测试裁剪
```

| Chunk 名称           | 插入阶段     | 说明                                                                                  |
| -------------------- | ------------ | ------------------------------------------------------------------------------------- |
| `color_fragment`     | 顶点色叠加   | `diffuseColor.rgb *= vColor`。**在贴图颜色基础上叠加自定义颜色的位置**                |
| `map_fragment`       | 贴图颜色采样 | 将 `map`（漫反射贴图）颜色写入 `diffuseColor`。**替换贴图采样逻辑，或叠加程序化纹理** |
| `alphamap_fragment`  | Alpha 贴图   | 修改 `diffuseColor.a`，控制透明度                                                     |
| `alphatest_fragment` | Alpha 测试   | `discard` 透明像素，自定义裁剪形状时替换此处                                          |

---

### 第三阶段：法线处理

| Chunk 名称              | 插入阶段     | 说明                                                                                                                                                               |
| ----------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `normal_fragment_begin` | 法线初始化   | **最关键的法线节点**。普通模式下 `normal = normalize(vNormal)`，`FLAT_SHADED` 下用 `dFdx/dFdy` 重算。**自定义 dFdx/dFdy 法线替换此处**，后续所有光照自动使用新法线 |
| `normal_fragment_maps`  | 法线贴图修正 | 将 `normalMap` / `bumpMap` 的结果叠加到 `normal` 上。如果你有自定义法线贴图逻辑，替换此处                                                                          |

---

### 第四阶段：光照计算

不同材质的光照 chunk 名称不同：

| Chunk 名称                 | 适用材质                                    | 说明                                                                            |
| -------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------- |
| `lights_lambert_vertex`    | MeshLambertMaterial                         | Lambert 光照，**实际上在 vertex shader 里计算**，结果通过 varying 传入 fragment |
| `lights_fragment_begin`    | Phong / Standard / Physical                 | 光照计算入口，初始化 `GeometricContext`，一般不动                               |
| `lights_phong_fragment`    | MeshPhongMaterial                           | Phong 光照模型计算                                                              |
| `lights_physical_fragment` | MeshStandardMaterial / MeshPhysicalMaterial | PBR 光照模型计算                                                                |
| `lights_fragment_maps`     | Standard / Physical                         | 环境贴图（IBL）光照，一般不动                                                   |
| `lights_fragment_end`      | Standard / Physical                         | 光照结果汇总到 `outgoingLight`，一般不动                                        |

> ⚠️ **Lambert 的特殊性**：Lambert 光照在 **vertex shader** 里完成（`lights_lambert_vertex`），结果存入 `vLightFront` varying 传给 fragment，所以 MeshLambertMaterial 的 fragment shader 里**没有** `lights_phong_fragment` 这样的光照 chunk，而是直接用 `vLightFront`。

---

### 第五阶段：最终输出

```
outgoingLight = vec3(0.0)  ← 光照计算结果汇总
    → emissivemap_fragment ← 自发光叠加
    → output_fragment      ← 写入 gl_FragColor
    → tonemapping_fragment ← 色调映射
    → colorspace_fragment  ← 色彩空间转换（sRGB）
    → fog_fragment         ← 雾效混合
    → premultiplied_alpha  ← 预乘 Alpha（可选）
```

| Chunk 名称             | 插入阶段     | 说明                                                                                                                 |
| ---------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------- |
| `emissivemap_fragment` | 自发光叠加   | `totalEmissiveRadiance` 叠加自发光颜色，**自定义自发光 / 辉光效果**                                                  |
| `output_fragment`      | 最终颜色写入 | 执行 `gl_FragColor = vec4(outgoingLight, diffuseColor.a)`。**修改含光照的最终像素颜色、rim light、描边等效果的位置** |
| `tonemapping_fragment` | 色调映射     | Three.js 的 ToneMapping 处理（Reinhard / ACES 等）                                                                   |
| `colorspace_fragment`  | 色彩空间转换 | Linear → sRGB 转换，**后处理叠加颜色时注意在此之前还是之后操作**                                                     |
| `fog_fragment`         | 雾效混合     | 雾效颜色与场景颜色混合，**最后的颜色修改机会**                                                                       |

---

## 汇总：按需求找插入点

```
需求                          →  替换 Chunk
─────────────────────────────────────────────────────
声明 uniform / varying        →  common（vertex + fragment 都要）
顶点位移 / 形变               →  begin_vertex（改 transformed）
更新形变后法线（解析/差分）   →  beginnormal_vertex（改 objectNormal）
更新形变后法线（dFdx/dFdy）   →  normal_fragment_begin（改 normal）
修改基础颜色 / 程序化纹理     →  map_fragment 或 color_fragment
修改透明度 / 自定义裁剪       →  alphamap_fragment / alphatest_fragment
添加 rim light / 描边         →  output_fragment（改 outgoingLight）
后处理 / 最终像素控制         →  output_fragment 或 fog_fragment
传递形变后世界坐标            →  project_vertex 之后追加
```
