[Instanced Rendering in Three.js](https://waelyasmina.net/articles/instanced-rendering-in-three-js/)

## 如何使用 Three.js 实现 Instanced Rendering

第一步：创建 geometry 和 material

```javascript
const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
```

第二步：创建 InstancedMesh

```javascript
const instancedMesh = new THREE.InstancedMesh(geometry, material, 100);
```

第三步：设置 InstancedMesh 的矩阵和颜色

```javascript
const matrix = new THREE.Matrix4();
for (let i = 0; i < 100; i++) {
  matrix.setPosition(i * 2, 0, i * 2);
  instancedMesh.setMatrixAt(i, matrix);
  instancedMesh.setColorAt(i, new THREE.Color(Math.random(), Math.random(), Math.random()));
}
```

第四步：动态更新 InstancedMesh 的矩阵和颜色

```javascript
const matrix = new THREE.Matrix4();
for (let i = 0; i < 100; i++) {
  matrix.setPosition(Math.random() * 10 - 5, 0, Math.random() * 10 - 5);
  instancedMesh.setMatrixAt(i, matrix);
  instancedMesh.setColorAt(i, new THREE.Color(Math.random(), Math.random(), Math.random()));
}

// 更新 InstancedMesh 的矩阵和颜色
instancedMesh.instanceMatrix.needsUpdate = true;
```
