# 请结合我当前的threejs技术基础，制定一份系统、可执行的VTK.js学习计划。该计划应满足以下要求：

1. **可执行性与时间节点**：将学习内容分解为每日/每周可完成的具体任务，明确每个阶段的开始与完成时间节点，确保学习进度可追踪。

2. **循序渐进的学习路径**：从VTK.js基础概念入手，逐步过渡到核心功能、高级应用及项目实践，难度梯度合理，符合认知规律。

3. **API学习策略**：针对VTK.js API的学术性和冗长特性，设计专门的学习方法，包括重点API梳理、核心概念图解、代码示例分析等，帮助理解复杂接口设计。

4. **练习题配置**：每个学习节点需配套1-3个实践练习题，练习题应参考VTK.js官方Examples库，并提供对应示例链接，确保实践与理论结合。

5. **《VTK User's Guide》整合**：明确指出学习过程中需要重点阅读的《VTK User's Guide》章节，将理论知识与实践操作相结合，加深对VTK.js核心原理的理解。

6. **知识衔接**：充分利用您已有的Three.js经验，在学习过程中建立两者在3D渲染、场景管理、交互控制等方面的对比与联系，加速知识迁移。

7. **阶段性评估**：设置阶段性学习成果检验机制，通过小型项目或综合练习评估学习效果，及时调整学习计划。




# VTK.js 系统学习计划
> 基于已有 Three.js 基础（含 Shader 扩展、onBeforeCompile、材质 Pipeline）制定
> 总周期：**10 周**，每周 5 天，每天 1.5 ~ 2 小时

---

## 学习路线总览

```
Week 1-2   基础建立期   Pipeline 思维建立 + 环境搭建 + 基础渲染
Week 3-4   核心功能期   数据模型 + Filter + 交互控制
Week 5-6   高级渲染期   Volume Rendering + 等值面 + 自定义 Shader
Week 7-8   数据处理期   Reader/Writer + 点云 + 网格处理
Week 9-10  项目实战期   综合项目 + 性能优化 + 与 Three.js 整合
```

---

## Phase 1：基础建立期（Week 1–2）

### 核心目标
建立 **Pipeline 世界观**，能独立渲染基础几何体和外部数据，理解与 Three.js 的本质差异。

---

### Week 1：Pipeline 思维 + 环境搭建

#### Day 1（周一）：概念建立

**必读：《VTK User's Guide》Chapter 1 & 2**
- Chapter 1：Introduction — VTK 是什么、为什么用 Pipeline
- Chapter 2：System Overview — Source / Filter / Mapper / Actor / Renderer 各自职责

**Three.js 对比理解：**

| Three.js 概念 | VTK.js 对应 | 差异 |
|---|---|---|
| `BufferGeometry` | `vtkPolyData` / `vtkImageData` | VTK 数据类型更丰富（结构化/非结构化） |
| `Material` | `vtkMapper` + `vtkProperty` | VTK 将映射逻辑和外观分离 |
| `Mesh` | `vtkActor` | 含义相近 |
| `Scene` | `vtkRenderer` | 含义相近 |
| `WebGLRenderer` | `vtkRenderWindow` + `vtkOpenGLRenderWindow` | VTK 有独立窗口管理 |
| 无对应 | `vtkSource` | 数据源，Three.js 里你直接 new Geometry |
| 无对应 | `vtkFilter` | 数据变换器，Three.js 里你用 JS 手算 |

**Pipeline 数据流图：**
```
[Source/Reader]
      ↓ getOutputPort()
[Filter 1] → [Filter 2] → ...
      ↓ getOutputPort()
[Mapper]
      ↓ setMapper()
[Actor]
      ↓ addActor()
[Renderer]
      ↓
[RenderWindow]
```

> ⚡ 关键认知：Pipeline 是**惰性求值**的，只有调用 `renderWindow.render()` 时数据才真正流动。

---

#### Day 2（周二）：环境搭建

**安装配置：**
```bash
npm create vite@latest vtk-learning -- --template vanilla
cd vtk-learning
npm install @kitware/vtk.js
```

