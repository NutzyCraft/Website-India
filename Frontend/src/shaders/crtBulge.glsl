// CRT Barrel Bulge, RGB Chromatic Aberration, Phosphor Dot Mask, Scanlines & Tube Interference
precision highp float;

uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
uniform float uInterference; // 0.0 at rest -> 1.0 during fast scroll
uniform float uReducedMotion;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

vec2 barrelDistort(vec2 uv, float k) {
  vec2 centered = uv * 2.0 - 1.0;
  float r2 = dot(centered, centered);
  centered *= 1.0 + k * r2 + (k * 0.45) * r2 * r2;
  return centered * 0.5 + 0.5;
}

void main() {
  vec2 uv = barrelDistort(vUv, 0.085);

  // Outside rounded CRT glass bounds -> pitch-black bezel
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  // Horizontal sync jitter triggered during high-velocity scroll
  float motionScale = 1.0 - uReducedMotion;
  float jitter = 0.0;
  if (uInterference > 0.01 && motionScale > 0.5) {
    float band = floor(uv.y * 120.0);
    float n = hash(vec2(band, floor(uTime * 36.0)));
    jitter = (n - 0.5) * 0.008 * uInterference;
  }
  vec2 sampleUv = clamp(uv + vec2(jitter, 0.0), 0.001, 0.999);

  // Radial RGB chromatic aberration strongest at corners
  vec2 radial = (sampleUv - 0.5) * 2.0;
  float edgeAmt = dot(radial, radial);
  vec2 chromaOffset = radial * (0.0016 + 0.0024 * edgeAmt + 0.003 * uInterference);

  float r = texture2D(uTexture, clamp(sampleUv + chromaOffset, 0.0, 1.0)).r;
  float g = texture2D(uTexture, sampleUv).g;
  float b = texture2D(uTexture, clamp(sampleUv - chromaOffset, 0.0, 1.0)).b;
  vec3 color = vec3(r, g, b);

  // Horizontal scanlines (2.5px pitch)
  float scan = sin(gl_FragCoord.y * 2.513) * 0.5 + 0.5;
  color *= 0.91 + 0.09 * scan;

  // Phosphor RGB aperture triad mask
  float triad = mod(gl_FragCoord.x, 3.0);
  vec3 mask = vec3(
    triad < 1.0 ? 1.04 : 0.95,
    (triad >= 1.0 && triad < 2.0) ? 1.04 : 0.95,
    triad >= 2.0 ? 1.04 : 0.95
  );
  color *= mask;

  // Slow rolling luminance refresh bar (~7s cycle)
  if (motionScale > 0.5) {
    float barY = fract(uTime * 0.14);
    float barDist = abs(uv.y - barY);
    float refreshGlow = smoothstep(0.08, 0.0, barDist) * 0.065;
    color += vec3(refreshGlow * 0.85, refreshGlow * 0.92, refreshGlow);
  }

  // Scroll-triggered analog snow / static interference
  if (uInterference > 0.01 && motionScale > 0.5) {
    float snow = hash(gl_FragCoord.xy * 0.5 + vec2(uTime * 173.0, uTime * 91.0));
    color += (snow - 0.5) * 0.16 * uInterference;
  }

  // Static diagonal upper-right studio glass glare
  float glare = smoothstep(0.32, 0.98, uv.x * 0.65 + (1.0 - uv.y) * 0.45);
  color += vec3(0.045) * glare * smoothstep(0.95, 0.25, abs((uv.x - 0.72) - (1.0 - uv.y - 0.22)));

  // Curved glass corner vignette
  float vignette = smoothstep(1.38, 0.42, length(radial * vec2(0.92, 0.98)));
  color *= mix(0.45, 1.0, vignette);

  gl_FragColor = vec4(color, 1.0);
}
