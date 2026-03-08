import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
// import { GUI } from 'lil-gui';

// const gui = new GUI();

class App {
  #renderer = null;
  #camera = null;
  #scene = null;
  #clock = null;
  #controls = null;
  #mesh = null;
  #uniforms = null;

  constructor() {
    window.addEventListener('resize', () => {
      ``;
      this.#windowResize();
    });
  }

  initialize() {
    this.#renderer = new THREE.WebGLRenderer({
      antialias: true,
      pixelRatio: window.devicePixelRatio
    });
    this.#renderer.setSize(window.innerWidth, window.innerHeight);
    this.#camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.#scene = new THREE.Scene();
    this.#camera.position.z = 30;
    this.#controls = new OrbitControls(this.#camera, this.#renderer.domElement);
    this.#controls.enableDamping = true;

    this.#clock = new THREE.Clock();

    document.body.appendChild(this.#renderer.domElement);

    this.#mesh = new THREE.Mesh(
      new THREE.TorusKnotGeometry(10, 2, 100, 16),
      new THREE.MeshBasicMaterial({ color: 0x00ff00 })
    );

    this.#scene.add(this.#mesh);

    this.#windowResize();
    this.#raf();
  }

  #render() {
    this.#renderer.render(this.#scene, this.#camera);
  }

  #step(elapsedTime) {
    this.#controls.update(elapsedTime);
    this.#render();
  }

  #raf() {
    requestAnimationFrame(() => {
      const deltaTime = this.#clock.getDelta();
      this.#step(deltaTime);
      this.#raf();
    });
  }

  #windowResize() {
    let w = window.innerWidth;
    let h = window.innerHeight;

    this.#renderer.setSize(w, h);
    this.#camera.aspect = w / h;
    this.#camera.updateProjectionMatrix();
  }
}

const APP_ = new App();
APP_.initialize();