**Vite 配置（处理 VTK.js 的 worker）：**
```javascript
// vite.config.js
import { defineConfig } from 'vite'
export default defineConfig({
  optimizeDeps: {
    exclude: ['@kitware/vtk.js']
  }
})
```

**验证 Hello World：**
```javascript
import '@kitware/vtk.js/Rendering/Profiles/Geometry';
import vtkFullScreenRenderWindow from '@kitware/vtk.js/Rendering/Misc/FullScreenRenderWindow';
import vtkActor from '@kitware/vtk.js/Rendering/Core/Actor';
import vtkMapper from '@kitware/vtk.js/Rendering/Core/Mapper';
import vtkSphereSource from '@kitware/vtk.js/Filters/Sources/SphereSource';

// Pipeline：Source → Mapper → Actor → Renderer
const fullScreenRenderer = vtkFullScreenRenderWindow.newInstance();
const renderer = fullScreenRenderer.getRenderer();
const renderWindow = fullScreenRenderer.getRenderWindow();

const sphereSource = vtkSphereSource.newInstance({ radius: 1.0, thetaResolution: 32 });
const mapper = vtkMapper.newInstance();
mapper.setInputConnection(sphereSource.getOutputPort());  // ← 连接 Pipeline

const actor = vtkActor.newInstance();
actor.setMapper(mapper);
renderer.addActor(actor);
renderer.resetCamera();
renderWindow.render();
```

**练习题 1.1：** 修改上面代码，将球体改为圆柱体（`vtkCylinderSource`），修改颜色和透明度
- 参考示例：https://kitware.github.io/vtk-js/examples/CylinderSource.html

---

#### Day 3（周三）：基础几何 Source

**重点 API：**

```javascript
// 常用 Source（等同于 Three.js 的内置几何体）
import vtkSphereSource from '@kitware/vtk.js/Filters/Sources/SphereSource';
import vtkCylinderSource from '@kitware/vtk.js/Filters/Sources/CylinderSource';
import vtkConeSource from '@kitware/vtk.js/Filters/Sources/ConeSource';
import vtkCubeSource from '@kitware/vtk.js/Filters/Sources/CubeSource';
import vtkPlaneSource from '@kitware/vtk.js/Filters/Sources/PlaneSource';
import vtkLineSource from '@kitware/vtk.js/Filters/Sources/LineSource';

// Source 的通用 API 模式（VTK 命名非常规律）
source.setRadius(1.0);          // set + 属性名
source.getRadius();             // get + 属性名
source.setResolution(32);
source.getOutputPort();         // 获取输出端口，传给下游
source.update();                // 手动触发计算（一般不需要，render 时自动触发）
```

**Actor 外观控制：**
```javascript
const actor = vtkActor.newInstance();
const property = actor.getProperty();  // vtkProperty

property.setColor(1.0, 0.5, 0.0);     // RGB 0-1
property.setOpacity(0.8);
property.setRepresentation(2);         // 0=点 1=线框 2=实体
property.setLighting(true);
property.setAmbient(0.1);
property.setDiffuse(0.7);
property.setSpecular(0.3);
property.setSpecularPower(20);
```

**练习题 1.2：** 创建一个包含球、柱、锥的场景，分别设置不同颜色和渲染模式（点/线框/实体）
- 参考示例：https://kitware.github.io/vtk-js/examples/GeometryViewer.html

---

#### Day 4（周四）：Camera 与交互控制

**Three.js 对比：**

| Three.js | VTK.js | 说明 |
|---|---|---|
| `PerspectiveCamera` | `vtkCamera`（透视/正交可切换） | API 差异较大 |
| `OrbitControls` | `vtkInteractorStyleTrackballCamera` | 用法完全不同 |
| `renderer.domElement` | `renderWindow.getInteractor()` | VTK 统一管理交互 |

