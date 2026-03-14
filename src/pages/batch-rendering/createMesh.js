import * as THREE from 'three';

// or: THREE.BatchedMesh
// import { BatchedMesh } from 'three/src/objects/BatchedMesh.js';

const randomizeMatrix = (() => {
  const position = new THREE.Vector3();
  const rotation = new THREE.Euler();
  const quaternion = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  return (mat) => {
    position.set(Math.random() * 400 - 200, Math.random() * 400 - 200, Math.random() * 400 - 200);
    rotation.set(
      Math.random() * Math.PI * 2,
      Math.random() * Math.PI * 2,
      Math.random() * Math.PI * 2
    );
    quaternion.setFromEuler(rotation);

    let s = 0.5 + Math.random() * 0.5;
    scale.set(s, s, s);

    return mat.compose(position, quaternion, scale);
  };
})();

function createMesh(scene, count = 500) {
  const boxGeometry = new THREE.BoxGeometry(8, 2, 2);
  const sphereGeometry = new THREE.SphereGeometry(1, 16, 16);
  const material = new THREE.MeshBasicMaterial({ color: 0x9fa1ff });

  // maxInstanceCount: total number of instances.
  // maxVertexCount: total number of vertices per geometry.
  // maxIndexCount: total number of indices for defining faces per geometry.
  const maxInstanceCount = count;
  const boxVertexCount = boxGeometry.attributes.position.count;
  const sphereVertexCount = sphereGeometry.attributes.position.count;
  const maxVertexCount = boxVertexCount + sphereVertexCount;
  const maxIndexCount = boxGeometry.index.count + sphereGeometry.index.count;

  const batchedMesh = new THREE.BatchedMesh(
    maxInstanceCount,
    maxVertexCount,
    maxIndexCount,
    material
  );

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

  scene.add(batchedMesh);
}

export { createMesh };
