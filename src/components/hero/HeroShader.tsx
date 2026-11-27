"use client";

import { useEffect, useRef } from "react";

/**
 * Fundo WebGL do hero: fitas de "vidro líquido" neon (ciano à esquerda,
 * iridescente à direita). Leve (um único fragment shader), pausa fora da tela,
 * respeita prefers-reduced-motion e cai para o gradiente CSS sem WebGL.
 */

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

vec3 iri(float x) {
  return 0.5 + 0.5 * cos(6.28318 * (vec3(0.02, 0.36, 0.68) + x));
}

// Tubo de vidro que segue um anel deformado. Retorna cor (rgb) e máscara (a).
vec4 tube(vec2 p, vec2 c, float R, float w, float t, float seed, vec3 core, float iriAmt) {
  vec2 d2 = p - c;
  float ang = atan(d2.y, d2.x);
  float r = length(d2);
  float wob = 0.035 * sin(ang * 2.6 + t * 0.8 + seed) + 0.012 * sin(ang * 6.0 - t * 1.25 + seed * 1.7);
  float ww = w * (0.85 + 0.25 * sin(ang * 1.7 - t * 0.55 + seed * 0.6));
  float d = r - (R + wob);
  float s = d / ww;
  float inside = 1.0 - smoothstep(0.88, 1.0, abs(s));
  float z = sqrt(max(0.0, 1.0 - s * s));
  float rim = pow(1.0 - z, 2.2);
  float spec = exp(-pow((s + 0.36) / 0.08, 2.0)) * 0.9 + exp(-pow((s - 0.62) / 0.04, 2.0)) * 0.55;
  float lines = exp(-pow((s - 0.12) / 0.016, 2.0)) * 0.22 + exp(-pow((s + 0.76) / 0.02, 2.0)) * 0.36;
  vec3 ir = iri(s * 0.55 + ang * 0.4 + t * 0.04 + seed);
  vec3 rimCol = mix(core, ir, iriAmt);
  float sheen = 0.65 + 0.35 * sin(ang * 3.0 + s * 2.0 + t * 0.9 + seed);
  vec3 body = core * (0.1 + 0.42 * pow(z, 1.6) * sheen) + vec3(0.0, 0.015, 0.04);
  vec3 col = body + rimCol * (rim * 1.9 + lines) + mix(vec3(1.0), rimCol, 0.3) * spec * 0.8;
  float outer = max(abs(d) - ww, 0.0);
  vec3 glow = mix(core, rimCol, 0.5) * exp(-outer / 0.04) * 0.42 * (1.0 - inside);
  return vec4(col * inside + glow, inside);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float ax = 0.5 * uRes.x / uRes.y;
  float narrow = smoothstep(0.55, 0.95, ax); // telas estreitas: formas mais afastadas
  float t = uTime;
  vec2 m = uMouse * 0.03;

  vec3 col = vec3(0.010, 0.012, 0.028);
  col += vec3(0.16, 0.18, 0.62) * exp(-pow(length((uv - vec2(0.0, 0.66)) * vec2(0.7, 2.6)), 2.0)) * 0.32;

  vec3 cyan = vec3(0.0, 0.82, 1.0);
  vec3 teal = vec3(0.0, 0.62, 0.78);

  // Escala: em telas estreitas (celular) as formas encolhem e vão para os cantos
  float k = mix(0.55, 1.0, narrow);

  // Esquerda: anel de vidro ciano entrando pelo canto esquerdo
  vec2 cL = vec2(-ax - 0.5 * k, mix(-0.64, -0.3, narrow)) + m;
  vec4 a = tube(uv, cL, 0.95 * k, 0.115 * k, t * 0.32, 0.0, cyan, 0.12);
  col = col * (1.0 - a.a) + a.rgb;
  vec4 a2 = tube(uv, cL + vec2(0.015, 0.0), 0.75 * k, 0.028 * k, t * 0.4, 1.3, cyan, 0.25);
  col = col * (1.0 - a2.a * 0.85) + a2.rgb * 0.9;

  // Direita: fita iridescente descendo pelo canto superior direito
  vec2 cR = vec2(ax + 0.45 * k, mix(0.72, 0.35, narrow)) - m;
  vec4 b = tube(uv, cR, 0.85 * k, 0.13 * k, t * 0.28, 2.1, teal, 0.85);
  col = col * (1.0 - b.a) + b.rgb;
  vec4 b2 = tube(uv, cR + vec2(-0.03, 0.02) * k, 0.66 * k, 0.045 * k, t * 0.36, 3.7, cyan, 0.9);
  col = col * (1.0 - b2.a * 0.9) + b2.rgb;

  // Legibilidade do texto central
  float center = exp(-pow(uv.x / (ax * 0.62), 2.0)) * exp(-pow((uv.y + 0.02) / 0.4, 2.0));
  col *= 1.0 - mix(0.8, 0.62, narrow) * center;

  // Vinheta suave + tone mapping
  col *= 1.0 - 0.28 * pow(length(uv / vec2(ax, 0.62)), 2.2);
  col = 1.0 - exp(-col * 1.6);
  col = pow(col, vec3(0.95));
  col += (hash(gl_FragCoord.xy + t) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn("[HeroShader]", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function HeroShader({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    // Compila o shader só quando o navegador estiver ocioso: não compete com o LCP/hidratação.
    let dispose: (() => void) | null = null;
    let cancelled = false;
    const begin = () => {
      if (!cancelled) dispose = setupShader(canvas);
    };
    const useIdle = typeof window.requestIdleCallback === "function";
    const handle = useIdle ? window.requestIdleCallback(begin, { timeout: 1500 }) : window.setTimeout(begin, 400);
    return () => {
      cancelled = true;
      if (useIdle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      dispose?.();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full opacity-0 transition-opacity duration-[1400ms] ${className}`}
    />
  );
}

function setupShader(canvas: HTMLCanvasElement): (() => void) | null {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;

  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, "uRes");
  const uTime = gl.getUniformLocation(program, "uTime");
  const uMouse = gl.getUniformLocation(program, "uMouse");

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSmall = window.matchMedia("(max-width: 768px)").matches;
  const maxDpr = isSmall ? 1 : 1.5;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform2f(uRes, w, h);
  };

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const onMove = (e: PointerEvent) => {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  let raf = 0;
  let visible = true;
  let running = false;
  const start = performance.now();
  let shown = false;

  const frame = (now: number) => {
    raf = 0;
    resize();
    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;
    gl.uniform1f(uTime, reduced ? 6 : 6 + (now - start) / 1000);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!shown) {
      shown = true;
      canvas.style.opacity = "1";
    }
    if (!reduced && visible && !document.hidden) raf = requestAnimationFrame(frame);
    else running = false;
  };

  const kick = () => {
    if (running || raf) return;
    running = true;
    raf = requestAnimationFrame(frame);
  };

  const io = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    if (visible) kick();
  });
  io.observe(canvas);
  const onVis = () => !document.hidden && kick();
  document.addEventListener("visibilitychange", onVis);
  const ro = new ResizeObserver(() => kick());
  ro.observe(canvas);

  kick();

  return () => {
    if (raf) cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("pointermove", onMove);
    // Não chamamos loseContext(): no StrictMode o efeito remonta no mesmo canvas.
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.deleteBuffer(buffer);
  };
}