```javascript
// Camera 控制
const camera = renderer.getActiveCamera();
camera.setPosition(0, 0, 5);
camera.setFocalPoint(0, 0, 0);
camera.setViewUp(0, 1, 0);
camera.setParallelProjection(false);  // false=透视，true=正交

// 交互器（等同于 OrbitControls）
import vtkRenderWindowInteractor from '@kitware/vtk.js/Rendering/Core/RenderWindowInteractor';
import vtkInteractorStyleTrackballCamera from '@kitware/vtk.js/Interaction/Style/InteractorStyleTrackballCamera';

const interactor = vtkRenderWindowInteractor.newInstance();
interactor.setRenderWindow(renderWindow);
interactor.setInteractorStyle(
  vtkInteractorStyleTrackballCamera.newInstance()
);
interactor.initialize();
interactor.bindEvents(container);  // 绑定到 DOM 容器
```

**练习题 1.3：** 实现相机动画：让相机围绕场景中心旋转（类似 Three.js 的 auto-rotate）
- 参考示例：https://kitware.github.io/vtk-js/examples/CameraAndLight.html

---

#### Day 5（周五）：Week 1 复盘

- 绘制你自己的 Pipeline 流程图（手画或用工具）
- 总结 VTK.js API 命名规律：`newInstance()` / `setXxx()` / `getXxx()` / `getOutputPort()` / `setInputConnection()`
- 思考题：VTK.js 的 Pipeline 惰性求值和 Three.js 的即时模式有什么优劣？

---

### Week 2：数据模型 + 外部文件读取

#### Day 1-2：VTK 数据类型

**必读：《VTK User's Guide》Chapter 5** — Data Representation

**核心数据类型：**

```
vtkPolyData      → 多边形数据（点、线、面）← 最常用，等同于 Three.js BufferGeometry
vtkImageData     → 规则网格（CT/MRI 体数据）← 3D 像素格
vtkUnstructuredGrid → 非结构化网格（FEM 仿真数据）
vtkStructuredGrid   → 结构化曲线网格
vtkRectilinearGrid  → 直角坐标非均匀网格
```

**手动创建 vtkPolyData（对标 Three.js 手动创建 BufferGeometry）：**
```javascript
import vtkPolyData from '@kitware/vtk.js/Common/DataModel/PolyData';
import vtkPoints from '@kitware/vtk.js/Common/Core/Points';
import vtkCellArray from '@kitware/vtk.js/Common/Core/CellArray';

const polyData = vtkPolyData.newInstance();

// 顶点
const points = vtkPoints.newInstance();
points.setData(Float32Array.from([
  0, 0, 0,  // point 0
  1, 0, 0,  // point 1
  0.5, 1, 0 // point 2
]));
polyData.setPoints(points);

// 面（CellArray 格式：[顶点数, p0, p1, p2, ...]）
const triangles = vtkCellArray.newInstance();
triangles.setData(Uint16Array.from([3, 0, 1, 2]));
polyData.setPolys(triangles);
```

**练习题 2.1：** 手动创建一个四面体的 vtkPolyData 并渲染
- 参考示例：https://kitware.github.io/vtk-js/examples/PolyDataSerialization.html

#### Day 3-4：Reader 读取外部文件

```javascript
// 读取 VTP（VTK PolyData XML 格式）
import vtkXMLPolyDataReader from '@kitware/vtk.js/IO/XML/XMLPolyDataReader';

const reader = vtkXMLPolyDataReader.newInstance();
reader.setUrl('model.vtp').then(() => {
  mapper.setInputConnection(reader.getOutputPort());
  renderer.resetCamera();
  renderWindow.render();
});

// 读取 STL
import vtkSTLReader from '@kitware/vtk.js/IO/Geometry/STLReader';

// 读取 OBJ
import vtkOBJReader from '@kitware/vtk.js/IO/Misc/OBJReader';

// 读取 DICOM（医学影像）
import vtkITKImageReader from '@kitware/vtk.js/IO/Misc/ITKImageReader';
```

**练习题 2.2：** 加载一个 STL 文件（可用任意 CAD 模型），实现鼠标交互旋转查看
- 参考示例：https://kitware.github.io/vtk-js/examples/STLReader.html

