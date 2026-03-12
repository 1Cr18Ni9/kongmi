import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

class App {
  #renderer = null;
  #scene = null;
  #camera = null;
  #controls = null;
  #clock = null;
  constructor() {
    window.addEventListener('resize', () => this.#resize());
  }

  init() {
    this.#renderer = new THREE.WebGLRenderer({
      antialias: true,
      devicePixelRatio: window.devicePixelRatio
    });
    this.#renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(this.#renderer.domElement);

    this.#scene = new THREE.Scene();
    this.#camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.#camera.position.set(6, 8, 14);
    this.#controls = new OrbitControls(this.#camera, this.#renderer.domElement);
    this.#controls.enableDamping = true;
    this.#controls.dampingFactor = 0.05;
    this.#clock = new THREE.Clock();

    const geometry = new THREE.IcosahedronGeometry();
    const material = new THREE.MeshBasicMaterial({ color: 0xffea00 });
    const count = 10000;
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    this.#scene.add(mesh);

    // 使用 Object3D 作为辅助，更直观地设置位置和旋转
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    for (let i = 0; i < count; i++) {
      // 设置随机位置
      dummy.position.set(
        (Math.random() - 0.5) * 1000,
        (Math.random() - 0.5) * 1000,
        (Math.random() - 0.5) * 1000
      );

      // 设置随机旋转
      dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);

      // 更新矩阵
      dummy.updateMatrix();

      // 将矩阵设置给实例
      mesh.setMatrixAt(i, dummy.matrix);

      // 设置随机颜色
      color.setRGB(Math.random(), Math.random(), Math.random());
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;

    this.#resize();
    this.#raf();
  }

  #resize() {
    let w = window.innerWidth;
    let h = window.innerHeight;
    this.#renderer.setSize(w, h);
    this.#camera.aspect = w / h;
    this.#camera.updateProjectionMatrix();
  }

  #step(delta) {
    this.#controls.update();
  }

  #render() {
    this.#renderer.render(this.#scene, this.#camera);
  }

  #raf() {
    window.requestAnimationFrame(() => {
      let delta = this.#clock.getDelta();
      this.#step(delta);
      this.#render();
      this.#raf();
    });
  }
}

const app = new App();
app.init();
