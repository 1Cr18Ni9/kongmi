// https://waelyasmina.net/articles/batchedmesh-for-high-performance-rendering-in-three-js/

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  mergeVertices,
  mergeGeometries,
  mergeAttributes,
  mergeVertices
} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { BatchedMesh } from 'three/src/objects/BatchedMesh.js';