#### Day 5：Week 2 阶段评估 ✅

**小项目：模型查看器 v1**
- 支持拖拽上传 STL / OBJ 文件
- 渲染模式切换（点云 / 线框 / 实体）
- 颜色调节
- 相机重置按钮

---

## Phase 2：核心功能期（Week 3–4）

### Week 3：Filter — VTK.js 的核心价值

**必读：《VTK User's Guide》Chapter 6** — Pipeline Execution

Filter 是 VTK.js 最强大、Three.js 完全没有对应物的部分。

#### Day 1-2：几何 Filter

```javascript
// ── 等值面提取（Marching Cubes）──────────────────────────
import vtkImageMarchingCubes from '@kitware/vtk.js/Filters/General/ImageMarchingCubes';

const marchingCubes = vtkImageMarchingCubes.newInstance({ contourValue: 0.0 });
marchingCubes.setInputConnection(reader.getOutputPort());
mapper.setInputConnection(marchingCubes.getOutputPort());

// 动态调整等值面（无需重建 Pipeline）
marchingCubes.setContourValue(newValue);
renderWindow.render();  // 自动重新计算

// ── 表面法线计算 ──────────────────────────────────────────
import vtkPolyDataNormals from '@kitware/vtk.js/Filters/Core/PolyDataNormals';

const normals = vtkPolyDataNormals.newInstance();
normals.setInputConnection(reader.getOutputPort());
normals.setComputePointNormals(true);
normals.setComputeCellNormals(false);
mapper.setInputConnection(normals.getOutputPort());

// ── 网格抽稀（减少面片数）────────────────────────────────
import vtkDecimatePro from '@kitware/vtk.js/Filters/Core/DecimatePro';

const decimator = vtkDecimatePro.newInstance();
decimator.setTargetReduction(0.5);  // 减少 50% 面片
decimator.setInputConnection(reader.getOutputPort());

// ── 裁剪平面 ──────────────────────────────────────────────
import vtkClipClosedSurface from '@kitware/vtk.js/Filters/General/ClipClosedSurface';
import vtkPlane from '@kitware/vtk.js/Common/DataModel/Plane';

const plane = vtkPlane.newInstance();
plane.setOrigin(0, 0, 0);
plane.setNormal(0, 0, 1);  // Z 轴方向裁剪

const clipper = vtkClipClosedSurface.newInstance();
clipper.setClippingPlanes([plane]);
clipper.setInputConnection(reader.getOutputPort());
```

**练习题 3.1：** 加载一个 3D 模型，用滑块控制裁剪平面的位置，实时更新渲染
- 参考示例：https://kitware.github.io/vtk-js/examples/ClipClosedSurface.html

#### Day 3-4：标量数据可视化（Colormap）

```javascript
// 给网格赋予标量值并用颜色映射显示（类似热力图）
import vtkColorTransferFunction from '@kitware/vtk.js/Rendering/Core/ColorTransferFunction';
import vtkScalarBarActor from '@kitware/vtk.js/Rendering/Core/ScalarBarActor';

// 创建颜色映射函数
const ctf = vtkColorTransferFunction.newInstance();
ctf.addRGBPoint(0.0, 0.0, 0.0, 1.0);   // 0 → 蓝
ctf.addRGBPoint(0.5, 0.0, 1.0, 0.0);   // 0.5 → 绿
ctf.addRGBPoint(1.0, 1.0, 0.0, 0.0);   // 1 → 红

mapper.setLookupTable(ctf);
mapper.setScalarRange(0.0, 1.0);
mapper.setColorByArrayName('temperature');  // 使用数据里的 temperature 字段着色
mapper.setScalarModeToUsePointFieldData();

// 添加颜色图例
const scalarBar = vtkScalarBarActor.newInstance();
renderer.addActor(scalarBar);
```

**Three.js 对比：** 这相当于 Three.js 里手动给顶点赋 `color` attribute，但 VTK.js 的 Colormap 系统更完整，支持多种映射模式和图例。

