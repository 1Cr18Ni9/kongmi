import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GUI } from 'lil-gui';

import vertexShader from './vertex.glsl?raw';
import fragmentShader from './fragment.glsl?raw';

const gui = new GUI();

class App {
  #renderer = null;
  #camera = null;
  #scene = null;
  #clock = new THREE.Clock();
  #controls = null;
  #mesh = null;
  #uniforms = null;

  constructor() {
    window.addEventListener('resize', () => {
      this.#onWindowResize_();
    });
  }

  initialize() {
    this.#renderer = new THREE.WebGLRenderer({ antialias: true });
    this.#renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(this.#renderer.domElement);

    this.#renderer.setPixelRatio(window.devicePixelRatio);
    this.#camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    this.#camera.position.z = 5;

    this.#controls = new OrbitControls(this.#camera, this.#renderer.domElement);
    this.#controls.enableDamping = true;
    this.#controls.target.set(0, 0, 0);

    this.#scene = new THREE.Scene();

    // const loader = new THREE.TextureLoader();
    // const pic_a = loader.load('./a.jpg');
    // const pic_b = loader.load('./b.jpg');
    // texture.wrapS = THREE.RepeatWrapping;
    // texture.wrapT = THREE.RepeatWrapping;
    // texture.repeat.set(1, 1);
    // texture.magFilter = THREE.NearestFilter;
    // texture.minFilter = THREE.NearestFilter;

    this.#uniforms = {
      uTime: { value: 0 },
      uNoiseScale1: { value: 5.0 },
      uNoiseScale2: { value: 10.0 },
      uNoiseThreshold1: { value: 0.7 },
      uNoiseThreshold2: { value: 0.8 },
      uColor: { value: new THREE.Color(0x23ffcc) }
      // uPicA: { value: pic_a },
      // uPicB: { value: pic_b }
    };

    this.#mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.44, 1.04),
      new THREE.ShaderMaterial({
        uniforms: this.#uniforms,
        vertexShader,
        fragmentShader
      })
    );
    this.#scene.add(this.#mesh);

    this.#onWindowResize_();
    this.#raf();

    document.body.appendChild(gui.domElement);

    gui.add(this.#uniforms.uNoiseScale1, 'value').min(1).max(20).step(0.1).name('Noise Scale 1');
    gui.add(this.#uniforms.uNoiseScale2, 'value').min(1).max(20).step(0.1).name('Noise Scale 2');
    gui
      .add(this.#uniforms.uNoiseThreshold1, 'value')
      .min(0)
      .max(1)
      .step(0.01)
      .name('Noise Threshold 1');
    gui
      .add(this.#uniforms.uNoiseThreshold2, 'value')
      .min(0)
      .max(1)
      .step(0.01)
      .name('Noise Threshold 2');
  }

  #onWindowResize_() {
    this.#renderer.setSize(window.innerWidth, window.innerHeight);

    const aspect = window.innerWidth / window.innerHeight;
    this.#camera.left = -aspect;
    this.#camera.right = aspect;
    this.#camera.top = 1;
    this.#camera.bottom = -1;
    this.#camera.updateProjectionMatrix();
  }

  #raf() {
    requestAnimationFrame(() => {
      const deltaTime = this.#clock.getDelta();
      this.#step_(deltaTime);
      this.#render_();
      this.#raf();
    });
  }

  #step_(timeElapsed) {
    this.#uniforms.uTime.value += timeElapsed;
    this.#controls.update(timeElapsed);
  }

  #render_() {
    this.#renderer.render(this.#scene, this.#camera);
  }
}

const APP_ = new App();
APP_.initialize();
