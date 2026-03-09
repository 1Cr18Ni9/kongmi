[Create Custom Materials by Extending Three.js Default Materials](https://waelyasmina.net/articles/create-custom-materials-by-extending-threejs-default-materials/)

[three-custom-shader-material
](https://www.npmjs.com/package/three-custom-shader-material)

# three-custom-shader-material 工作原理解析

## 基本概念

**three-custom-shader-material** 是一个 Three.js 库，它允许开发者扩展 Three.js 的内置材质，通过自定义着色器来实现更复杂的视觉效果，同时保留基础材质的特性。

## 工作原理

### 1. 核心机制

从提供的代码示例中，我们可以看到 three-custom-shader-material 的工作原理：

| 组件         | 作用                       | 实现方式                                                                |
| ------------ | -------------------------- | ----------------------------------------------------------------------- |
| 基础材质     | 提供基础渲染功能           | 通过 `baseMaterial` 参数指定（如示例中的 `THREE.MeshPhysicalMaterial`） |
| 自定义着色器 | 实现特定视觉效果           | 通过 `vertexShader` 和 `fragmentShader` 参数提供                        |
| 特殊变量     | 连接自定义着色器和基础材质 | 使用 `csm_` 前缀的变量（如 `csm_Position`、`csm_DiffuseColor`）         |
| uniforms     | 传递数据到着色器           | 通过 `uniforms` 参数提供                                                |

### 2. 关键代码分析

#### 材质创建

```javascript
const material3 = new CustomShaderMaterial({
  baseMaterial: THREE.MeshPhysicalMaterial,
  color: 0xffea00,
  metalness: 0.6,
  roughness: 0.4,
  fragmentShader,
  vertexShader,
  uniforms
});
```

- **baseMaterial**：指定基础材质类型，这里使用了 `THREE.MeshPhysicalMaterial`，它提供了 PBR（基于物理的渲染）功能
- **常规材质参数**：如 `color`、`metalness`、`roughness` 等，这些参数会传递给基础材质
- **自定义着色器**：提供 `vertexShader` 和 `fragmentShader`
- **uniforms**：传递给着色器的 uniform 变量

#### 顶点着色器

```glsl
uniform float u_time;

void main() {
  vec3 newPosition = position * sin(u_time);
  csm_Position = newPosition;
  //gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
```

- **csm_Position**：这是 three-custom-shader-material 提供的特殊变量，用于设置顶点位置
- 注释掉的 `gl_Position` 是标准 Three.js 顶点着色器中的写法，在这里被 `csm_Position` 替代

#### 片段着色器

```glsl
uniform vec2 u_resolution;

void main()
{
  vec2 st = gl_FragCoord.xy / u_resolution.xy;
  //gl_FragColor = vec4( st.x / 0.6, st.y / 1.8, (st.x, + st.y) / 1.2, 1.0 );
  csm_DiffuseColor = vec4(vec3(st.x / 0.6, st.y / 1.8, (st.x + st.y) / 1.2), 1.0);
}
```

- **csm_DiffuseColor**：这是 three-custom-shader-material 提供的特殊变量，用于设置漫反射颜色
- 注释掉的 `gl_FragColor` 是标准 Three.js 片段着色器中的写法，在这里被 `csm_DiffuseColor` 替代

### 3. 工作流程

1. **初始化**：创建 `CustomShaderMaterial` 实例，指定基础材质和自定义着色器
2. **着色器处理**：
   - 库会获取基础材质的默认着色器代码
   - 将自定义着色器代码与基础材质的着色器代码合并
   - 处理 `csm_` 前缀的特殊变量，将它们连接到基础材质的相应部分
3. **材质创建**：生成一个新的材质，该材质继承了基础材质的所有特性，同时应用了自定义着色器的效果
4. **渲染**：在渲染过程中，自定义着色器和基础材质的着色器共同工作，产生最终的视觉效果

### 4. 优势

| 优势             | 说明                                                               |
| ---------------- | ------------------------------------------------------------------ |
| 保留基础材质特性 | 可以利用内置材质（如 MeshPhysicalMaterial）的所有功能，如 PBR 渲染 |
| 灵活性           | 通过自定义着色器实现复杂的视觉效果                                 |
| 简化代码         | 不需要重写整个着色器，只需要关注你想要修改的部分                   |
| 性能优化         | 可以在保留基础材质优化的同时，添加自定义效果                       |

## 总结

**three-custom-shader-material** 是一个强大的工具，它通过以下方式工作：

1. **扩展而非替换**：它扩展了 Three.js 的内置材质，而不是完全替换它们
2. **特殊变量桥接**：使用 `csm_` 前缀的变量作为自定义着色器和基础材质着色器之间的桥梁
3. **保留基础功能**：保留了基础材质的所有功能，如光照、阴影、PBR 等
4. **灵活定制**：允许开发者通过自定义着色器实现各种复杂的视觉效果

这种方法使得开发者可以在不牺牲内置材质功能的情况下，轻松实现高度定制的视觉效果，是 Three.js 项目中实现高级材质效果的有力工具。