**练习题 3.2：** 创建一个球体，按顶点到中心的距离赋予标量值，用蓝→红渐变色显示，并加图例
- 参考示例：https://kitware.github.io/vtk-js/examples/ColorBy.html

#### Day 5：Filter Chain（多级 Pipeline）

```javascript
// 多级 Filter 链：读取 → 法线 → 抽稀 → 裁剪 → 渲染
reader
  → normals       (normals.setInputConnection(reader.getOutputPort()))
  → decimator     (decimator.setInputConnection(normals.getOutputPort()))
  → clipper       (clipper.setInputConnection(decimator.getOutputPort()))
  → mapper        (mapper.setInputConnection(clipper.getOutputPort()))
  → actor → renderer
```

**练习题 3.3：** 实现一个 Pipeline：STL → 法线计算 → 抽稀 50% → 显示，对比抽稀前后的效果
- 参考示例：https://kitware.github.io/vtk-js/examples/MarchingCubes.html

---

### Week 4：拾取交互 + 事件系统

#### Day 1-2：鼠标拾取（Picking）

```javascript
// Cell Picker（拾取面片）
import vtkCellPicker from '@kitware/vtk.js/Rendering/Core/CellPicker';

const picker = vtkCellPicker.newInstance();
picker.setTolerance(0.0001);

renderWindow.getInteractor().onLeftButtonPress((callData) => {
  const pos = callData.position;
  picker.pick([pos.x, pos.y, 0], renderer);

  if (picker.getActors().length > 0) {
    const pickedPosition = picker.getPickPosition();
    const cellId = picker.getCellId();
    console.log('拾取到面片 ID:', cellId, '位置:', pickedPosition);
  }
});

// Point Picker（拾取顶点）
import vtkPointPicker from '@kitware/vtk.js/Rendering/Core/PointPicker';
```

**Three.js 对比：** Three.js 用 `Raycaster`，VTK.js 用 `Picker`，原理相同，API 完全不同。

**练习题 4.1：** 点击模型高亮被点击的面片（改变颜色）
- 参考示例：https://kitware.github.io/vtk-js/examples/Picking.html

#### Day 3-4：Widgets（3D 交互控件）

VTK.js 的 Widget 系统是 Three.js 完全没有的高级功能：

```javascript
import vtkWidgetManager from '@kitware/vtk.js/Widgets/Core/WidgetManager';
import vtkLineWidget from '@kitware/vtk.js/Widgets/Widgets3D/LineWidget';
import vtkResliceCursorWidget from '@kitware/vtk.js/Widgets/Widgets3D/ResliceCursorWidget';

const widgetManager = vtkWidgetManager.newInstance();
widgetManager.setRenderer(renderer);

// 测量工具：在 3D 场景中画线并显示距离
const lineWidget = vtkLineWidget.newInstance();
widgetManager.addWidget(lineWidget);
```

**练习题 4.2：** 在场景中实现一个测量工具，用户拖动两个端点，实时显示两点距离
- 参考示例：https://kitware.github.io/vtk-js/examples/LineWidget.html

#### Day 5：Week 4 阶段评估 ✅

**小项目：交互式网格分析工具**
- 加载 STL 文件
- 裁剪平面（滑块控制）
- 点击拾取并高亮面片，显示面片法线
- Colormap 按高度（Y 坐标）着色

---

## Phase 3：高级渲染期（Week 5–6）

### Week 5：Volume Rendering（体绘制）

这是 VTK.js 最核心的差异化能力，Three.js 无法实现。

**必读：《VTK User's Guide》Chapter 7** — Visualization Techniques

#### Day 1-2：体绘制基础

