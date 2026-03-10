// colorWrite 与 renderOrder 关系演示

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

class App {
  #renderer = null;
  #scene = null;
  #camera = null;
  #controls = null;
  #clock = null;

  constructor() {
    window.addEventListener('resize', () => this.#resize());
  }

  initialise() {
    this.#renderer = new THREE.WebGLRenderer({
      antialias: true,
      pixelRatio: window.devicePixelRatio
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
    this.#camera.position.set(0, 4, 14);
    this.#clock = new THREE.Clock();
    this.#controls = new OrbitControls(this.#camera, this.#renderer.domElement);
    this.#controls.enableDamping = true;
    this.#controls.dampingFactor = 0.05;

    const gridHelper = new THREE.GridHelper(12, 12);
    this.#scene.add(gridHelper);
    const dLight = new THREE.DirectionalLight(0xffffff, 1);
    dLight.position.set(0, 3, 3);
    this.#scene.add(dLight);

    // 场景 1：正常渲染顺序
    this.#createScene1();

    // 场景 2：colorWrite = false 的渲染顺序影响
    this.#createScene2();

    // 场景 3：renderOrder 的作用
    this.#createScene3();

    this.#resize();
    this.#raf();
  }

  #createScene1() {
    // 正常渲染顺序演示
    const boxGeometry = new THREE.BoxGeometry(2, 2);
    
    // 红色盒子（前面）
    const redBox = new THREE.Mesh(
      boxGeometry,
      new THREE.MeshBasicMaterial({ color: 0xff0000 })
    );
    redBox.position.set(-4, 1, 0);
    this.#scene.add(redBox);

    // 蓝色盒子（后面）
    const blueBox = new THREE.Mesh(
      boxGeometry,
      new THREE.MeshBasicMaterial({ color: 0x0000ff })
    );
    blueBox.position.set(-4, 1, -1);
    this.#scene.add(blueBox);
  }

  #createScene2() {
    // colorWrite = false 的渲染顺序影响
    const boxGeometry = new THREE.BoxGeometry(2, 2);
    
    // 绿色盒子（后面）
    const greenBox = new THREE.Mesh(
      boxGeometry,
      new THREE.MeshBasicMaterial({ color: 0x00ff00 })
    );
    greenBox.position.set(0, 1, -1);
    this.#scene.add(greenBox);

    // 黄色遮罩（前面，colorWrite = false）
    const yellowMask = new THREE.Mesh(
      boxGeometry,
      new THREE.MeshBasicMaterial({ 
        color: 0xffff00,
        colorWrite: false,  // 不写入颜色，但参与深度测试
        depthWrite: true    // 写入深度
      })
    );
    yellowMask.position.set(0, 1, 0);
    this.#scene.add(yellowMask);

    // 紫色盒子（最前面）
    const purpleBox = new THREE.Mesh(
      boxGeometry,
      new THREE.MeshBasicMaterial({ color: 0x8800ff })
    );
    purpleBox.position.set(0, 1, 1);
    this.#scene.add(purpleBox);
  }

  #createScene3() {
    // renderOrder 的作用
    const boxGeometry = new THREE.BoxGeometry(2, 2);
    
    // 橙色盒子（物理位置在后面，但 renderOrder = 1，最后渲染）
    const orangeBox = new THREE.Mesh(
      boxGeometry,
      new THREE.MeshBasicMaterial({ color: 0xff8800 })
    );
    orangeBox.position.set(4, 1, -1);
    orangeBox.renderOrder = 1;  // 最后渲染
    this.#scene.add(orangeBox);

    // 青色盒子（物理位置在前面，但 renderOrder = 0，先渲染）
    const cyanBox = new THREE.Mesh(
      boxGeometry,
      new THREE.MeshBasicMaterial({ color: 0x00ffff })
    );
    cyanBox.position.set(4, 1, 0);
    cyanBox.renderOrder = 0;  // 先渲染
    this.#scene.add(cyanBox);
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
    this.#render();
  }

  #render() {
    this.#renderer.render(this.#scene, this.#camera);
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
app.initialise();
