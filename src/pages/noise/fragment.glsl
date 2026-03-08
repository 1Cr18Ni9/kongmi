#define PI 3.1415926535897932384626433832795

varying vec2 vUv;
uniform float uTime;
uniform float uNoiseScale1;
uniform float uNoiseScale2;
uniform float uNoiseThreshold1;
uniform float uNoiseThreshold2;
uniform sampler2D uPicA;
uniform sampler2D uPicB;

float rect(vec2 pt, vec2 center, vec2 size) {
    vec2 h = size / 2.0;
    vec2 p = pt - center;
    return step( -h.x, p.x) * step(p.x, h.x) * step( -h.y, p.y) * step(p.y, h.y);
}

float smoothRect(vec2 pt, vec2 center, vec2 size, float pad) {
    vec2 h = size / 2.0;
    vec2 p = pt - center;
    return smoothstep( -h.x, -h.x + pad, p.x) *  smoothstep(h.x, h.x - pad, p.x) *  smoothstep(-h.y, -h.y + pad, p.y) *  smoothstep(h.y, h.y - pad, p.y);
}

float rectAnchor(vec2 pt, vec2 center, vec2 anchor,vec2 size) {
    vec2 h = size / 2.0;
    vec2 p = pt - center - anchor * h;
    return step( -h.x, p.x) * step(p.x, h.x) * step( -h.y, p.y) * step(p.y, h.y);
}

float circle (vec2 pt, vec2 center, float r, float width) {
    float min = r - width / 2.0;
    float max = r + width / 2.0;
    float d = length(pt - center);
    return step(min, d) * step(d,max);
}

float line(vec2 pt, vec2 p1, vec2 p2, float width) {
    //dot(pa, ba) / dot(ba, ba)
    vec2 pa = pt - p1;
    vec2 ba = p2 - p1;
    float t = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    vec2 p = p1 + t * ba;
    float d = length(pt - p);
    return step(d, width / 2.0);
}

float lineRaw(float a, float b, float width) {
    float d = abs(a - b);
    float h = width / 2.0;
    return step(d, h);
}

float brick(vec2 pt, float width) {
    float horizontal = step(abs(pt.y - 0.5), width / 2.0);
    float vertical = step(abs(pt.x - 0.5), width / 2.0) * step(0.5, pt.y);
    float leftSide = step(pt.x, width / 2.0) * step(0.0, pt.x) * step(pt.y, 0.5);
    float rightSide = step(1.0 - width / 2.0, pt.x) * step(pt.x, 1.0) * step(pt.y, 0.5);
    float bottomSide = step(0.0, pt.y) * step(pt.y, width );
    return clamp(horizontal + vertical + leftSide + rightSide + bottomSide, 0.0, 1.0);
}

mat2 rotate2d(float r) {
    float s = sin(r);
    float c = cos(r);
    return mat2(c, -s, s, c);
}

// 2D Random
float random (vec2 st) {
    return fract(sin(dot(st, vec2(12.9898,78.233)))
                 * 43758.5453123);
}

// 2D Noise based on Morgan McGuire @morgan3d
// https://www.shadertoy.com/view/4dS3Wd
float noise (vec2 st) {
    vec2 i = floor(st);
    vec2 f = fract(st);

    // Four corners in 2D of a tile
    float a = random(i);
    float b = random(i + vec2(1.0, 0.0));
    float c = random(i + vec2(0.0, 1.0));
    float d = random(i + vec2(1.0, 1.0));

    // Smooth Interpolation

    // Cubic Hermine Curve.  Same as SmoothStep()
    vec2 u = f*f*(3.0-2.0*f);
    // u = smoothstep(0.,1.,f);

    // Mix 4 coorners percentages
    return mix(a, b, u.x) +
            (c - a)* u.y * (1.0 - u.x) +
            (d - b) * u.x * u.y;
}

float remap(float value, float min, float max, float newMin, float newMax) {
    return newMin + (value - min) * (newMax - newMin) / (max - min);
}

void main() {
    vec3 c1 = vec3(1.0,0.0,0.0);
    vec3 c2 = vec3(0.0,1.0,0.0);

    vec2 st = vUv;

    // Scale the coordinate system to see
    // some noise in action
    vec2 pos1 = vec2(st * uNoiseScale1) - uTime;
    vec2 pos2 = vec2(st * uNoiseScale2) + uTime;

    // Use the noise function
    float n1 = noise(pos1);
    float n2 = noise(pos2);
    // float n = clamp(0.0, 1.0, n1 + n2);
    float noiseDomain = uNoiseScale1 + uNoiseScale2;
    float k = remap(n1 + n2, 0.0, 2.0, 0.0, 1.0);
    float n = smoothstep(uNoiseThreshold1, uNoiseThreshold2, k);
    // vec3 color = mix(c1, c2, n);
    vec4 color = mix(texture2D(uPicA, st), texture2D(uPicB, st), n);

    gl_FragColor = vec4(color.rgb, 1.0);
}