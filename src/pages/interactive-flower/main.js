// 抄录：https://codepen.io/sujitkoji/pen/OPRQWxz

import * as THREE from 'three';
import vertexShader from './vertex.vert?raw';
import fragmentShader from './frag.frag?raw';

class App {
  constructor() {
    this.mouse = new THREE.Vector2();
    this.targetMouse = new THREE.Vector2();
    this.raycaster = new THREE.Raycaster();

    this.setup();
    this.addObjects();
    this.addEvents();
    this.raf();
  }

  setup() {
    this.renderer = new THREE.WebGLRenderer();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    document.body.appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.z = 5;
    this.camera.lookAt(0, 0, 0);
    this.clock = new THREE.Clock();
  }

  addObjects() {
    const loader = new THREE.TextureLoader();
    loader.load('/src/pages/interactive-flower/photo.jpg', (texture) => {
      this.material = new THREE.ShaderMaterial({
        vertexShader: vertexShader,
        fragmentShader: fragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uMouse: { value: this.mouse },
          uTexture: { value: texture }
        },
        transparent: true
      });
      const geometry = new THREE.PlaneGeometry(6.5, 8, 120, 120);
      const mesh = new THREE.Mesh(geometry, this.material);
      this.scene.add(mesh);
    });
  }

  addEvents() {
    window.addEventListener('mousemove', (e) => {
      this.targetMouse.x = e.clientX / window.innerWidth;
      this.targetMouse.y = 1.0 - e.clientY / window.innerHeight;
    });

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  render() {
    if (this.material) {
      this.material.uniforms.uTime.value = this.clock.getElapsedTime();
      this.mouse.lerp(this.targetMouse, 0.08);
      this.material.uniforms.uMouse.value = this.mouse;

      if (this.mesh) {
        this.mesh.rotation.y = (this.mouse.x - 0.5) * 0.25;
        this.mesh.rotation.x = -(this.mouse.y - 0.5) * 0.25;
      }
    }
    this.renderer.render(this.scene, this.camera);
  }

  raf() {
    requestAnimationFrame(() => {
      const delta = this.clock.getDelta();
      this.render();
      this.raf();
    });
  }
}

const app = new App();
