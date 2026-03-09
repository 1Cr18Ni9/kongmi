
uniform vec2 u_resolution;

void main()
{
  vec2 st = gl_FragCoord.xy / u_resolution.xy;
  //gl_FragColor = vec4( st.x / 0.6, st.y / 1.8, (st.x, + st.y) / 1.2, 1.0 );
  csm_DiffuseColor = vec4(vec3(st.x / 0.6, st.y / 1.8, (st.x + st.y) / 1.2), 1.0);
}