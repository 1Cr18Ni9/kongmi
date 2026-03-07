import * as THREE from 'three';

// 创建场景
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf0f8ff);

// 创建相机
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

// 创建渲染器
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById('canvas-container').appendChild(renderer.domElement);

// 创建几何体
const geometry = new THREE.ConeGeometry(1, 2, 32);
const material = new THREE.MeshBasicMaterial({ color: 0x7700ff, wireframe: true });
const cone = new THREE.Mesh(geometry, material);
scene.add(cone);

// 动画循环
function animate() {
  requestAnimationFrame(animate);
  
  cone.rotation.x += 0.01;
  cone.rotation.y += 0.01;
  
  renderer.render(scene, camera);
}

// 响应窗口大小变化
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 启动动画
animate();