```javascript
import '@kitware/vtk.js/Rendering/Profiles/Volume';  // ⚠️ 必须导入 Volume Profile
import vtkVolume from '@kitware/vtk.js/Rendering/Core/Volume';
import vtkVolumeMapper from '@kitware/vtk.js/Rendering/Core/VolumeMapper';
import vtkColorTransferFunction from '@kitware/vtk.js/Rendering/Core/ColorTransferFunction';
import vtkPiecewiseFunction from '@kitware/vtk.js/Common/DataModel/PiecewiseFunction';

// Volume Pipeline：Reader → VolumeMapper → Volume → Renderer
const volumeMapper = vtkVolumeMapper.newInstance();
volumeMapper.setInputConnection(reader.getOutputPort());
volumeMapper.setSampleDistance(0.5);

// 颜色传递函数（标量值 → 颜色）
const ctf = vtkColorTransferFunction.newInstance();
ctf.addRGBPoint(0,   0.0, 0.0, 0.0);
ctf.addRGBPoint(500, 1.0, 0.5, 0.3);  // 软组织：橙色
ctf.addRGBPoint(1000, 1.0, 1.0, 0.9); // 骨骼：白色

// 不透明度传递函数（标量值 → 透明度）← 控制哪些值可见
const ofun = vtkPiecewiseFunction.newInstance();
ofun.addPoint(0,   0.0);   // 空气：完全透明
ofun.addPoint(200, 0.0);
ofun.addPoint(500, 0.3);   // 软组织：半透明
ofun.addPoint(1000, 0.9);  // 骨骼：几乎不透明

const volume = vtkVolume.newInstance();
volume.setMapper(volumeMapper);
volume.getProperty().setRGBTransferFunction(0, ctf);
volume.getProperty().setScalarOpacity(0, ofun);
volume.getProperty().setInterpolationTypeToLinear();

renderer.addVolume(volume);
renderer.resetCamera();
renderWindow.render();
```

**练习题 5.1：** 加载一个 VTI 格式的体数据，调整不透明度函数，分别显示"只看表面"和"透视内部"两种效果
- 参考示例：https://kitware.github.io/vtk-js/examples/VolumeRendering.html
- 测试数据：https://data.kitware.com/#collection/586fef9f8d777f05f44a5c86

#### Day 3-4：等值面 + 多模态渲染

```javascript
// 同时渲染体绘制 + 等值面（常见于 CT 可视化）
// Actor 1：等值面（骨骼）
const surface = vtkImageMarchingCubes.newInstance({ contourValue: 400 });
surface.setInputConnection(reader.getOutputPort());
const surfaceMapper = vtkMapper.newInstance();
surfaceMapper.setInputConnection(surface.getOutputPort());
const surfaceActor = vtkActor.newInstance();
surfaceActor.setMapper(surfaceMapper);
surfaceActor.getProperty().setOpacity(0.3);

// Actor 2：体绘制（软组织）
// ... 如上

renderer.addActor(surfaceActor);
renderer.addVolume(volume);
```

**练习题 5.2：** 用滑块控制等值面的阈值，实时观察不同阈值下提取的表面变化
- 参考示例：https://kitware.github.io/vtk-js/examples/ImageMarchingCubes.html

#### Day 5：Week 5 小结

总结体绘制的两个核心传递函数的调参逻辑，画出"标量值 → 颜色/透明度"的映射图。

---

### Week 6：自定义 Shader + 性能

#### Day 1-3：VTK.js 自定义 Shader

**与 Three.js 的对比：**

| | Three.js | VTK.js |
|---|---|---|
| 方式 | `onBeforeCompile` + chunk replace | `vtkShaderProperty` + replacement map |
| 入口 | `material.onBeforeCompile` | `actor.getShaderProperty()` |
| 替换机制 | 字符串 replace | Map 键值替换 |

```javascript
import vtkShaderProperty from '@kitware/vtk.js/Rendering/Core/ShaderProperty';

const shaderProperty = vtkShaderProperty.newInstance();

// 替换 vertex shader 的特定片段（类似 Three.js 的 chunk replace）
shaderProperty.addVertexShaderReplacement(
  'VSMainStart',          // 替换锚点名称
  true,                   // 在锚点之后插入
  `
  // 自定义顶点形变
  vertexVC.y += sin(vertexVC.x * 5.0) * 0.1;
  `
);

shaderProperty.addFragmentShaderReplacement(
  'FSMainStart',
  true,
  `
  // 自定义片元颜色
  gl_FragData[0] = vec4(1.0, 0.5, 0.0, 1.0);
  `
);

actor.setShaderProperty(shaderProperty);
```

