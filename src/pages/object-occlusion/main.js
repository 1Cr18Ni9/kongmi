// https://waelyasmina.net/articles/object-occlusion-in-three-js/

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import GUI from 'lil-gui';

class App {
  #renderer = null;
  #scene = null;
  #camera = null;
  #controls = null;
  #clock = null;

  constructor() {
    window.addEventListener('resize', () => this.#resize());
  }

  initialise() {
    this.#renderer = new THREE.WebGLRenderer({
      antialias: true,
      pixelRatio: window.devicePixelRatio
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
    this.#camera.position.set(0, 4, 14);
    this.#clock = new THREE.Clock();
    this.#controls = new OrbitControls(this.#camera, this.#renderer.domElement);
    this.#controls.enableDamping = true;
    this.#controls.dampingFactor = 0.05;

    const gridHelper = new THREE.GridHelper(12, 12);
    this.#scene.add(gridHelper);
    const dLight = new THREE.DirectionalLight(0xffffff, 1);
    dLight.position.set(0, 3, 3);
    this.#scene.add(dLight);

    const ringGeometry = new THREE.RingGeometry(0.75, 2, 64);
    const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xed2f75, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    this.#scene.add(ring);
    ring.position.z = 3;
    ringMaterial.colorWrite = false; // 关闭渲染器对该材质的颜色写入，以实现遮挡效果

    const boxGeometry = new THREE.BoxGeometry(5, 5);
    const boxMaterial = new THREE.MeshBasicMaterial({ color: 0x8431d6 });
    const box = new THREE.Mesh(boxGeometry, boxMaterial);
    this.#scene.add(box);
    box.position.z = 0;

    const planeGeometry = new THREE.PlaneGeometry(8, 8);
    const planeMaterial = new THREE.MeshBasicMaterial({ color: 0x31d6aa, side: THREE.DoubleSide });
    const plane = new THREE.Mesh(planeGeometry, planeMaterial);
    this.#scene.add(plane);
    plane.position.z = -6;

    const gui = new GUI();
    document.body.appendChild(gui.domElement);
    gui.add(ring.position, 'z', -10, 10, 1);
    gui.add(ringMaterial, 'colorWrite');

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
    this.#render();
  }

  #render() {
    this.#renderer.render(this.#scene, this.#camera);
  }

  #raf() {
    window.requestAnimationFrame(() => {
      let delta = this.#clock.getDelta();
      this.#step(delta);
      this.#raf();
    });
  }
}

const app = new App();
app.initialise();
