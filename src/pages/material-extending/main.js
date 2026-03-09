import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import CustomShaderMaterial from 'three-custom-shader-material/vanilla';

import vertexShader from './vertex.glsl?raw';
import fragmentShader from './fragment.glsl?raw';

class App {
  #renderer = null;
  #scene = null;
  #camera = null;
  #clock = null;
  #controls = null;
  #uniforms = null;

  constructor() {
    window.addEventListener('resize', () => this.#windowResize());
  }

  initalise() {
    this.#renderer = new THREE.WebGLRenderer({
      antialias: true,
      pixelRatio: window.devicePixelRatio
    });
    this.#renderer.setSize(window.innerWidth, window.innerHeight);
    this.#scene = new THREE.Scene();
    this.#camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.#camera.position.z = 50;
    this.#controls = new OrbitControls(this.#camera, this.#renderer.domElement);
    this.#controls.enableDamping = true;
    this.#controls.dampingFactor = 0.05;
    this.#clock = new THREE.Clock();
    document.body.appendChild(this.#renderer.domElement);

    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(10, 10, 10);
    this.#scene.add(light);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.#scene.add(ambientLight);

    let uniforms = {
      u_resolution: {
        value: new THREE.Vector2(window.innerWidth, window.innerHeight)
      },
      u_time: { value: 0 }
    };
    this.#uniforms = uniforms;

    // const material = new THREE.ShaderMaterial({
    //   vertexShader,
    //   fragmentShader,
    //   uniforms
    // });
    const material3 = new CustomShaderMaterial({
      baseMaterial: THREE.MeshPhysicalMaterial,
      color: 0xffea00,
      metalness: 0.6,
      roughness: 0.4,
      fragmentShader,
      vertexShader,
      uniforms
    });
    const geo = new THREE.IcosahedronGeometry(4, 30);
    for (let i = 0; i < 100; i++) {
      const mesh = new THREE.Mesh(geo, material3);
      mesh.position.set(
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 100
      );
      this.#scene.add(mesh);
    }

    this.#windowResize();
    this.#raf();
  }

  #windowResize() {
    let width = window.innerWidth;
    let height = window.innerHeight;
    this.#renderer.setSize(width, height);
    this.#camera.aspect = width / height;
    this.#camera.updateProjectionMatrix();
    this.#uniforms.u_resolution.value.set(width, height);
  }

  #step(elapsed) {
    this.#controls.update();
    this.#uniforms.u_time.value += elapsed;
    this.#render();
  }

  #render() {
    this.#renderer.render(this.#scene, this.#camera);
  }

  #raf() {
    requestAnimationFrame(() => {
      const deltaTime = this.#clock.getDelta();
      this.#step(deltaTime);
      this.#raf();
    });
  }
}

const app = new App();
app.initalise();