**练习题 6.1：** 用自定义 Shader 给模型添加 Rim Light（边缘光）效果
- 参考示例：https://kitware.github.io/vtk-js/examples/CustomShader.html

#### Day 4-5：性能优化

```javascript
// 1. LOD（Level of Detail）
import vtkLODActor from '@kitware/vtk.js/Rendering/Core/LODActor';
const lodActor = vtkLODActor.newInstance();
// LOD Actor 在交互时自动降低细节，静止时恢复

// 2. 大数据集：开启 GPU 加速排序
mapper.setResolveCoincidentTopologyToPolygonOffset();

// 3. 体绘制性能：降低采样率
volumeMapper.setSampleDistance(1.5);  // 越大越快，质量越低
volumeMapper.setAutoAdjustSampleDistances(true);  // 自动调整

// 4. 只在需要时 render
renderWindow.getInteractor().requestAnimation(renderWindow);
```

---

## Phase 4：数据处理期（Week 7–8）

### Week 7：科学数据处理

#### Day 1-2：流场可视化

```javascript
// 流线（Streamlines）
import vtkStreamTracer from '@kitware/vtk.js/Filters/General/StreamTracer';

const tracer = vtkStreamTracer.newInstance();
tracer.setInputConnection(vectorFieldReader.getOutputPort());
tracer.setStartPosition([0, 0, 0]);
tracer.setIntegrationDirectionToForward();
tracer.setMaximumPropagation(100);

// 箭头图（向量场可视化）
import vtkGlyph3DMapper from '@kitware/vtk.js/Rendering/Core/Glyph3DMapper';
import vtkArrowSource from '@kitware/vtk.js/Filters/Sources/ArrowSource';

const arrow = vtkArrowSource.newInstance();
const glyphMapper = vtkGlyph3DMapper.newInstance();
glyphMapper.setSourceConnection(arrow.getOutputPort());
glyphMapper.setInputConnection(vectorFieldReader.getOutputPort());
glyphMapper.setOrientationArray('velocity');  // 按速度向量定向
glyphMapper.setScaleArray('speed');           // 按速度大小缩放
```

**练习题 7.1：** 可视化一个简单的涡旋向量场（自定义生成数据），用箭头图显示流向
- 参考示例：https://kitware.github.io/vtk-js/examples/Glyph3DMapper.html

#### Day 3-5：点云处理

```javascript
// 点云渲染
import vtkPointSource from '@kitware/vtk.js/Filters/Sources/PointSource';

const pointSource = vtkPointSource.newInstance({
  numberOfPoints: 100000,
  radius: 1.0
});

// 点云着色（按高度）
mapper.setColorModeToMapScalars();
mapper.setScalarModeToUsePointFieldData();

// 点大小
actor.getProperty().setPointSize(2);
actor.getProperty().setRepresentationToPoints();
```

**练习题 7.2：** 加载一个 PLY 格式点云文件，实现按高度（Z 轴）着色显示
- 参考示例：https://kitware.github.io/vtk-js/examples/PointCloudSkinning.html

---

### Week 8：与 Three.js 整合

这是把你的 Three.js 技能和 VTK.js 结合的关键一周。

#### Day 1-3：共享 WebGL 上下文

```javascript
// 方案一：VTK.js 渲染到离屏 Canvas，Three.js 作为主渲染器
// VTK.js 渲染体数据 → 输出为纹理 → 传给 Three.js 场景

// 方案二：Three.js 作为后处理层
// VTK.js 负责科学数据渲染
// Three.js 负责 UI、标注、特效

// 方案三：纯数据层整合
// VTK.js 只做数据处理（Filter Pipeline）
// 输出 PolyData → 转换为 Three.js BufferGeometry

function vtkPolyDataToThreeGeometry(polyData) {
  const geometry = new THREE.BufferGeometry();
  const points = polyData.getPoints().getData();
  const polys = polyData.getPolys().getData();

  geometry.setAttribute('position', new THREE.BufferAttribute(points, 3));
  // 转换 CellArray 格式到 index buffer...
  return geometry;
}
```

