uniform float u_time;

void main() {
  vec3 newPosition = position * sin(u_time);
  csm_Position = newPosition;

  //gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}