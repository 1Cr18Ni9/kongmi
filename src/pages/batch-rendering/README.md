[BatchedMesh for High-Performance Rendering in Three.js](https://waelyasmina.net/articles/batchedmesh-for-high-performance-rendering-in-three-js/)

### 如何创建批量渲染BatchedMesh

第一步：创建需要加入的Geometry和一个Material

```javascript
const boxGeometry = new THREE.BoxGeometry(8, 2, 2);
const sphereGeometry = new THREE.SphereGeometry(1, 16, 16);
const material = new THREE.MeshBasicMaterial({ color: 0x9fa1ff });
```

第二步：创建BatchedMesh。需要计算最大实例数、单个Geometry的最大顶点数和索引数

```javascript
const maxInstanceCount = 1000;
const maxVertexCount = boxGeometry.vertices.length + sphereGeometry.vertices.length;
const maxIndexCount = boxGeometry.index.count + sphereGeometry.index.count;

const batchedMesh = new THREE.BatchedMesh(
  maxInstanceCount,
  maxVertexCount,
  maxIndexCount,
  material
);
```

第三步：添加Geometry到BatchedMesh。

- 需要先通过 `addGeometry` 添加每种geometry的geometryId
- 然后通过 `addInstance` 添加每个实例的instanceId
- 最后通过 `setMatrixAt` 和 `setColorAt` 设置每个实例的矩阵和颜色

```javascript
const boxGeometryId = batchedMesh.addGeometry(boxGeometry);
const sphereGeometryId = batchedMesh.addGeometry(sphereGeometry);

const matrix = new THREE.Matrix4();
const color = new THREE.Color();
for (let i = 0; i < maxInstanceCount; i++) {
  let geometryId = i % 2 === 0 ? boxGeometryId : sphereGeometryId;
  let instanceId = batchedMesh.addInstance(geometryId);
  color.setHSL(i / maxInstanceCount, 0.5, 0.5);

  batchedMesh.setColorAt(instanceId, color);
  batchedMesh.setMatrixAt(instanceId, randomizeMatrix(matrix));
}
```

### BatchedMesh 的方法总结

BatchedMesh没有具体文档，需要看源码：/src/objects/BatchedMesh.js

- `addGeometry(geometry)`: 添加一个Geometry到BatchedMesh，返回该Geometry的geometryId
- `addInstance(geometryId)`: 添加一个实例到BatchedMesh，返回该实例的instanceId
- `setMatrixAt(instanceId, matrix)`: 设置实例的变换矩阵
- `setColorAt(instanceId, color)`: 设置实例的颜色
- `setCustomSort(sortFunction)`: sortFunction 是一个自定义排序函数，用于根据实例的某些属性对实例进行排序。
