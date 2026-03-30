# VTK.js 命名规则详解

VTK.js 的命名非常系统化，掌握这套规则后看文档和源码会轻松很多。

---

## 一、类与模块命名

### 前缀规律：`vtk` + 模块类型 + 功能名

```
vtk  +  [类型]  +  [功能]

vtkSphereSource         → 球体数据源
vtkPolyDataNormals      → 计算 PolyData 法线的 Filter
vtkVolumeMapper         → 体数据的 Mapper
vtkInteractorStyleTrackballCamera  → 轨迹球相机交互样式
```

### 模块类型分类（按功能域）

| 前缀类型      | 举例                                               | 说明                      |
| ------------- | -------------------------------------------------- | ------------------------- |
| `Source` 结尾 | `vtkSphereSource`、`vtkArrowSource`                | 数据生成器，Pipeline 起点 |
| `Reader` 结尾 | `vtkSTLReader`、`vtkXMLPolyDataReader`             | 文件读取器                |
| `Writer` 结尾 | `vtkSTLWriter`、`vtkXMLPolyDataWriter`             | 文件写出器                |
| `Filter` 结尾 | `vtkStreamTracer`                                  | 数据变换，有输入有输出    |
| `Mapper` 结尾 | `vtkMapper`、`vtkVolumeMapper`、`vtkGlyph3DMapper` | 数据 → 渲染指令           |
| `Actor` 结尾  | `vtkActor`、`vtkVolume`、`vtkLODActor`             | 场景中的可渲染对象        |
| `Renderer`    | `vtkRenderer`、`vtkOpenGLRenderWindow`             | 渲染管理                  |
| `Picker` 结尾 | `vtkCellPicker`、`vtkPointPicker`                  | 拾取交互                  |
| `Widget` 结尾 | `vtkLineWidget`、`vtkResliceCursorWidget`          | 3D 交互控件               |

---

## 二、实例创建：一律用 `newInstance()`

VTK.js **没有** `new ClassName()`，全部用静态工厂方法：

```javascript
// ❌ Three.js 写法（VTK.js 不这么用）
const mesh = new THREE.Mesh();

// ✅ VTK.js 写法
const actor = vtkActor.newInstance();
const source = vtkSphereSource.newInstance({ radius: 1.0 });

// 初始参数可以直接传入 options 对象
const mapper = vtkVolumeMapper.newInstance({
  sampleDistance: 0.7,
  autoAdjustSampleDistances: false
});
```

---

## 三、属性读写：严格 `setXxx` / `getXxx`

VTK.js 没有直接属性赋值，**全部通过 getter/setter**：

```javascript
// ❌ 不能直接赋值
source.radius = 2.0;

// ✅ 必须用 setter
source.setRadius(2.0);
source.getRadius(); // → 2.0

// 复合属性
camera.setPosition(0, 0, 5); // 多参数
camera.getPosition(); // → [0, 0, 5]

actor.setVisibility(true);
actor.getVisibility(); // → true
```

### 布尔属性的特殊形式

```javascript
// 布尔属性有额外的快捷方法
actor.setVisibility(true);
actor.visibilityOn(); // 等同于 setVisibility(true)
actor.visibilityOff(); // 等同于 setVisibility(false)

mapper.setScalarVisibility(false);
mapper.scalarVisibilityOn();
mapper.scalarVisibilityOff();
```

---

## 四、Pipeline 连接：`getOutputPort` / `setInputConnection`

这是 VTK.js 最核心的命名模式，**数据流向**由这两个方法控制：

```javascript
// 上游 → 下游的连接方式
下游.setInputConnection(上游.getOutputPort());

// 实际例子：
mapper.setInputConnection(source.getOutputPort());
//       ↑ 下游接收        ↑ 上游输出端口

// 多输入 Filter（如合并）
append.setInputConnection(0, source1.getOutputPort());
append.setInputConnection(1, source2.getOutputPort());

// 直接设置数据（跳过 Pipeline）
mapper.setInputData(polyData); // 替代 setInputConnection
```

