import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import './MyShaderChunks.js';
import fragmentShader from './fragment.glsl?raw';
import vertexShader from './vertex.glsl?raw';

import { GUI } from 'lil-gui';

const gui = new GUI();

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

    const light = new THREE.DirectionalLight(0xffda6f, 0.5);
    light.position.set(0, 12.5, 12.5);
    this.#scene.add(light);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);
    this.#scene.add(ambientLight);

    const uniforms = THREE.UniformsUtils.merge([
      THREE.UniformsLib['common'],
      THREE.UniformsLib['lights']
    ]);
    Object.assign(uniforms, {
      u_color: { value: new THREE.Color(0xa6e4fa) },
      u_light_position: { value: light.position.clone() },
      u_rim_color: { value: new THREE.Color(0xffffff) },
      u_rim_strength: { value: 1.6 },
      u_rim_width: { value: 0.6 }
    });

    this.#uniforms = uniforms;

    this.#mesh = new THREE.Mesh(
      new THREE.TorusKnotGeometry(10, 2, 100, 16),
      new THREE.ShaderMaterial({
        uniforms: this.#uniforms,
        vertexShader,
        fragmentShader,
        lights: true
      })
    );

    this.#scene.add(this.#mesh);

    document.body.appendChild(gui.domElement);
    gui.addColor(this.#uniforms.u_color, 'value').name('Color');
    gui.addColor(this.#uniforms.u_rim_color, 'value').name('Rim Color');
    gui.add(this.#uniforms.u_rim_strength, 'value').min(0).max(3).step(0.01).name('Rim Strength');
    gui.add(this.#uniforms.u_rim_width, 'value').min(0).max(3).step(0.01).name('Rim Width');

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
