import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GUI } from 'lil-gui';
import { WaveLambertMaterial } from './WaveLambertMaterial.js';

class App {
  #renderer = null;
  #scene = null;
  #camera = null;
  #controls = null;
  #clock = null;
  #plane = null;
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
    this.#camera.position.set(3, 4, 7);
    this.#controls = new OrbitControls(this.#camera, this.#renderer.domElement);
    this.#controls.enableDamping = true;
    this.#controls.dampingFactor = 0.05;
    this.#clock = new THREE.Clock();

    const planeGeo = new THREE.PlaneGeometry(5, 5, 164, 164);
    const planeMat = new WaveLambertMaterial({
      color: 0xffea00,
      side: THREE.DoubleSide
    });
    const plane = new THREE.Mesh(planeGeo, planeMat);
    plane.rotation.x = -Math.PI / 2;

    // 添加环境光
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.#scene.add(ambientLight);

    // 添加方向光
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 7);
    this.#scene.add(directionalLight);

    const arrowHelper = new THREE.ArrowHelper(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 0, 0),
      1,
      0xff0000,
      0.5,
      0.3
    );
    this.#scene.add(arrowHelper);

    this.#plane = plane;
    this.#scene.add(plane);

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
    if (this.#plane && this.#plane.material) {
      this.#plane.material.tick(delta);
    }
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
