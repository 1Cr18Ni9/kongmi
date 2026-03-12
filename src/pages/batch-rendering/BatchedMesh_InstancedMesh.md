# BatchedMesh 与 InstancedMesh 详解

## 一、核心概念

### 1.1 InstancedMesh

- **定义**：使用**单个几何体**和**单个材质**渲染多个相同对象的技术
- **本质**：所有实例共享同一个几何体和材质，只是位置、旋转、缩放不同
- **原理**：通过矩阵数组（instanceMatrix）存储每个实例的变换信息

### 1.2 BatchedMesh

- **定义**：将**多个不同几何体**合并到**单个缓冲区**中进行渲染的技术
- **本质**：可以有不同的几何体，但共享材质
- **原理**：将多个几何体的顶点数据合并到一个大的缓冲区中

---

## 二、性能提升原因

### 2.1 共同优势

| 性能优化点       | 说明                             | 性能提升 |
| ---------------- | -------------------------------- | -------- |
| **减少绘制调用** | 从 N 次绘制调用减少到 1 次       | 5-10 倍  |
| **减少状态切换** | 避免材质、着色器等状态的频繁切换 | 3-5 倍   |
| **内存带宽优化** | 减少 CPU 到 GPU 的数据传输       | 2-3 倍   |
| **GPU 批处理**   | 让 GPU 更高效地处理数据          | 2-4 倍   |

### 2.2 各自的性能特点

| 特性         | InstancedMesh        | BatchedMesh                |
| ------------ | -------------------- | -------------------------- |
| **内存占用** | 低（仅存储矩阵）     | 中等（存储合并的顶点数据） |
| **绘制调用** | 1 次                 | 1 次                       |
| **顶点处理** | 共享几何体           | 合并几何体                 |
| **灵活性**   | 低（只能相同几何体） | 高（可以不同几何体）       |

---

## 三、主要区别

### 3.1 核心区别

| 对比项       | InstancedMesh        | BatchedMesh                |
| ------------ | -------------------- | -------------------------- |
| **几何体**   | 必须相同             | 可以不同                   |
| **材质**     | 必须相同             | 可以相同（推荐）或不同     |
| **变换控制** | 每个实例独立矩阵     | 每个批次独立或共享变换     |
| **内存使用** | 低（仅存储变换矩阵） | 较高（存储合并的顶点数据） |
| **创建开销** | 低                   | 中等（需要合并几何体）     |
| **更新开销** | 低（仅更新矩阵）     | 高（可能需要重新合并）     |

### 3.2 技术实现对比

| 技术点       | InstancedMesh            | BatchedMesh      |
| ------------ | ------------------------ | ---------------- |
| **数据存储** | 单几何体 + 矩阵数组      | 合并的几何体数据 |
| **绘制方式** | gl.drawElementsInstanced | gl.drawElements  |
| **实例管理** | 动态添加/删除            | 静态或半静态     |
| **材质支持** | 单个材质                 | 单个或多个材质   |

---

## 四、应用场景

### 4.1 InstancedMesh 适用场景

| 场景             | 说明                  | 示例                       |
| ---------------- | --------------------- | -------------------------- |
| **大量重复物体** | 相同几何体的多个实例  | 森林中的树木、城市中的路灯 |
| **粒子系统**     | 大量相同的粒子        | 雪花、雨滴、爆炸效果       |
| **网格布局**     | 规则排列的物体        | 棋盘格、网格状建筑         |
| **动态更新**     | 需要频繁更新位置/旋转 | 移动的敌人、飞行的鸟类     |

**代码示例**：

```javascript
// 创建 1000 个相同几何体的实例
const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshBasicMaterial({ color: 0xff0000 });
const mesh = new THREE.InstancedMesh(geometry, material, 1000);

// 设置每个实例的位置
for (let i = 0; i < 1000; i++) {
  const matrix = new THREE.Matrix4();
  matrix.setPosition(
    (Math.random() - 0.5) * 100,
    (Math.random() - 0.5) * 100,
    (Math.random() - 0.5) * 100
  );
  mesh.setMatrixAt(i, matrix);
}
```

### 4.2 BatchedMesh 适用场景

