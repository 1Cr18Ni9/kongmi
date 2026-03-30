import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { initStage } from './initStage.js';

// How to Make a Model's Head Follow the Cursor in Three.js
// https://waelyasmina.net/articles/how-to-make-a-models-head-follow-the-cursor-in-three-js/
class App {
  renderer = null;
  scene = null;
  camera = null;
  controls = null;
  clock = null;
  animateId = null;

  head = null;

  constructor() {
    window.addEventListener('resize', () => this.#resize());
  }

  init() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      devicePixelRatio: window.devicePixelRatio
    });
    document.body.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(0, 2, 3);
    this.camera.lookAt(0, 0, 0);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;

    this.clock = new THREE.Clock();

    const aLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(aLight);
    const dLight = new THREE.DirectionalLight(0xffffff, 3.0);
    dLight.position.set(5, 10, 7);
    this.scene.add(dLight);

    initStage.call(this);

    this.#resize();
    this.#raf();
  }

  #resize() {
    let width = window.innerWidth;
    let height = window.innerHeight;
    this.renderer.setSize(width, height);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  #step(delta) {
    this.controls.update(delta);
  }

  #render() {
    this.renderer.render(this.scene, this.camera);
  }

  #raf() {
    this.animateId = requestAnimationFrame(() => {
      let delta = this.clock.getDelta();
      this.#step(delta);
      this.#render();
      this.#raf();
    });
  }
}

const app = new App();
app.init();
