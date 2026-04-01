import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

function initStage() {
  const loader = new GLTFLoader();

  // 模型位置： https://head-follows-cursor.netlify.app/character_male_sci-fi.glb
  loader.load('/character_male_sci-fi.glb', (gltf) => {
    this.head = gltf.scene.getObjectByName('Head_3');
    this.scene.add(gltf.scene);
  });

  const mouse = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  const plane = new THREE.Plane();
  const planeNormal = new THREE.Vector3(0, 1, 0);
  const intersectionPoint = new THREE.Vector3();

  window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    planeNormal.copy(this.camera.position).normalize();
    plane.setFromNormalAndCoplanarPoint(planeNormal, this.scene.position);

    raycaster.setFromCamera(mouse, this.camera);
    raycaster.ray.intersectPlane(plane, intersectionPoint);

    if (this.head) {
      // 为了确保头始终朝向前向（z轴），设置一个非负的z值
      this.head.lookAt(intersectionPoint.x, intersectionPoint.y, 3);
    }
  });
}

export { initStage };
