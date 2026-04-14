import * as THREE from 'three';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

import fishUrl from './fish.jpg';

const renderer = new THREE.WebGLRenderer();
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0, 200);
camera.lookAt(scene.position);
const clock = new THREE.Clock();
document.body.appendChild(renderer.domElement);

const planeGeo = new THREE.PlaneGeometry(104, 86);
const planeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const plane = new THREE.Mesh(planeGeo, planeMat);
scene.add(plane);

const loader = new THREE.TextureLoader();
const texture = loader.load(fishUrl);
planeMat.map = texture;
planeMat.needsUpdate = true;

// RenderPass 是初始渲染场景的 pass
// OutputPass 是将渲染结果输出到 canvas 上的 pass
// 中间 pass 是在 RenderPass 和 OutputPass 之间的 pass
// EffectComposer 是组合器，通过addPass方法组合多个 pass 一起使用, 需要注意 pass 的顺序，因为 pass 之间的依赖关系会影响渲染结果
const renderScene = new RenderPass(scene, camera);
const outputPass = new OutputPass();
const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
// 中间 pass
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  1.6,
  0.1,
  0.1
);
composer.addPass(bloomPass);

composer.addPass(outputPass);

function resize() {
  let width = window.innerWidth;
  let height = window.innerHeight;
  renderer.setSize(width, height);
  composer.setSize(width, height);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

resize();
window.addEventListener('resize', resize);

function animate() {
  const delta = clock.getDelta();
  //   renderer.render(scene, camera);
  composer.render();
  requestAnimationFrame(animate);
}

animate();
