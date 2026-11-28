'use client'

import { useEffect, useRef } from 'react'

type Props = {
  // 0..1 — overall intensity/opacity multiplier, can be scroll-driven by the parent.
  intensity?: number
  // particle count baseline (scaled down on small screens by area)
  count?: number
  className?: string
}

type P = { x: number; y: number; vx: number; vy: number; r: number; a: number }

// Crimson particle field — drifting dots with faint links, slow galaxy swirl.
// Rendering runs on the GPU via WebGL (dots as gl.POINTS, links as gl.LINES,
// batched into one buffer upload per frame). Falls back to canvas-2D if WebGL
// is unavailable. Honours prefers-reduced-motion (static field) and throttles
// to 30fps. Full density + links render on every device — no mobile clamp.
export default function Particles({ intensity = 1, count = 70, className = '' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const intensityRef = useRef(intensity)
  intensityRef.current = intensity

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

    let w = 0
    let h = 0
    // decorative layer: 1.5x is visually identical for soft dots but nearly
    // halves the full-screen fill cost on 2-3x phone displays
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let raf = 0
    let particles: P[] = []

    const LINK = 145
    // angular velocity of the whole field (radians/frame) — slow galaxy rotation
    const OMEGA = 0.0016
    // 30fps is indistinguishable for slow-drifting dots and halves the constant
    // main-thread cost of this always-on background
    const FRAME_MS = 1000 / 30
    let last = 0

    // crimson palette (0..1), identical to the canvas-2D colours it replaces
    const DR = 252 / 255, DG = 135 / 255, DB = 135 / 255 // dots  rgba(252,135,135)
    const LR = 229 / 255, LG = 57 / 255, LB = 53 / 255    // links rgba(229,57,53)

    const seed = () => {
      const n = Math.round(count * Math.min(1, (w * h) / (1280 * 720)))
      particles = Array.from({ length: Math.max(18, n) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.6 + 0.6,
        a: Math.random() * 0.5 + 0.25,
      }))
    }

    // Advance the physics — slow galaxy swirl around viewport centre + drift.
    // Shared by both the WebGL and canvas-2D renderers.
    const updateSim = () => {
      if (reduce) return
      const cx = w / 2
      const cy = h / 2
      const cos = Math.cos(OMEGA)
      const sin = Math.sin(OMEGA)
      for (const p of particles) {
        const rx = p.x - cx
        const ry = p.y - cy
        p.x = cx + rx * cos - ry * sin
        p.y = cy + rx * sin + ry * cos
        p.x += p.vx
        p.y += p.vy
        if (p.x < -20) p.x = w + 20
        if (p.x > w + 20) p.x = -20
        if (p.y < -20) p.y = h + 20
        if (p.y > h + 20) p.y = -20
      }
    }

    // ---- Try WebGL first ----------------------------------------------------
    const glAttrs: WebGLContextAttributes = {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      depth: false,
      stencil: false,
    }
    const gl = (canvas.getContext('webgl', glAttrs) ||
      canvas.getContext('experimental-webgl', glAttrs)) as WebGLRenderingContext | null

    const compile = (type: number, src: string): WebGLShader | null => {
      if (!gl) return null
      const s = gl.createShader(type)
      if (!s) return null
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s)
        return null
      }
      return s
    }

    const setupGL = (): (() => void) | null => {
      if (!gl) return null
      const vsSrc = `
        attribute vec2 a_pos;
        attribute float a_size;
        attribute vec4 a_color;
        uniform vec2 u_res;
        varying vec4 v_color;
        void main() {
          vec2 clip = (a_pos / u_res) * 2.0 - 1.0;
          gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
          gl_PointSize = a_size;
          v_color = a_color;
        }
      `
      const fsSrc = `
        precision mediump float;
        varying vec4 v_color;
        uniform float u_point;
        void main() {
          float a = v_color.a;
          if (u_point > 0.5) {
            float d = length(gl_PointCoord - vec2(0.5));
            a *= smoothstep(0.5, 0.35, d);
          }
          // premultiplied output — matches soft source-over alpha over the page
          gl_FragColor = vec4(v_color.rgb * a, a);
        }
      `
      const vs = compile(gl.VERTEX_SHADER, vsSrc)
      const fs = compile(gl.FRAGMENT_SHADER, fsSrc)
      if (!vs || !fs) return null
      const prog = gl.createProgram()
      if (!prog) return null
      gl.attachShader(prog, vs)
      gl.attachShader(prog, fs)
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null

      gl.useProgram(prog)
      const locPos = gl.getAttribLocation(prog, 'a_pos')
      const locSize = gl.getAttribLocation(prog, 'a_size')
      const locColor = gl.getAttribLocation(prog, 'a_color')
      const uRes = gl.getUniformLocation(prog, 'u_res')
      const uPoint = gl.getUniformLocation(prog, 'u_point')

      const vbo = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
      const STRIDE = 28 // 7 floats * 4 bytes
      gl.enableVertexAttribArray(locPos)
      gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, STRIDE, 0)
      gl.enableVertexAttribArray(locSize)
      gl.vertexAttribPointer(locSize, 1, gl.FLOAT, false, STRIDE, 8)
      gl.enableVertexAttribArray(locColor)
      gl.vertexAttribPointer(locColor, 4, gl.FLOAT, false, STRIDE, 12)

      gl.disable(gl.DEPTH_TEST)
      gl.enable(gl.BLEND)
      // premultiplied-alpha over: correct compositing for overlapping soft dots
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.clearColor(0, 0, 0, 0)

      // growable scratch buffer, refilled each frame
      let buf = new Float32Array(4096)
      let ptr = 0
      const ensure = (need: number) => {
        if (ptr + need > buf.length) {
          const nb = new Float32Array(Math.max(buf.length * 2, ptr + need))
          nb.set(buf.subarray(0, ptr))
          buf = nb
        }
      }
      const vtx = (x: number, y: number, size: number, r: number, g: number, b: number, a: number) => {
        ensure(7)
        buf[ptr++] = x; buf[ptr++] = y; buf[ptr++] = size
        buf[ptr++] = r; buf[ptr++] = g; buf[ptr++] = b; buf[ptr++] = a
      }

      const drawGL = (now: number) => {
        raf = requestAnimationFrame(drawGL)
        if (now - last < FRAME_MS) return
        last = now
        const k = Math.max(0, Math.min(1, intensityRef.current))
        updateSim()

        ptr = 0
        // links — O(n) via spatial grid (cell = LINK px); replaces O(n²) double loop
        const LINK2 = LINK * LINK
        const CELL = LINK
        const cw = Math.ceil(w / CELL) + 2
        const grid = new Map<number, number[]>()
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i]
          const key = Math.floor(p.y / CELL) * cw + Math.floor(p.x / CELL)
          let cell = grid.get(key)
          if (!cell) { cell = []; grid.set(key, cell) }
          cell.push(i)
        }
        for (let i = 0; i < particles.length; i++) {
          const a = particles[i]
          const acx = Math.floor(a.x / CELL), acy = Math.floor(a.y / CELL)
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const nx = acx + dx, ny = acy + dy
              if (nx < 0 || ny < 0) continue
              const cell = grid.get(ny * cw + nx)
              if (!cell) continue
              for (const j of cell) {
                if (j <= i) continue
                const b = particles[j]
                const ddx = a.x - b.x, ddy = a.y - b.y
                const d2 = ddx * ddx + ddy * ddy
                if (d2 < LINK2) {
                  const t = 1 - Math.sqrt(d2) / LINK
                  const la = t * 0.26 * k
                  vtx(a.x, a.y, 0, LR, LG, LB, la)
                  vtx(b.x, b.y, 0, LR, LG, LB, la)
                }
              }
            }
          }
        }
        const lineVerts = ptr / 7
        // dots — gl.POINTS, soft round via fragment discard
        for (const p of particles) {
          const da = Math.min(1, p.a * 1.3) * k
          vtx(p.x, p.y, p.r * 2 * dpr, DR, DG, DB, da)
        }
        const pointVerts = ptr / 7 - lineVerts

        gl.viewport(0, 0, canvas.width, canvas.height)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
        gl.bufferData(gl.ARRAY_BUFFER, buf.subarray(0, ptr), gl.STREAM_DRAW)
        gl.uniform2f(uRes, w, h)
        if (lineVerts > 0) {
          gl.uniform1f(uPoint, 0)
          gl.drawArrays(gl.LINES, 0, lineVerts)
        }
        if (pointVerts > 0) {
          gl.uniform1f(uPoint, 1)
          gl.drawArrays(gl.POINTS, lineVerts, pointVerts)
        }
      }

      const resize = () => {
        const rect = canvas.getBoundingClientRect()
        w = rect.width
        h = rect.height
        dpr = Math.min(window.devicePixelRatio || 1, 1.5)
        canvas.width = Math.max(1, Math.floor(w * dpr))
        canvas.height = Math.max(1, Math.floor(h * dpr))
        seed()
      }

      resize()
      raf = requestAnimationFrame(drawGL)
      window.addEventListener('resize', resize)
      return () => {
        cancelAnimationFrame(raf)
        window.removeEventListener('resize', resize)
      }
    }

    const glCleanup = gl ? setupGL() : null
    if (glCleanup) return glCleanup

    // ---- Canvas-2D fallback (ancient browsers / WebGL unavailable) ----------
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize2d = () => {
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.max(1, Math.floor(w * dpr))
      canvas.height = Math.max(1, Math.floor(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      seed()
    }

    const draw2d = (now: number) => {
      raf = requestAnimationFrame(draw2d)
      if (now - last < FRAME_MS) return
      last = now
      const k = Math.max(0, Math.min(1, intensityRef.current))
      ctx.clearRect(0, 0, w, h)
      updateSim()

      ctx.lineWidth = 1
      // O(n) spatial grid — same bucketing as WebGL path
      const CELL2 = LINK
      const cw2 = Math.ceil(w / CELL2) + 2
      const grid2 = new Map<number, number[]>()
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        const key = Math.floor(p.y / CELL2) * cw2 + Math.floor(p.x / CELL2)
        let cell = grid2.get(key)
        if (!cell) { cell = []; grid2.set(key, cell) }
        cell.push(i)
      }
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i]
        const acx = Math.floor(a.x / CELL2), acy = Math.floor(a.y / CELL2)
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = acx + dx, ny = acy + dy
            if (nx < 0 || ny < 0) continue
            const cell = grid2.get(ny * cw2 + nx)
            if (!cell) continue
            for (const j of cell) {
              if (j <= i) continue
              const b = particles[j]
              const ddx = a.x - b.x, ddy = a.y - b.y
              const d2 = ddx * ddx + ddy * ddy
              if (d2 < LINK * LINK) {
                const t = 1 - Math.sqrt(d2) / LINK
                ctx.strokeStyle = `rgba(229,57,53,${(t * 0.26 * k).toFixed(3)})`
                ctx.beginPath()
                ctx.moveTo(a.x, a.y)
                ctx.lineTo(b.x, b.y)
                ctx.stroke()
              }
            }
          }
        }
      }

      for (const p of particles) {
        ctx.fillStyle = `rgba(252,135,135,${(Math.min(1, p.a * 1.3) * k).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    resize2d()
    raf = requestAnimationFrame(draw2d)
    window.addEventListener('resize', resize2d)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize2d)
    }
  }, [count])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={{ transform: 'translateZ(0)', willChange: 'transform' }}
    />
  )
}