**练习题 8.1：** 用 VTK.js 的 MarchingCubes 提取等值面，将结果转换为 Three.js Mesh 并用自定义 Shader 渲染

#### Day 4-5：Week 8 阶段评估 ✅

**小项目：数据处理可视化工具**
- 加载 VTK 格式的流场数据
- 显示速度向量箭头图
- 绘制从鼠标点击位置开始的流线
- 颜色按速度大小映射

---

## Phase 5：项目实战期（Week 9–10）

### Week 9-10：综合项目

从以下方向选择一个，完成一个完整可交付的项目：

#### 选项 A：医学影像查看器

**功能需求：**
- DICOM / NIfTI 格式加载
- MPR（多平面重建）：轴状位/冠状位/矢状位三视图
- 3D 体绘制视图（第四个视口）
- 窗宽/窗位调节
- 测量工具（距离、角度）
- 截图导出

**技术栈：** VTK.js + ITK.js（DICOM 解析）+ React/Vue（UI）

#### 选项 B：工业仿真可视化

**功能需求：**
- 加载 VTU/VTP 格式 FEM 仿真结果
- 应力/位移场 Colormap 显示
- 变形动画（按时间步播放）
- 等值面提取（应力集中区域）
- 裁剪平面（查看内部）

#### 选项 C：点云处理工具

**功能需求：**
- LAS/PLY/PCD 格式加载
- 点云着色（高度 / 强度 / RGB）
- 下采样 + 法线估算
- 分割（平面检测）
- 导出处理后的点云

---

## 附录：常用 API 速查

### 命名规律（牢记后看文档事半功倍）

```javascript
// VTK.js 的 API 命名极其规律：
XxxClass.newInstance(options)   // 创建实例（替代 new）
instance.setFoo(value)          // 设置属性
instance.getFoo()               // 获取属性
instance.getOutputPort()        // 获取输出端口（连接下游）
instance.setInputConnection(port) // 连接上游输出端口
instance.setInputData(data)     // 直接设置输入数据
instance.update()               // 手动触发 Pipeline 更新
instance.modified()             // 标记为已修改（触发重新计算）
instance.delete()               // 释放内存（⚠️ VTK.js 需要手动管理）
```

### 内存管理（Three.js 没有的坑）

```javascript
// VTK.js 对象需要手动 delete，否则 WebGL 内存泄漏
actor.delete();
mapper.delete();
source.delete();
renderer.delete();
renderWindow.delete();

// 最佳实践：在组件卸载时统一清理
const toCleanup = [actor, mapper, source, renderer, renderWindow];
toCleanup.forEach(obj => obj.delete());
```

### Profile 导入（常见报错原因）

```javascript
// 渲染不同类型数据必须导入对应 Profile，否则 WebGL shader 编译失败
import '@kitware/vtk.js/Rendering/Profiles/Geometry'; // 几何体渲染
import '@kitware/vtk.js/Rendering/Profiles/Volume';   // 体绘制
import '@kitware/vtk.js/Rendering/Profiles/Glyph';    // Glyph/点云渲染
// ⚠️ 必须在使用对应功能前导入，建议放在入口文件顶部
```

---

## 学习资源

| 资源 | 用途 |
|---|---|
| https://kitware.github.io/vtk-js/examples/ | 官方 Examples（最重要）|
| https://kitware.github.io/vtk-js/api/ | API 文档 |
| https://vtk.org/vtk-users-guide/ | VTK User's Guide PDF |
| https://discourse.vtk.org/ | 官方论坛（问题解答）|
| https://data.kitware.com/ | 官方测试数据集 |
| https://github.com/Kitware/vtk-js/tree/master/Sources/Testing/Data | 测试数据 |

---

*制定日期：2026-03-30 | 基于 Three.js Shader 扩展基础 | 总周期 10 周*
