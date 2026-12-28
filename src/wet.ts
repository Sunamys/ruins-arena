import * as T from 'three';
/** Paint for light, wind and magic. A plain colored sheet looks like plastic beside the watercolor, so everything that glows, blows or burns is drawn with this: the color pools and thins, the brush leaves dry gaps where it is faint, and a darker line stays where the paint stopped. The mottling sits on the shape itself, so it moves with it. */
export function wet(o: T.MeshBasicMaterialParameters = {}, size = 1): T.MeshBasicMaterial {
  const m = new T.MeshBasicMaterial(o); m.onBeforeCompile = s => {
    s.uniforms.grainSize = { value: size }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWet;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvWet = position;\n#else\nvWet = position * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWet; uniform float grainSize; float wetHash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float wetNoise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec4 a = vec4(wetHash(i), wetHash(i + vec3(1, 0, 0)), wetHash(i + vec3(0, 1, 0)), wetHash(i + vec3(1, 1, 0))), b = vec4(wetHash(i + vec3(0, 0, 1)), wetHash(i + vec3(1, 0, 1)), wetHash(i + vec3(0, 1, 1)), wetHash(i + vec3(1))); a = mix(a, b, f.z); a.xy = mix(a.xy, a.zw, f.y); return mix(a.x, a.y, f.x); }`).replace('#include <opaque_fragment>', `
      vec3 wp = vWet / grainSize; float pool = wetNoise(wp * 0.055) * 0.6 + wetNoise(wp * 0.19 + 7.0) * 0.4, hair = wetNoise(wp * vec3(0.5, 0.16, 0.5) + 31.0), dry = pool * 0.7 + hair * 0.3;
      float was = diffuseColor.a, gone = smoothstep(0.0, 0.26, was * 1.5 + dry - 0.5); diffuseColor.a *= mix(gone, 1.0, smoothstep(0.55, 0.95, was)); float line = smoothstep(0.02, 0.4, gone) * (1.0 - smoothstep(0.4, 1.0, gone));
      outgoingLight *= 0.8 + 0.38 * pool; outgoingLight = mix(outgoingLight, outgoingLight * outgoingLight * vec3(1.02, 0.92, 0.96), 0.55 * line + 0.35 * smoothstep(0.6, 0.38, pool)); outgoingLight = mix(outgoingLight, vec3(1.0, 0.975, 0.9), 0.3 * smoothstep(0.62, 0.8, dry));
      #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'wet'; return m;
}