| 场景         | 说明                 | 示例               |
| ------------ | -------------------- | ------------------ |
| **城市建筑** | 不同但相似的建筑模型 | 城市景观、建筑群   |
| **地形元素** | 不同的地形组件       | 山脉、峡谷、道路   |
| **室内场景** | 不同的家具和装饰     | 房间布局、家具摆放 |
| **静态场景** | 变化较少的场景       | 静态背景、环境元素 |

**代码示例**：

```javascript
// 创建批次网格
const batchedMesh = new THREE.BatchedMesh(
  1000, // 最大几何体数量
  10000, // 最大顶点数
  5000, // 最大索引数
  new THREE.MeshBasicMaterial({ color: 0x00ff00 })
);

// 添加多个不同的几何体
const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
const sphereGeometry = new THREE.SphereGeometry(0.5);

batchedMesh.addGeometry(boxGeometry, new THREE.Matrix4().setPosition(0, 0, 0));
batchedMesh.addGeometry(sphereGeometry, new THREE.Matrix4().setPosition(2, 0, 0));
```

---

## 五、性能对比

### 5.1 渲染 1000 个物体的性能对比

| 方法              | 绘制调用 | 内存使用 | 帧率 (60fps 设备) |
| ----------------- | -------- | -------- | ----------------- |
| **单独 Mesh**     | 1000     | 高       | 15-25fps          |
| **InstancedMesh** | 1        | 低       | 55-60fps          |
| **BatchedMesh**   | 1        | 中等     | 50-58fps          |

### 5.2 适用场景选择

| 场景特征             | 推荐技术      | 理由                   |
| -------------------- | ------------- | ---------------------- |
| 相同几何体，动态更新 | InstancedMesh | 内存占用低，更新高效   |
| 不同几何体，静态场景 | BatchedMesh   | 灵活性高，适合复杂场景 |
| 混合场景             | 两者结合      | 发挥各自优势           |

---

## 六、最佳实践

### 6.1 InstancedMesh 最佳实践

1. **预分配足够的实例数量**

   ```javascript
   // 预分配 10000 个实例
   const mesh = new THREE.InstancedMesh(geometry, material, 10000);
   ```

2. **批量更新矩阵**

   ```javascript
   // 批量更新后一次性标记为需要更新
   for (let i = 0; i < count; i++) {
     mesh.setMatrixAt(i, matrices[i]);
   }
   mesh.instanceMatrix.needsUpdate = true;
   ```

3. **使用 Object3D 辅助**
   ```javascript
   const dummy = new THREE.Object3D();
   for (let i = 0; i < count; i++) {
     dummy.position.set(x, y, z);
     dummy.rotation.set(rx, ry, rz);
     dummy.updateMatrix();
     mesh.setMatrixAt(i, dummy.matrix);
   }
   ```

### 6.2 BatchedMesh 最佳实践

1. **合理设置容量**

   ```javascript
   // 根据实际需求设置容量
   const batchedMesh = new THREE.BatchedMesh(
     500, // 几何体数量
     50000, // 顶点数
     25000, // 索引数
     material
   );
   ```

2. **预合并几何体**

   ```javascript
   // 预先合并相似几何体
   const mergedGeometry = mergeGeometries([geometry1, geometry2, geometry3]);
   batchedMesh.addGeometry(mergedGeometry, matrix);
   ```

3. **避免频繁添加/删除**
   ```javascript
   // 尽量一次性添加所有几何体
   geometries.forEach((geometry, index) => {
     batchedMesh.addGeometry(geometry, matrices[index]);
   });
   ```

---

## 七、总结

| 技术              | 优势                                   | 劣势                     | 最佳应用               |
| ----------------- | -------------------------------------- | ------------------------ | ---------------------- |
| **InstancedMesh** | 内存占用低，更新高效，适合大量相同对象 | 只能使用相同几何体       | 粒子系统、重复元素     |
| **BatchedMesh**   | 可以使用不同几何体，灵活性高           | 内存占用较高，更新开销大 | 城市建筑、复杂静态场景 |

**选择建议**：

- 如果你的场景中有大量**相同**的对象，选择 **InstancedMesh**
- 如果你的场景中有大量**不同**但相似的对象，选择 **BatchedMesh**
- 对于混合场景，可以结合使用两种技术

这两种技术都是 Three.js 中提高渲染性能的重要工具，根据具体场景选择合适的技术可以显著提升应用的性能和用户体验。
