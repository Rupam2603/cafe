// Liquid (coffee/milk layers) shader
export const liquidVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vPosition;
  varying vec3 vNormal;

  void main() {
    vUv = uv;
    vPosition = position;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const liquidFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uTopColor;
  uniform vec3 uBottomColor;
  uniform float uFoamLine;
  uniform float uOpacity;
  uniform float uFillLevel; // 0.0 = empty, 1.0 = full

  varying vec2 vUv;
  varying vec3 vPosition;
  varying vec3 vNormal;

  // Simple noise for foam detail
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0,0)), hash(i + vec2(1,0)), f.x),
      mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x),
      f.y
    );
  }

  void main() {
    // Vertical gradient based on fill level
    float yNorm = (vUv.y - (1.0 - uFillLevel)) / max(uFillLevel, 0.001);
    yNorm = clamp(yNorm, 0.0, 1.0);

    // Oscillating surface line
    float surface = uFillLevel - 0.02 + sin(uTime * 1.2 + vUv.x * 8.0) * 0.005;
    float distToSurface = vUv.y - surface;

    // Layer blend
    vec3 color = mix(uBottomColor, uTopColor, yNorm * 0.8);

    // Foam band at surface
    float foamNoise = noise(vUv * 18.0 + vec2(uTime * 0.3, 0.0));
    float foam = smoothstep(0.0, 0.015, abs(distToSurface)) * (1.0 - foamNoise * 0.4);
    color = mix(vec3(0.98, 0.96, 0.90), color, foam);

    // Rim fresnel
    float fresnel = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 2.5);
    color += fresnel * 0.12 * uTopColor;

    // Clip above fill level
    float alpha = step(vUv.y, surface + 0.012) * uOpacity;
    
    gl_FragColor = vec4(color, alpha);
  }
`;

// Steam / wisp particle shader  
export const steamVertexShader = /* glsl */ `
  attribute float aOffset;
  attribute float aSpeed;
  attribute float aSize;

  uniform float uTime;
  uniform float uProgress;

  varying float vAlpha;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    float t = mod((uTime * aSpeed + aOffset), 1.0);

    // Rise and drift
    vec3 pos = position;
    pos.y += t * 1.8;
    pos.x += sin(t * 3.14159 * 2.0 + aOffset * 6.28) * 0.12;
    pos.z += cos(t * 2.5 + aOffset * 4.0) * 0.08;

    // Scale up then fade
    float scale = aSize * (1.0 - t * 0.6) * smoothstep(0.0, 0.1, t);
    vAlpha = smoothstep(1.0, 0.3, t) * uProgress * 0.7;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = scale * (300.0 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const steamFragmentShader = /* glsl */ `
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float r = dot(uv, uv);
    if (r > 0.25) discard;

    float alpha = (1.0 - r * 4.0) * vAlpha;
    gl_FragColor = vec4(0.95, 0.93, 0.92, alpha);
  }
`;

// Latte art surface shader
export const latteArtVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const latteArtFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uReveal; // 0 = fresh pour, 1 = fully revealed

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float smoothNoise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
               mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float dist = length(centered);
    float angle = atan(centered.y, centered.x);

    // Rosette / tulip pattern
    float petals = abs(sin(angle * 4.0 + uTime * 0.1));
    float rosette = smoothstep(0.42, 0.38, dist + petals * 0.08);

    // Inner heart shape
    float heart = smoothstep(0.18, 0.12, dist + sin(angle * 2.0 + 3.14159) * 0.06);

    // Foam base
    float foamNoise = smoothNoise(vUv * 14.0) * 0.4 + 0.6;
    
    vec3 espresso = vec3(0.22, 0.12, 0.06);
    vec3 milk = vec3(0.97, 0.94, 0.88) * foamNoise;
    
    vec3 color = mix(espresso, milk, rosette * uReveal);
    color = mix(color, milk * 1.1, heart * uReveal);

    // Circular boundary
    float circle = smoothstep(0.5, 0.46, dist);
    gl_FragColor = vec4(color, circle);
  }
`;

// Caustics / window light shader
export const causticsVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vPosition;

  void main() {
    vUv = uv;
    vPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const causticsFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;

  varying vec2 vUv;

  float tri(float x) { return abs(fract(x) - 0.5) * 2.0; }

  float caustic(vec2 uv, float time) {
    uv *= 4.0;
    float v = 0.0;
    v += tri(uv.x + time * 0.4 + tri(uv.y + sin(time * 0.3)));
    v += tri(uv.y * 1.3 - time * 0.3 + tri(uv.x + cos(time * 0.4)));
    return pow(max(0.0, 1.0 - v * 0.5), 2.5);
  }

  void main() {
    float c = caustic(vUv, uTime);
    vec3 color = uColor * (0.3 + c * 0.7);
    gl_FragColor = vec4(color, c * 0.35);
  }
`;
