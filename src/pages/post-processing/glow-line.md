下面直接给你一个可用的 `GlowLinePass` 类。

设计目标很简单：

- 只对你指定的 `THREE.Line / THREE.LineSegments / Line2` 对象做 glow
- 作为自定义 `Pass` 挂到 `EffectComposer` 链里
- 内部流程是
  1）只渲染目标线到一张离屏纹理
  2）做横向/纵向 blur
  3）把 glow 叠加回 `readBuffer`

`Pass` 的职责就是在 `render(renderer, writeBuffer, readBuffer, ...)` 里读取前一阶段结果并输出当前阶段结果；`EffectComposer` 会按顺序执行 pass，并管理 read/write buffer。([threejs.org](https://threejs.org/docs/pages/Pass.html) ([Three.js][1]); [threejs.org](https://threejs.org/docs/pages/EffectComposer.html) ([Three.js][2]))

---

```js
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const _black = new THREE.Color(0x000000);

const ExtractVertexShader = /* glsl */ `
	varying vec2 vUv;

	void main() {
		vUv = uv;
		gl_Position = vec4( position.xy, 0.0, 1.0 );
	}
`;

const BlurFragmentShader = /* glsl */ `
	uniform sampler2D tDiffuse;
	uniform vec2 uTexel;
	uniform vec2 uDirection;
	uniform float uRadius;
	varying vec2 vUv;

	void main() {
		// 5-tap Gaussian-ish blur
		vec2 dir = uTexel * uDirection * uRadius;

		vec4 color = vec4(0.0);
		color += texture2D( tDiffuse, vUv - dir * 2.0 ) * 0.1216216;
		color += texture2D( tDiffuse, vUv - dir * 1.0 ) * 0.2332432;
		color += texture2D( tDiffuse, vUv )             * 0.2902703;
		color += texture2D( tDiffuse, vUv + dir * 1.0 ) * 0.2332432;
		color += texture2D( tDiffuse, vUv + dir * 2.0 ) * 0.1216216;

		gl_FragColor = color;
	}
`;

const CompositeFragmentShader = /* glsl */ `
	uniform sampler2D tScene;
	uniform sampler2D tGlow;
	uniform float uIntensity;
	uniform vec3 uTint;
	varying vec2 vUv;

	void main() {
		vec4 base = texture2D( tScene, vUv );
		vec4 glow = texture2D( tGlow, vUv );

		vec3 finalColor = base.rgb + glow.rgb * uTint * uIntensity;
		gl_FragColor = vec4( finalColor, base.a );
	}
`;

export class GlowLinePass extends Pass {
  constructor(
    scene,
    camera,
    { objects = [], strength = 1.5, radius = 1.0, downSample = 2, tint = 0xffffff } = {}
  ) {
    super();

    this.scene = scene;
    this.camera = camera;

    this.selected = new Set(objects);

    this.strength = strength;
    this.radius = radius;
    this.downSample = Math.max(1, downSample);
    this.tint = new THREE.Color(tint);

    this.clear = false;
    this.needsSwap = true;

    this._width = 1;
    this._height = 1;

    this._oldVisibility = [];
    this._tmpColor = new THREE.Color();

    this.maskRT = new THREE.WebGLRenderTarget(1, 1, {
      depthBuffer: true,
      stencilBuffer: false,
      type: THREE.HalfFloatType
    });

    this.blurRT1 = new THREE.WebGLRenderTarget(1, 1, {
      depthBuffer: false,
      stencilBuffer: false,
      type: THREE.HalfFloatType
    });

    this.blurRT2 = new THREE.WebGLRenderTarget(1, 1, {
      depthBuffer: false,
      stencilBuffer: false,
      type: THREE.HalfFloatType
    });

    this.blurMaterial = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
        uTexel: { value: new THREE.Vector2(1, 1) },
        uDirection: { value: new THREE.Vector2(1, 0) },
        uRadius: { value: this.radius }
      },
      vertexShader: ExtractVertexShader,
      fragmentShader: BlurFragmentShader,
      depthTest: false,
      depthWrite: false
    });

    this.compositeMaterial = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: null },
        tGlow: { value: this.blurRT2.texture },
        uIntensity: { value: this.strength },
        uTint: { value: this.tint.clone() }
      },
      vertexShader: ExtractVertexShader,
      fragmentShader: CompositeFragmentShader,
      depthTest: false,
      depthWrite: false
    });

    this.fsQuad = new FullScreenQuad(null);

    this._restoreClearColor = new THREE.Color();
  }

  setObjects(objects) {
    this.selected.clear();
    for (const obj of objects) this.selected.add(obj);
    return this;
  }

  add(object) {
    this.selected.add(object);
    return this;
  }

  remove(object) {
    this.selected.delete(object);
    return this;
  }

  clearSelection() {
    this.selected.clear();
    return this;
  }

  setStrength(v) {
    this.strength = v;
    this.compositeMaterial.uniforms.uIntensity.value = v;
    return this;
  }

  setRadius(v) {
    this.radius = v;
    this.blurMaterial.uniforms.uRadius.value = v;
    return this;
  }

  setTint(color) {
    this.tint.set(color);
    this.compositeMaterial.uniforms.uTint.value.copy(this.tint);
    return this;
  }

  setSize(width, height) {
    this._width = width;
    this._height = height;

    const w = Math.max(1, Math.floor(width / this.downSample));
    const h = Math.max(1, Math.floor(height / this.downSample));

    this.maskRT.setSize(w, h);
    this.blurRT1.setSize(w, h);
    this.blurRT2.setSize(w, h);

    this.blurMaterial.uniforms.uTexel.value.set(1 / w, 1 / h);
  }

  dispose() {
    this.maskRT.dispose();
    this.blurRT1.dispose();
    this.blurRT2.dispose();
    this.blurMaterial.dispose();
    this.compositeMaterial.dispose();
    this.fsQuad.dispose();
  }

  _hideUnselected() {
    this._oldVisibility.length = 0;

    this.scene.traverse((obj) => {
      if (!obj.isObject3D) return;

      this._oldVisibility.push([obj, obj.visible]);

      // 只保留被选中的对象及其后代
      let visible = false;
      for (const selected of this.selected) {
        if (
          obj === selected ||
          selected.children.includes(obj) ||
          this._isDescendantOf(obj, selected)
        ) {
          visible = true;
          break;
        }
      }

      obj.visible = visible;
    });
  }

  _restoreVisibility() {
    for (let i = 0; i < this._oldVisibility.length; i++) {
      const [obj, visible] = this._oldVisibility[i];
      obj.visible = visible;
    }
  }

  _isDescendantOf(obj, parent) {
    let p = obj.parent;
    while (p) {
      if (p === parent) return true;
      p = p.parent;
    }
    return false;
  }

  render(renderer, writeBuffer, readBuffer /*, deltaTime, maskActive */) {
    // 没有选中对象时，直接透传
    if (this.selected.size === 0) {
      this.fsQuad.material = this.compositeMaterial;
      this.compositeMaterial.uniforms.tScene.value = readBuffer.texture;
      this.compositeMaterial.uniforms.tGlow.value = this.maskRT.texture;
      this.compositeMaterial.uniforms.uIntensity.value = 0.0;

      renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
      if (this.clear) renderer.clear();
      this.fsQuad.render(renderer);

      this.compositeMaterial.uniforms.uIntensity.value = this.strength;
      return;
    }

    // 1) 只渲染 glow line 到 maskRT
    this._hideUnselected();

    const oldAutoClear = renderer.autoClear;
    const oldClearAlpha = renderer.getClearAlpha();
    renderer.getClearColor(this._restoreClearColor);

    renderer.autoClear = true;
    renderer.setRenderTarget(this.maskRT);
    renderer.setClearColor(_black, 0);
    renderer.clear(true, true, true);
    renderer.render(this.scene, this.camera);

    renderer.setClearColor(this._restoreClearColor, oldClearAlpha);
    renderer.autoClear = oldAutoClear;

    this._restoreVisibility();

    // 2) blur X
    this.fsQuad.material = this.blurMaterial;
    this.blurMaterial.uniforms.tDiffuse.value = this.maskRT.texture;
    this.blurMaterial.uniforms.uDirection.value.set(1, 0);

    renderer.setRenderTarget(this.blurRT1);
    renderer.clear();
    this.fsQuad.render(renderer);

    // 3) blur Y
    this.blurMaterial.uniforms.tDiffuse.value = this.blurRT1.texture;
    this.blurMaterial.uniforms.uDirection.value.set(0, 1);

    renderer.setRenderTarget(this.blurRT2);
    renderer.clear();
    this.fsQuad.render(renderer);

    // 4) composite 回主画面
    this.fsQuad.material = this.compositeMaterial;
    this.compositeMaterial.uniforms.tScene.value = readBuffer.texture;
    this.compositeMaterial.uniforms.tGlow.value = this.blurRT2.texture;
    this.compositeMaterial.uniforms.uIntensity.value = this.strength;
    this.compositeMaterial.uniforms.uTint.value.copy(this.tint);

    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    if (this.clear) renderer.clear();
    this.fsQuad.render(renderer);
  }
}
```

---

### 用法约定

你只需要这样理解它：

```js
const glowPass = new GlowLinePass(scene, camera, {
  objects: [line1, line2],
  strength: 2.0,
  radius: 1.25,
  downSample: 2,
  tint: 0x66ccff
});

composer.addPass(glowPass);
```

### 这个类的特点

- `objects` 里放你想发光的线对象
- `strength` 控制 glow 强度
- `radius` 控制 blur 半径
- `downSample` 越大越省性能，但更糊
- `tint` 控制 glow 颜色

### 适用范围

这个版本适合做：

- `THREE.Line`
- `THREE.LineSegments`
- `Line2 / LineSegments2`

只要它们本身能正常被 renderer 渲染，这个 pass 就能工作。

### 这版故意没做的东西

为了保持类本身干净，我没有塞这些工程细节：

- 多层 mip bloom
- HDR threshold
- layers 选择
- override material 提亮
- 复杂透明排序处理

如果你下一步想要更像 UnrealBloom 的版本，我可以继续把这个类升级成：
**“只对线做阈值提取 + 多级 blur + bloom composite”**。

[1]: https://threejs.org/docs/pages/Pass.html 'Pass - Three.js Docs'
[2]: https://threejs.org/docs/pages/EffectComposer.html 'EffectComposer - Three.js Docs'
