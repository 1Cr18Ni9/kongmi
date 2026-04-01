import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';

class App {
  scene = null;
  camera = null;
  renderer = null;
  renderer2d = null;
  controls = null;
  lod = null;
  label = null;

  constructor() {
    this.setup();
    this.resize();
    this.raf();
  }

  setup() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    document.body.appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.z = 50;
    this.camera.lookAt(this.scene.position);
    this.scene.add(this.camera);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.update();

    this.renderer2d = new CSS2DRenderer();
    this.renderer2d.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(this.renderer2d.domElement);
    this.renderer2d.domElement.style.cssText =
      'position: absolute; top: 0; left: 0;pointer-events: none;';

    const m1 = new THREE.MeshBasicMaterial({ color: 0x00ff00, wireframe: true });
    const m2 = new THREE.MeshBasicMaterial({ color: 0xff0000, wireframe: true });
    const m3 = new THREE.MeshBasicMaterial({ color: 0x0000ff, wireframe: true });
    const meshNear = new THREE.Mesh(new THREE.TorusKnotGeometry(5, 2, 100, 64), m1);
    const meshMid = new THREE.Mesh(new THREE.TorusKnotGeometry(5, 2, 50, 24), m2);
    const meshFar = new THREE.Mesh(new THREE.TorusKnotGeometry(5, 2, 16, 8), m3);

    const lod = new THREE.LOD();
    lod.addLevel(meshNear, 10);
    lod.addLevel(meshMid, 20);
    lod.addLevel(meshFar, 50);
    this.scene.add(lod);
    this.lod = lod;

    const label = document.createElement('div');
    label.style.cssText = 'position: absolute;color:white;font-size:32px;';
    this.renderer2d.domElement.appendChild(label);
    label.innerHTML = 'Level ' + lod.getCurrentLevel();
    const labelObject = new CSS2DObject(label);
    labelObject.position.set(0, 12, 0);
    this.scene.add(labelObject);
    this.label = label;

    window.addEventListener('resize', this.resize.bind(this));
    this.controls.addEventListener('change', () => {
      let level = this.lod.getCurrentLevel();
      this.label.innerHTML = 'Level ' + level;
    });
  }

  render() {
    this.renderer.render(this.scene, this.camera);
    this.renderer2d.render(this.scene, this.camera);
  }

  resize() {
    let w = window.innerWidth;
    let h = window.innerHeight;
    this.renderer.setSize(w, h);
    this.renderer2d.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  raf() {
    requestAnimationFrame(() => {
      this.render();
      this.controls.update();
      this.raf();
    });
  }
}

const app = new App();
