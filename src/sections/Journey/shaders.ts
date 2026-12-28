export const planetVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  varying vec3 vObj;
  void main() {
    vUv = uv;
    vObj = normalize(position);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vec4 world = modelMatrix * vec4(position, 1.0);
    vPosW = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

export const planetFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uSun;
  uniform vec3 uShade;
  uniform float uGain;
  varying vec2 vUv;
  varying vec3 vNormalW;
  void main() {
    vec3 tex = texture2D(uMap, vUv).rgb;
    float light = dot(normalize(vNormalW), uSun);
    float day = smoothstep(-0.12, 0.9, light);
    vec3 color = tex * (uShade + day * uGain);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`

export const earthFragment = /* glsl */ `
  uniform sampler2D uDay;
  uniform sampler2D uNight;
  uniform sampler2D uClouds;
  uniform vec3 uSun;
  uniform vec3 uMarker;
  uniform vec3 uMarkerColor;
  uniform float uMarkerOn;
  uniform float uGrid;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  varying vec3 vObj;

  float gridLine(float coord, float stepSize, float px) {
    float d = abs(fract(coord / stepSize - 0.5) - 0.5) * stepSize;
    float w = fwidth(coord) * px;
    return 1.0 - smoothstep(w * 0.5, w * 1.5, d);
  }

  void main() {
    vec3 n = normalize(vNormalW);
    vec3 view = normalize(cameraPosition - vPosW);
    float light = dot(n, uSun);
    float day = smoothstep(-0.1, 0.35, light);

    vec3 surface = texture2D(uDay, vUv).rgb;
    surface = pow(surface, vec3(1.12)) * 1.6;
    surface = surface / (1.0 + 0.32 * surface);
    float ocean = smoothstep(0.0, 0.06, surface.b - surface.r * 1.05);
    vec3 halfway = normalize(uSun + view);
    float spec = pow(max(dot(n, halfway), 0.0), 60.0) * ocean * 0.22;

    float cloud = texture2D(uClouds, vec2(vUv.x - uTime * 0.0006, vUv.y)).r;
    cloud = smoothstep(0.08, 0.85, cloud);

    vec3 lit = surface * (0.12 + 1.05 * max(light, 0.0)) + spec;
    lit = mix(lit, vec3(1.0) * (0.1 + max(light, 0.0)), cloud * 0.85);

    vec3 lights = texture2D(uNight, vUv).rgb;
    float glow = smoothstep(0.02, 0.45, max(lights.r, lights.g));
    vec3 night = vec3(0.006, 0.014, 0.045) + surface * 0.045 + lights * 0.5 + vec3(1.0, 0.72, 0.36) * glow * 1.5;
    night = mix(night, night * 0.55, cloud * 0.6);
    vec3 color = mix(night, lit, day);

    // Coordinate system: parallels and meridians every 15 degrees.
    float lon = vUv.x * 360.0;
    float lat = vUv.y * 180.0;
    float polar = smoothstep(4.0, 16.0, min(lat, 180.0 - lat));
    float lines = max(gridLine(lon, 15.0, 1.0) * polar, gridLine(lat, 15.0, 1.0));
    color = mix(color, vec3(0.75, 0.88, 1.0), lines * uGrid);

    float rim = pow(1.0 - max(dot(n, view), 0.0), 3.0);
    color += vec3(0.16, 0.42, 1.0) * rim * (0.18 + 1.1 * smoothstep(-0.25, 0.6, light));

    // Beacon: a steady dot with one slow ring.
    float dist = acos(clamp(dot(normalize(vObj), uMarker), -1.0, 1.0));
    float aa = fwidth(dist);
    float dot0 = 1.0 - smoothstep(0.008, 0.008 + aa * 1.5, dist);
    float phase = fract(uTime * 0.35);
    float radius = 0.012 + phase * 0.06;
    float ring = (1.0 - smoothstep(aa, aa * 2.5, abs(dist - radius))) * (1.0 - phase);
    color = mix(color, uMarkerColor, max(dot0, ring) * uMarkerOn);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`

export const glowFragment = /* glsl */ `
  uniform vec3 uSun;
  uniform vec3 uColor;
  uniform float uEdge;
  uniform float uStrength;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  void main() {
    vec3 n = normalize(vNormalW);
    vec3 view = normalize(cameraPosition - vPosW);
    float depth = clamp(-dot(n, view) / uEdge, 0.0, 1.0);
    float sun = 0.25 + 0.75 * smoothstep(-0.35, 0.6, dot(n, uSun));
    gl_FragColor = vec4(uColor, pow(depth, 3.2) * sun * uStrength);
    #include <colorspace_fragment>
  }
`

export const ringFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uSun;
  uniform vec3 uCenter;
  uniform float uInner;
  uniform float uOuter;
  uniform float uRadius;
  varying vec3 vPosW;
  void main() {
    vec3 rel = vPosW - uCenter;
    float r = (length(rel) - uInner) / (uOuter - uInner);
    vec4 tex = texture2D(uMap, vec2(clamp(r, 0.0, 1.0), 0.5));
    float along = dot(rel, uSun);
    float off = length(rel - uSun * along);
    float shadow = along < 0.0 ? smoothstep(uRadius * 0.92, uRadius * 1.04, off) : 1.0;
    gl_FragColor = vec4(tex.rgb * mix(0.12, 1.15, shadow), tex.a);
    #include <colorspace_fragment>
  }
`

export const starVertex = /* glsl */ `
  attribute float aSize;
  uniform float uTravel;
  uniform float uDepth;
  uniform float uScale;
  varying float vAlpha;
  void main() {
    float z = mod(position.z + uTravel, uDepth);
    vec4 view = vec4(position.xy, -z, 1.0);
    vAlpha = smoothstep(0.0, uDepth * 0.12, z) * (1.0 - smoothstep(uDepth * 0.7, uDepth, z));
    gl_Position = projectionMatrix * view;
    gl_Position.z = gl_Position.w * 0.999999; // always behind the planets
    gl_PointSize = clamp(aSize * uScale * (uDepth * 0.45 / max(z, 1.0)), 1.0, 5.0 * uScale);
  }
`

export const starFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(uColor, (1.0 - smoothstep(0.25, 0.5, d)) * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`
