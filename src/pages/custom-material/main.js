import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GUI } from 'lil-gui';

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
    const planeMat = new THREE.MeshStandardMaterial({
      color: 0xffea00,
      side: THREE.DoubleSide,
      roughness: 0.0,
      metalness: 0.1
    });
    const plane = new THREE.Mesh(planeGeo, planeMat);
    plane.rotation.x = -Math.PI / 2;

    const gui = new GUI();
    document.body.appendChild(gui.domElement);
    gui.add(planeMat, 'roughness').min(0).max(1).step(0.1);
    gui.add(planeMat, 'metalness').min(0).max(1).step(0.1);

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

    planeMat.onBeforeCompile = (shader) => {
      shader.uniforms.u_time = { value: 0 };
      planeMat.userData = shader.uniforms;
      shader.vertexShader =
        `uniform float u_time;
      varying vec3 vPosition;
      ` + shader.vertexShader;

      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
   float wave = sin(position.x * 6.0 + u_time * 6.0) * 0.1;
   transformed.z += wave;
  `
      );

      shader.vertexShader = shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
     vPosition = vec3(modelMatrix * vec4(transformed, 1.0));
    `
      );

      // 在片元着色器中计算法线
      shader.fragmentShader = 'varying vec3 vPosition;\n' + shader.fragmentShader;

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
     // 使用 dFdx 和 dFdy 计算法线
     vec3 dx = dFdx(vPosition);
     vec3 dy = dFdy(vPosition);
     vec3 new_normal = normalize(cross(dx, dy));
     
     // 使用计算出的法线进行光照计算
     vec3 lightDirection = normalize(vec3(5.0, 10.0, 7.0));
     float diff = max(dot(new_normal, lightDirection), 0.0);
     gl_FragColor.rgb *= (0.5 + diff * 0.5);
    `
      );

      // 保存 shader 引用
      planeMat.userData.shader = shader;
    };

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
    if (this.#plane.material.userData.shader) {
      this.#plane.material.userData.shader.uniforms.u_time.value += delta;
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
