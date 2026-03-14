import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createMesh } from './createMesh.js';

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
    document.body.appendChild(this.#renderer.domElement);
    this.#scene = new THREE.Scene();
    this.#camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.#camera.position.set(0, 100, 100);
    this.#controls = new OrbitControls(this.#camera, this.#renderer.domElement);
    this.#controls.enableDamping = true;
    this.#controls.dampingFactor = 0.05;
    this.#clock = new THREE.Clock();

    createMesh(this.#scene, 1000);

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

  #render() {
    this.#renderer.render(this.#scene, this.#camera);
  }

  #step(delta) {
    this.#controls.update();
    this.#render();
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
app.init();
