现在我来逐行解释这段涟漪效果代码的工作原理：

## 逐行代码解释

### 1. 基本变量定义

```glsl
varying vec2 vUv;           // 顶点着色器传递过来的纹理坐标
uniform sampler2D uTexture; // 输入纹理
uniform float uTime;       // 时间变量，用于动画
uniform vec2 uMouse;       // 鼠标位置
```

这些是片段着色器的输入变量，其中 `vUv` 来自顶点着色器的插值，其他是通过 Three.js 传递的 uniform 变量。

### 2. 计算鼠标偏移向量和距离

```glsl
vec2 surface = uv - uMouse; // 计算当前像素到鼠标的向量
float dist = length(surface); // 计算当前像素到鼠标的距离
```

这两行计算了当前纹理坐标相对于鼠标位置的偏移向量和距离，为后续的涟漪效果做准备。

### 3. 涟漪参数设置

```glsl
float strength = 0.15; // 涟漪强度
```

这是控制涟漪效果强度的参数，值越大，涟漪越明显。

### 4. 计算涟漪波动

```glsl
float ripple = sin(dist * 20.0 - uTime * 2.0) * 0.02;
```

这是涟漪效果的核心计算：

- `dist * 20.0`：将距离缩放，产生高频波纹（波纹更密集）
- `uTime * 2.0`：随时间移动的波纹，形成动画效果
- `sin()`：产生周期性的波纹
- `* 0.02`：缩放波纹幅度，避免过度扭曲

### 5. 最终纹理坐标扭曲

```glsl
vec2 distortedUv = uv + surface * exp(-dist * 5.0) * strength + ripple;
```

这是整个算法的关键，它将原始纹理坐标扭曲成涟漪效果：

- `uv`：原始纹理坐标（基础）
- `surface * exp(-dist * 5.0) * strength`：中心向外衰减的径向扭曲
  - `surface` 提供方向，`exp(-dist * 5.0)` 确保距离越远扭曲越小
  - `strength` 控制整体扭曲强度
- `ripple`：叠加的波动扭曲，形成涟漪效果

### 6. RGB 通道分离采样

```glsl
float r = texture2D(uTexture, distortedUv + 0.003).r;
float g = texture2D(uTexture, distortedUv).g;
float b = texture2D(uTexture, distortedUv - 0.003).b;
```

对红、绿、蓝三个通道使用稍微不同的纹理坐标采样，产生颜色分离效果，增强视觉冲击力。

### 7. 输出最终颜色

```glsl
gl_FragColor = vec4(r, g, b, 1.0);
```

将采样得到的 RGB 颜色和不透明度（1.0）输出为最终的片段颜色。

## 涟漪效果原理分析

### 数学原理

- **径向衰减函数**：`exp(-dist * 5.0)` 是指数衰减函数，确保扭曲在鼠标周围最强，随距离迅速衰减
- **正弦波扰动**：`sin(dist * 20.0 - uTime * 2.0)` 产生周期性波动
- **纹理坐标扭曲**：通过修改纹理采样坐标实现视觉扭曲效果

### 视觉效果

这种方法模拟了水面涟漪的物理现象：

1. 鼠标位置产生一个中心扰动
2. 波纹以一定的频率和振幅向外扩散
3. 波纹强度随距离指数衰减
4. RGB 通道分离增强了视觉效果

## 开发时需要注意的优化点

### 1. 纹理坐标边界处理

- 当 `distortedUv` 超出 [0, 1] 范围时，纹理采样可能会出现边缘问题
- 可以使用 `clamp()` 或 `fract()` 函数处理边界情况

### 2. 性能优化

- 在 Three.js 中，尽量减少片段着色器中的复杂计算
- 对于实时应用，可以考虑使用 `texture2D()` 的替代方法或降低采样频率

### 3. 效果参数调节

- `strength`、`dist * 20.0` 和 `* 0.02` 等参数可以暴露为 Three.js 的 uniform 变量
- 提供 UI 控件让用户可以实时调整效果参数

这段代码展示了如何在 WebGL/GLSL 中实现高质量的实时视觉效果，虽然代码简洁，但包含了丰富的数学和计算机图形学原理。
