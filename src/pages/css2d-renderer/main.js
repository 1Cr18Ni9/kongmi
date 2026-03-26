import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';

class App {
  renderer = null;
  renderer2d = null;
  scene = null;
  camera = null;
  controls = null;
  clock = null;
  animationId = null;
  eventListeners = [];

  constructor() {
    window.addEventListener('resize', this.#resize.bind(this));
  }

  init() {
    const renderer = new THREE.WebGLRenderer({ antiialias: true });
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    const clock = new THREE.Clock();
    camera.position.z = 10;
    camera.lookAt(0, 0, 0);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.update();

    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.controls = controls;
    this.clock = clock;
    document.body.appendChild(renderer.domElement);

    const renderer2d = new CSS2DRenderer();
    // `pointer-events: none;` 防止 renderer2d 遮挡 3D 模型
    // `overflow: hidden;` 防止 2d 元素渲染超出 renderer2d dom 元素边界出现滚动条
    // 在随后的 inputControl 设置为 `pointer-events: auto;` 以响应鼠标事件
    renderer2d.domElement.style.cssText =
      'position: absolute; top: 0; left: 0;pointer-events: none;overflow: hidden;';
    document.body.appendChild(renderer2d.domElement);
    this.renderer2d = renderer2d;
    this.#resize();

    const aLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(aLight);
    const dLight = new THREE.DirectionalLight(0xffffff, 1);
    dLight.position.set(1, 1, 1);
    this.scene.add(dLight);

    const geo = new THREE.TorusKnotGeometry(1, 0.4, 64, 16);
    const mat = new THREE.MeshLambertMaterial({ color: 0x4d10da });
    const mesh = new THREE.Mesh(geo, mat);
    this.scene.add(mesh);

    const inputControl = document.createElement('div');
    inputControl.style.cssText = 'pointer-events: auto;';
    renderer2d.domElement.appendChild(inputControl);
    const colorInput = document.createElement('input');
    colorInput.type = 'color';
    colorInput.value = '#4D10DA';
    const colorInputEvent = (e) => {
      mat.color.setStyle(e.target.value);
    };
    colorInput.addEventListener('input', colorInputEvent);
    this.eventListeners.push({
      element: colorInput,
      event: 'input',
      callback: colorInputEvent
    });

    const checkInput = document.createElement('input');
    checkInput.type = 'checkbox';
    checkInput.checked = false;
    const checkInputEvent = (e) => {
      mat.wireframe = e.target.checked;
    };
    checkInput.addEventListener('change', checkInputEvent);
    this.eventListeners.push({
      element: checkInput,
      event: 'change',
      callback: checkInputEvent
    });
    checkInput.style.cssText = 'margin-right: 5px;width: 18px;height: 18px;';
    inputControl.appendChild(checkInput);
    inputControl.appendChild(colorInput);

    // dom 的肉身置于 CSS2DRenderer.domElement 中
    // mesh 需要变成 CSS2DObject 后加入到 scene 中
    renderer2d.domElement.appendChild(inputControl);
    const object2d = new CSS2DObject(inputControl);
    object2d.position.set(0, 3, 0);
    this.scene.add(object2d);

    this.#raf();
  }

  #resize() {
    let w = window.innerWidth;
    let h = window.innerHeight;
    this.renderer.setSize(w, h);
    this.renderer2d.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  #step(delta) {
    this.controls.update();
  }

  #render() {
    this.renderer.render(this.scene, this.camera);
    this.renderer2d.render(this.scene, this.camera);
  }

  #raf() {
    this.animationId = requestAnimationFrame(() => {
      const delta = this.clock.getDelta();
      this.#step(delta);
      this.#render();
      this.#raf();
    });
  }

  destroy() {
    this.eventListeners.forEach((listener) => {
      listener.element.removeEventListener(listener.event, listener.callback);
    });
    this.eventListeners = [];
    cancelAnimationFrame(this.animationId);
  }
}

const app = new App();
app.init();