### Pipeline 完整链路命名示意

```
vtkSTLReader
    .getOutputPort()
        ↓ setInputConnection
vtkPolyDataNormals
    .getOutputPort()
        ↓ setInputConnection
vtkMapper
    ↓ setMapper
vtkActor
    ↓ addActor
vtkRenderer
```

---

## 五、枚举值：用静态常量 + `To` 系列方法

VTK.js 的枚举不用数字魔法值，有两种写法：

```javascript
// 写法一：数字常量（需要导入枚举）
import { Representation } from '@kitware/vtk.js/Rendering/Core/Property/Constants';
property.setRepresentation(Representation.SURFACE); // 实体
property.setRepresentation(Representation.WIREFRAME); // 线框
property.setRepresentation(Representation.POINTS); // 点云

// 写法二：语义化快捷方法（更常用，无需导入）
property.setRepresentationToSurface(); // ← 推荐
property.setRepresentationToWireframe();
property.setRepresentationToPoints();

// 其他常见的 To 系列
camera.setParallelProjection(true); // 正交投影
mapper.setScalarModeToUsePointFieldData();
mapper.setColorModeToMapScalars();
volume.getProperty().setInterpolationTypeToLinear();
tracer.setIntegrationDirectionToForward();
```

> **规律**：凡是有限选项的属性，都有 `setXxxTo[选项名]()` 的快捷方法。

---

## 六、目录结构映射命名

导入路径本身就说明了类的职责，规律一目了然：

```javascript
// Filters/Sources/    → 数据源
import vtkSphereSource from '@kitware/vtk.js/Filters/Sources/SphereSource';
import vtkArrowSource from '@kitware/vtk.js/Filters/Sources/ArrowSource';

// Filters/Core/       → 核心 Filter（常用）
import vtkPolyDataNormals from '@kitware/vtk.js/Filters/Core/PolyDataNormals';
import vtkDecimatePro from '@kitware/vtk.js/Filters/Core/DecimatePro';

// Filters/General/    → 通用 Filter
import vtkImageMarchingCubes from '@kitware/vtk.js/Filters/General/ImageMarchingCubes';

// Rendering/Core/     → 渲染核心对象
import vtkActor from '@kitware/vtk.js/Rendering/Core/Actor';
import vtkMapper from '@kitware/vtk.js/Rendering/Core/Mapper';
import vtkRenderer from '@kitware/vtk.js/Rendering/Core/Renderer';

// Rendering/Misc/     → 渲染辅助工具
import vtkFullScreenRenderWindow from '@kitware/vtk.js/Rendering/Misc/FullScreenRenderWindow';

// IO/XML/   IO/Geometry/  IO/Misc/   → 各类读写器
import vtkXMLPolyDataReader from '@kitware/vtk.js/IO/XML/XMLPolyDataReader';
import vtkSTLReader from '@kitware/vtk.js/IO/Geometry/STLReader';

// Common/DataModel/   → 数据结构
import vtkPolyData from '@kitware/vtk.js/Common/DataModel/PolyData';
import vtkImageData from '@kitware/vtk.js/Common/DataModel/ImageData';

// Common/Core/        → 基础数据容器
import vtkPoints from '@kitware/vtk.js/Common/Core/Points';
import vtkCellArray from '@kitware/vtk.js/Common/Core/CellArray';
```

---

## 七、生命周期方法

```javascript
instance.modified(); // 标记数据已变更，Pipeline 下次 render 时重新计算
instance.update(); // 手动触发当前节点重新计算（一般不需要，render 会自动触发）
instance.delete(); // ⚠️ 必须手动释放内存！VTK.js 不像 Three.js 那样有 GC 友好的设计
```

---

## 快速记忆口诀

```
创建用 newInstance    读写用 set/get
连接用 OutputPort     接收用 InputConnection
枚举用 ToXxx 系列     清理必须 delete
路径名 = 类职责       vtk前缀不能少
```

掌握这套规则，看到任何陌生的 VTK.js 类名，基本上能猜出它在 Pipeline 中的位置和用法。
