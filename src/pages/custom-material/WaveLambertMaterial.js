import * as THREE from 'three';

class WaveLambertMaterial extends THREE.MeshLambertMaterial {
  constructor(params = {}) {
    super(params);

    this._shader = null;

    this.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = { value: 0.0 };

      // --- Vertex ---
      shader.vertexShader = shader.vertexShader.replace(
        `#include <common>`,
        `
        #include <common>
        varying vec3 vDisplacedWorldPos;
        uniform float uTime;
        `
      );
      shader.vertexShader = shader.vertexShader.replace(
        `#include <begin_vertex>`,
        `
        #include <begin_vertex>
        transformed.z += sin(position.x * 5.0 + uTime) * 0.2;
        `
      );
      shader.vertexShader = shader.vertexShader.replace(
        `#include <project_vertex>`,
        `
        #include <project_vertex>
        vDisplacedWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        `
      );

      // --- Fragment：叠加自发光 rim light ---
      shader.fragmentShader = shader.fragmentShader.replace(
        `#include <common>`,
        `
        #include <common>
        varying vec3 vDisplacedWorldPos;
        `
      );

      shader.fragmentShader = shader.fragmentShader.replace(
        `#include <normal_fragment_begin>`,
        `
        // 用形变后的世界坐标，通过屏幕空间导数重建法线
        vec3 fdx = dFdx(vDisplacedWorldPos);
        vec3 fdy = dFdy(vDisplacedWorldPos);
        vec3 normal = normalize(cross(fdx, fdy));

        // Three.js 后续光照代码依赖 normal 这个变量名，直接赋值即可
        // 如果是背面，需要翻转法线（等同于原始 chunk 的行为）
        #ifdef DOUBLE_SIDED
          normal = normal * (float(gl_FrontFacing) * 2.0 - 1.0);
        #endif
        #ifdef FLIP_SIDED
          normal = -normal;
        #endif
        `
      );

      this._shader = shader;
    };
  }

  // 对外暴露 tick 方法
  tick(delta) {
    if (this._shader) {
      this._shader.uniforms.uTime.value += delta;
    }
  }

  // 确保同参数时返回不同 cache key（可选）
  customProgramCacheKey() {
    return 'WaveLambertMaterial';
  }
}

export { WaveLambertMaterial };
