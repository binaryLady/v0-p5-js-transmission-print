"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import type p5Type from "p5"

// Color palette
const COLORS = {
  bg: "#000000",
  panel: "#0D0D0D",
  cyan: "#00FFFF",
  magenta: "#FF00FF",
  yellow: "#FFD700",
  green: "#00FF66",
  red: "#FF2244",
  purple: "#CC44FF",
  dimtext: "#444444",
  white: "#FFFFFF",
}

// ─────────────────────────────────────────
// P5 ANIMATION THEMES
// ─────────────────────────────────────────
interface P5Theme {
  id: string
  name: string
  hueMin: number
  hueMax: number
  saturation: number
  brightnessMin: number
  brightnessMax: number
  accent: string
}

const P5_THEMES: P5Theme[] = [
  { id: "neon", name: "NEON", hueMin: 200, hueMax: 320, saturation: 100, brightnessMin: 60, brightnessMax: 100, accent: "#FF00FF" },
  { id: "fire", name: "FIRE", hueMin: 0, hueMax: 60, saturation: 100, brightnessMin: 50, brightnessMax: 100, accent: "#FF4400" },
  { id: "ice", name: "ICE", hueMin: 180, hueMax: 220, saturation: 80, brightnessMin: 40, brightnessMax: 100, accent: "#00CCFF" },
  { id: "matrix", name: "MATRIX", hueMin: 100, hueMax: 140, saturation: 100, brightnessMin: 30, brightnessMax: 100, accent: "#00FF00" },
  { id: "vaporwave", name: "VAPOR", hueMin: 260, hueMax: 340, saturation: 70, brightnessMin: 50, brightnessMax: 90, accent: "#FF71CE" },
  { id: "gold", name: "GOLD", hueMin: 30, hueMax: 55, saturation: 90, brightnessMin: 40, brightnessMax: 100, accent: "#FFD700" },
  { id: "ocean", name: "OCEAN", hueMin: 160, hueMax: 240, saturation: 85, brightnessMin: 30, brightnessMax: 95, accent: "#0088FF" },
  { id: "blood", name: "BLOOD", hueMin: 340, hueMax: 380, saturation: 100, brightnessMin: 20, brightnessMax: 80, accent: "#CC0000" },
]

// Theme picker component
function ThemePicker({
  currentTheme,
  onThemeChange,
  accentColor,
}: {
  currentTheme: string
  onThemeChange: (themeId: string) => void
  accentColor: string
}) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 transition-all cursor-pointer"
        style={{
          backgroundColor: COLORS.panel,
          border: `2px solid ${accentColor}`,
          color: accentColor,
          fontSize: "8px",
        }}
      >
        <span>PALETTE: {P5_THEMES.find((t) => t.id === currentTheme)?.name}</span>
        <span style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}>▼</span>
      </button>

      {isOpen && (
        <div
          className="absolute top-full right-0 mt-1 z-50 grid grid-cols-2 gap-1 p-2"
          style={{
            backgroundColor: COLORS.panel,
            border: `2px solid ${accentColor}`,
            boxShadow: `0 0 12px ${accentColor}`,
          }}
        >
          {P5_THEMES.map((theme) => (
            <button
              key={theme.id}
              onClick={() => {
                onThemeChange(theme.id)
                setIsOpen(false)
              }}
              className="px-3 py-2 text-left transition-all cursor-pointer"
              style={{
                backgroundColor: currentTheme === theme.id ? theme.accent + "33" : "transparent",
                border: `1px solid ${currentTheme === theme.id ? theme.accent : COLORS.dimtext}`,
                color: theme.accent,
                fontSize: "8px",
              }}
            >
              <span
                className="inline-block w-2 h-2 mr-2"
                style={{ backgroundColor: theme.accent, boxShadow: `0 0 6px ${theme.accent}` }}
              />
              {theme.name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// Pixel art gem icons as SVG
function GemIcon({ type, color, size = 48 }: { type: string; color: string; size?: number }) {
  const pixelSize = size / 8
  
  const shapes: Record<string, number[][]> = {
    diamond: [
      [0,0,0,1,1,0,0,0],
      [0,0,1,1,1,1,0,0],
      [0,1,1,1,1,1,1,0],
      [1,1,1,1,1,1,1,1],
      [0,1,1,1,1,1,1,0],
      [0,0,1,1,1,1,0,0],
      [0,0,0,1,1,0,0,0],
      [0,0,0,0,0,0,0,0],
    ],
    ruby: [
      [0,0,1,1,1,1,0,0],
      [0,1,1,1,1,1,1,0],
      [1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1],
      [0,1,1,1,1,1,1,0],
      [0,0,1,1,1,1,0,0],
      [0,0,0,1,1,0,0,0],
      [0,0,0,0,0,0,0,0],
    ],
    emerald: [
      [0,0,1,1,1,1,0,0],
      [0,1,1,1,1,1,1,0],
      [0,1,1,1,1,1,1,0],
      [0,1,1,1,1,1,1,0],
      [0,1,1,1,1,1,1,0],
      [0,1,1,1,1,1,1,0],
      [0,0,1,1,1,1,0,0],
      [0,0,0,0,0,0,0,0],
    ],
    topaz: [
      [0,1,1,1,1,1,1,0],
      [1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1],
      [0,1,1,1,1,1,1,0],
      [0,0,0,0,0,0,0,0],
    ],
    amethyst: [
      [0,0,0,1,1,0,0,0],
      [0,0,1,1,1,1,0,0],
      [0,1,1,1,1,1,1,0],
      [1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1],
      [0,1,1,1,1,1,1,0],
      [0,0,1,1,1,1,0,0],
      [0,0,0,1,1,0,0,0],
    ],
  }

  const grid = shapes[type] || shapes.diamond

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <filter id={`glow-${type}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#glow-${type})`}>
        {grid.map((row, y) =>
          row.map((cell, x) =>
            cell ? (
              <rect
                key={`${x}-${y}`}
                x={x * pixelSize}
                y={y * pixelSize}
                width={pixelSize}
                height={pixelSize}
                fill={color}
              />
            ) : null
          )
        )}
      </g>
    </svg>
  )
}

// CRT Scanline overlay
function CRTOverlay() {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-[9999]"
      style={{
        background: "repeating-linear-gradient(transparent 0px, transparent 1px, rgba(0,0,0,0.15) 1px, rgba(0,0,0,0.15) 2px)",
      }}
    />
  )
}

// Back button component
function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="absolute top-4 left-4 px-3 py-2 cursor-pointer transition-all hover:opacity-80 z-10"
      style={{ color: COLORS.cyan, fontSize: "8px" }}
    >
      {"◀ BACK"}
    </button>
  )
}

// Utility: hex to rgb
function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (result) {
    return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
  }
  return "255, 255, 255"
}

// ─────────────────────────────────────────
// SIERPINSKI VISUALIZATION - using p5.js
// ─────────────────────────────────────────
function SierpinskiViz({
  onBack,
  gemCount,
  onGemBurst,
  theme,
  onThemeChange,
}: {
  onBack: () => void
  gemCount: number
  onGemBurst: (amount: number) => void
  theme: P5Theme
  onThemeChange: (themeId: string) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const p5InstanceRef = useRef<p5Type | null>(null)
  const [depth, setDepth] = useState(7)
  const [frameCount, setFrameCount] = useState(0)
  const [notification, setNotification] = useState<{ text: string; opacity: number } | null>(null)
  const depthRef = useRef(depth)
  const themeRef = useRef(theme)

  const triangleCount = Math.pow(3, depth)

  // Update refs when depth/theme changes
  useEffect(() => {
    depthRef.current = depth
  }, [depth])

  useEffect(() => {
    themeRef.current = theme
    if (p5InstanceRef.current) {
      p5InstanceRef.current.redraw()
    }
  }, [theme])

  // Initialize p5.js sketch
  useEffect(() => {
    if (!containerRef.current) return

    const initP5 = async () => {
      const p5 = (await import("p5")).default

      const sketch = (p: p5Type) => {
        p.setup = () => {
          p.createCanvas(800, 600)
          p.background(0)
          p.colorMode(p.HSB, 360, 100, 100)
          p.noLoop()
        }

        p.draw = () => {
          p.background(0)
          const a = p.createVector(p.width / 2, 20)
          const b = p.createVector(20, p.height - 20)
          const c = p.createVector(p.width - 20, p.height - 20)
          sierpinski(p, a, b, c, depthRef.current)
          setFrameCount((f) => f + 1)
        }

        const sierpinski = (
          p: p5Type,
          a: p5Type.Vector,
          b: p5Type.Vector,
          c: p5Type.Vector,
          n: number
        ) => {
          if (n === 0) {
            const t = themeRef.current
            const hue = p.map(a.y, 0, p.height, t.hueMin, t.hueMax) % 360
            const bri = p.map(a.y, 0, p.height, t.brightnessMin, t.brightnessMax)
            p.fill(hue, t.saturation, bri)
            p.noStroke()
            p.triangle(a.x, a.y, b.x, b.y, c.x, c.y)
            return
          }
          const ab = p5.Vector.lerp(a, b, 0.5)
          const bc = p5.Vector.lerp(b, c, 0.5)
          const ac = p5.Vector.lerp(a, c, 0.5)
          sierpinski(p, a, ab, ac, n - 1)
          sierpinski(p, ab, b, bc, n - 1)
          sierpinski(p, ac, bc, c, n - 1)
        }

        p.keyPressed = () => {
          if (p.keyCode === p.UP_ARROW && depthRef.current < 9) {
            const newDepth = depthRef.current + 1
            depthRef.current = newDepth
            setDepth(newDepth)
            p.redraw()
            
            const burst = Math.floor(p.random(10, 26))
            onGemBurst(burst)
            setNotification({ text: `✦ +${burst} GEMS!`, opacity: 1 })
          }
          if (p.keyCode === p.DOWN_ARROW && depthRef.current > 1) {
            const newDepth = depthRef.current - 1
            depthRef.current = newDepth
            setDepth(newDepth)
            p.redraw()
            
            const burst = Math.floor(p.random(10, 26))
            onGemBurst(burst)
            setNotification({ text: `✦ +${burst} GEMS!`, opacity: 1 })
          }
        }
      }

      p5InstanceRef.current = new p5(sketch, containerRef.current!)
    }

    initP5()

    return () => {
      if (p5InstanceRef.current) {
        p5InstanceRef.current.remove()
        p5InstanceRef.current = null
      }
    }
  }, [onGemBurst])

  // Fade out notification
  useEffect(() => {
    if (!notification) return
    
    const fadeInterval = setInterval(() => {
      setNotification((prev) => {
        if (!prev) return null
        const newOpacity = prev.opacity - 0.02
        if (newOpacity <= 0) {
          clearInterval(fadeInterval)
          return null
        }
        return { ...prev, opacity: newOpacity }
      })
    }, 30)

    return () => clearInterval(fadeInterval)
  }, [notification?.text])

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: COLORS.bg }}>
      <BackButton onClick={onBack} />

      {/* Title bar */}
      <div
        className="w-full px-4 py-3 flex justify-between items-center mt-12"
        style={{ backgroundColor: COLORS.panel, borderBottom: `2px solid ${theme.accent}` }}
      >
        <span style={{ color: theme.accent, fontSize: "10px" }}>{"◈ SIERPINSKI'S TRIANGLE"}</span>
        <div className="flex items-center gap-4">
          <span style={{ color: COLORS.dimtext, fontSize: "8px" }}>{"↑↓ DEPTH"}</span>
          <ThemePicker currentTheme={theme.id} onThemeChange={onThemeChange} accentColor={theme.accent} />
        </div>
      </div>

      {/* Canvas container */}
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="relative">
          <div
            ref={containerRef}
            style={{
              border: `3px solid ${theme.accent}`,
              boxShadow: `0 0 12px ${theme.accent}, inset 0 0 6px ${theme.accent}22`,
            }}
          />

          {/* Notification */}
          {notification && (
            <div
              className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2"
              style={{
                color: theme.accent,
                fontSize: "12px",
                backgroundColor: COLORS.panel,
                border: `2px solid ${theme.accent}`,
                boxShadow: `0 0 20px ${theme.accent}`,
                opacity: notification.opacity,
                transition: "opacity 0.03s linear",
              }}
            >
              {notification.text}
            </div>
          )}
        </div>

        {/* Stats panel */}
        <div
          className="mt-4 p-4 grid grid-cols-3 gap-8"
          style={{
            backgroundColor: COLORS.panel,
            borderTop: `3px solid ${theme.accent}`,
          }}
        >
          <div className="text-center">
            <div style={{ color: COLORS.dimtext, fontSize: "8px" }}>DEPTH:</div>
            <div style={{ color: COLORS.white, fontSize: "12px" }}>{depth}</div>
          </div>
          <div className="text-center">
            <div style={{ color: COLORS.dimtext, fontSize: "8px" }}>TRIANGLES:</div>
            <div style={{ color: COLORS.white, fontSize: "12px" }}>{triangleCount}</div>
          </div>
          <div className="text-center">
            <div style={{ color: COLORS.dimtext, fontSize: "8px" }}>ITERATIONS:</div>
            <div style={{ color: COLORS.white, fontSize: "12px" }}>{frameCount}</div>
          </div>
        </div>
      </div>

      {/* Gem counter */}
      <div
        className="fixed bottom-4 right-4 flex items-center gap-2 p-3"
        style={{
          backgroundColor: COLORS.panel,
          border: `3px solid ${theme.accent}`,
          boxShadow: `0 0 12px ${theme.accent}`,
        }}
      >
        <GemIcon type="diamond" color={theme.accent} size={24} />
        <span style={{ color: theme.accent, fontSize: "10px" }}>{gemCount}</span>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────
// MANDELBROT VISUALIZATION - using p5.js
// ─────────────────────────────────────────
function MandelbrotViz({
  onBack,
  gemCount,
  onGemBurst,
  theme,
  onThemeChange,
}: {
  onBack: () => void
  gemCount: number
  onGemBurst: (amount: number) => void
  theme: P5Theme
  onThemeChange: (themeId: string) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const p5InstanceRef = useRef<p5Type | null>(null)
  const [progress, setProgress] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [center, setCenter] = useState({ x: -0.75, y: 0 })
  const [notification, setNotification] = useState<{ text: string; opacity: number } | null>(null)

  // Refs for p5 access
  const boundsRef = useRef({ xMin: -2.5, xMax: 1.0, yMin: -1.25, yMax: 1.25 })
  const rowProgressRef = useRef(0)
  const themeRef = useRef(theme)

  // Update theme ref when theme changes - triggers re-render
  useEffect(() => {
    themeRef.current = theme
    // Reset and re-render with new theme
    if (p5InstanceRef.current) {
      rowProgressRef.current = 0
      p5InstanceRef.current.background(0)
      p5InstanceRef.current.loop()
    }
  }, [theme])

  useEffect(() => {
    if (!containerRef.current) return

    const initP5 = async () => {
      const p5 = (await import("p5")).default

      const sketch = (p: p5Type) => {
        const MAX_ITER = 100
        const ROWS_PER_FRAME = 10

        const mandelbrot = (cx: number, cy: number): number => {
          let x = 0, y = 0, iter = 0
          while (x * x + y * y <= 4 && iter < MAX_ITER) {
            const xTemp = x * x - y * y + cx
            y = 2 * x * y + cy
            x = xTemp
            iter++
          }
          return iter
        }

        p.setup = () => {
          p.createCanvas(800, 600)
          p.colorMode(p.HSB, 360, 100, 100)
          p.background(0)
          rowProgressRef.current = 0
        }

        p.draw = () => {
          const { xMin, xMax, yMin, yMax } = boundsRef.current

          for (let i = 0; i < ROWS_PER_FRAME && rowProgressRef.current < p.height; i++) {
            const py = rowProgressRef.current

            for (let px = 0; px < p.width; px++) {
              const cx = p.map(px, 0, p.width, xMin, xMax)
              const cy = p.map(py, 0, p.height, yMin, yMax)
              const iter = mandelbrot(cx, cy)

              if (iter === MAX_ITER) {
                p.stroke(0)
              } else {
                const t = themeRef.current
                const hue = p.map(iter, 0, MAX_ITER, t.hueMin, t.hueMax) % 360
                const bri = p.map(iter, 0, MAX_ITER, t.brightnessMin, t.brightnessMax)
                p.stroke(hue, t.saturation, bri)
              }
              p.point(px, py)
            }

            rowProgressRef.current++
          }

          const progressPercent = Math.floor((rowProgressRef.current / p.height) * 100)
          setProgress(progressPercent)

          // Render complete
          if (rowProgressRef.current >= p.height) {
            p.noLoop()
            const burst = Math.floor(p.random(15, 40))
            onGemBurst(burst)
            setNotification({ text: `✦ +${burst} GEMS!`, opacity: 1 })
          }
        }

        p.mousePressed = () => {
          if (p.mouseX < 0 || p.mouseX > p.width || p.mouseY < 0 || p.mouseY > p.height) return

          const { xMin, xMax, yMin, yMax } = boundsRef.current
          const cxCenter = p.map(p.mouseX, 0, p.width, xMin, xMax)
          const cyCenter = p.map(p.mouseY, 0, p.height, yMin, yMax)

          const zoomFactor = 0.4
          const newWidth = (xMax - xMin) * zoomFactor
          const newHeight = (yMax - yMin) * zoomFactor

          boundsRef.current = {
            xMin: cxCenter - newWidth / 2,
            xMax: cxCenter + newWidth / 2,
            yMin: cyCenter - newHeight / 2,
            yMax: cyCenter + newHeight / 2,
          }

          const newZoom = 3.5 / newWidth
          setZoom(newZoom)
          setCenter({ x: cxCenter, y: cyCenter })

          rowProgressRef.current = 0
          p.background(0)
          p.loop()

          const burst = Math.floor(p.random(5, 15))
          onGemBurst(burst)
          setNotification({ text: `✦ ZOOM +${burst}`, opacity: 1 })
        }

        p.keyPressed = () => {
          if (p.key === "r" || p.key === "R") {
            boundsRef.current = { xMin: -2.5, xMax: 1.0, yMin: -1.25, yMax: 1.25 }
            setZoom(1)
            setCenter({ x: -0.75, y: 0 })
            rowProgressRef.current = 0
            p.background(0)
            p.loop()
          }
        }
      }

      p5InstanceRef.current = new p5(sketch, containerRef.current!)
    }

    initP5()

    return () => {
      if (p5InstanceRef.current) {
        p5InstanceRef.current.remove()
        p5InstanceRef.current = null
      }
    }
  }, [onGemBurst])

  // Fade out notification
  useEffect(() => {
    if (!notification) return

    const fadeInterval = setInterval(() => {
      setNotification((prev) => {
        if (!prev) return null
        const newOpacity = prev.opacity - 0.02
        if (newOpacity <= 0) {
          clearInterval(fadeInterval)
          return null
        }
        return { ...prev, opacity: newOpacity }
      })
    }, 30)

    return () => clearInterval(fadeInterval)
  }, [notification?.text])

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: COLORS.bg }}>
      <BackButton onClick={onBack} />

      {/* Title bar */}
      <div
        className="w-full px-4 py-3 flex justify-between items-center mt-12"
        style={{ backgroundColor: COLORS.panel, borderBottom: `2px solid ${theme.accent}` }}
      >
        <span style={{ color: theme.accent, fontSize: "10px" }}>{"◈ MANDELBROT SET"}</span>
        <div className="flex items-center gap-4">
          <span style={{ color: COLORS.dimtext, fontSize: "8px" }}>{"CLICK: ZOOM  R: RESET"}</span>
          <ThemePicker currentTheme={theme.id} onThemeChange={onThemeChange} accentColor={theme.accent} />
        </div>
      </div>

      {/* Canvas container */}
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="relative">
          <div
            ref={containerRef}
            style={{
              border: `3px solid ${theme.accent}`,
              boxShadow: `0 0 12px ${theme.accent}, inset 0 0 6px ${theme.accent}22`,
            }}
          />

          {/* Notification */}
          {notification && (
            <div
              className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2"
              style={{
                color: theme.accent,
                fontSize: "12px",
                backgroundColor: COLORS.panel,
                border: `2px solid ${theme.accent}`,
                boxShadow: `0 0 20px ${theme.accent}`,
                opacity: notification.opacity,
                transition: "opacity 0.03s linear",
              }}
            >
              {notification.text}
            </div>
          )}
        </div>

        {/* Stats panel */}
        <div
          className="mt-4 p-4 grid grid-cols-4 gap-6"
          style={{
            backgroundColor: COLORS.panel,
            borderTop: `3px solid ${theme.accent}`,
          }}
        >
          <div className="text-center">
            <div style={{ color: COLORS.dimtext, fontSize: "8px" }}>MAX ITER:</div>
            <div style={{ color: COLORS.white, fontSize: "12px" }}>100</div>
          </div>
          <div className="text-center">
            <div style={{ color: COLORS.dimtext, fontSize: "8px" }}>ZOOM:</div>
            <div style={{ color: COLORS.white, fontSize: "12px" }}>{zoom.toFixed(2)}x</div>
          </div>
          <div className="text-center">
            <div style={{ color: COLORS.dimtext, fontSize: "8px" }}>PROGRESS:</div>
            <div style={{ color: COLORS.white, fontSize: "12px" }}>{progress}%</div>
          </div>
          <div className="text-center">
            <div style={{ color: COLORS.dimtext, fontSize: "8px" }}>CENTER:</div>
            <div style={{ color: COLORS.white, fontSize: "10px" }}>
              {center.x.toFixed(4)} {center.y >= 0 ? "+" : ""}{center.y.toFixed(4)}i
            </div>
          </div>
        </div>

        {/* Controls legend */}
        <div className="mt-2" style={{ color: COLORS.dimtext, fontSize: "7px" }}>
          CLICK: ZOOM IN    R: RESET VIEW
        </div>
      </div>

      {/* Gem counter */}
      <div
        className="fixed bottom-4 right-4 flex items-center gap-2 p-3"
        style={{
          backgroundColor: COLORS.panel,
          border: `3px solid ${theme.accent}`,
          boxShadow: `0 0 12px ${theme.accent}`,
        }}
      >
        <GemIcon type="ruby" color={theme.accent} size={24} />
        <span style={{ color: theme.accent, fontSize: "10px" }}>{gemCount}</span>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────
// COMING SOON STUB VISUALIZATION
// ─────────────────────────────────────────
function ComingSoonViz({
  vizConfig,
  onBack,
  gemCount,
}: {
  vizConfig: VisualizationConfig
  onBack: () => void
  gemCount: number
}) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const interval = setInterval(() => setVisible((v) => !v), 500)
    return () => clearInterval(interval)
  }, [])

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center"
      style={{ backgroundColor: COLORS.bg }}
    >
      <BackButton onClick={onBack} />

      <GemIcon type={vizConfig.gem.toLowerCase()} color={vizConfig.color} size={96} />
      <h1 className="mt-6" style={{ color: vizConfig.color, fontSize: "16px" }}>
        {vizConfig.label}
      </h1>
      <p className="mt-2" style={{ color: COLORS.dimtext, fontSize: "8px" }}>
        {vizConfig.subtitle}
      </p>
      <p className="mt-8" style={{ color: visible ? vizConfig.color : COLORS.dimtext, fontSize: "10px" }}>
        LOADING...
      </p>

      {/* Gem counter */}
      <div
        className="fixed bottom-4 right-4 flex items-center gap-2 p-3"
        style={{
          backgroundColor: COLORS.panel,
          border: `3px solid ${vizConfig.color}`,
          boxShadow: `0 0 12px ${vizConfig.color}`,
        }}
      >
        <GemIcon type={vizConfig.gem.toLowerCase()} color={vizConfig.color} size={24} />
        <span style={{ color: vizConfig.color, fontSize: "10px" }}>{gemCount}</span>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────
// VISUALIZATION CONFIG ARRAY
// ─────────────────────────────────────────
interface VisualizationConfig {
  id: string
  gem: string
  color: string
  label: string
  subtitle: string
  unlocked: boolean
}

const VISUALIZATIONS: VisualizationConfig[] = [
  {
    id: "sierpinski",
    gem: "DIAMOND",
    color: COLORS.cyan,
    label: "SIERPINSKI",
    subtitle: "FRACTAL",
    unlocked: true,
  },
  {
    id: "mandelbrot",
    gem: "RUBY",
    color: COLORS.red,
    label: "MANDELBROT",
    subtitle: "CHAOS",
    unlocked: true,
  },
  {
    id: "lissajous",
    gem: "EMERALD",
    color: COLORS.green,
    label: "LISSAJOUS",
    subtitle: "WAVES",
    unlocked: false,
  },
  {
    id: "lorenz",
    gem: "TOPAZ",
    color: COLORS.yellow,
    label: "LORENZ",
    subtitle: "ATTRACTOR",
    unlocked: false,
  },
  {
    id: "fourier",
    gem: "AMETHYST",
    color: COLORS.purple,
    label: "FOURIER",
    subtitle: "SERIES",
    unlocked: false,
  },
]

// ─────────────────────────────────────────
// GEM HUB COMPONENTS
// ─────────────────────────────────────────

// Header component
function Header({ totalGems }: { totalGems: number }) {
  return (
    <header
      className="w-full px-4 py-3 flex justify-between items-center"
      style={{
        backgroundColor: COLORS.panel,
        borderBottom: `2px solid ${COLORS.cyan}`,
      }}
    >
      <span style={{ color: COLORS.cyan, fontSize: "10px" }}>{"✦ MATH.GEM"}</span>
      <span style={{ color: COLORS.yellow, fontSize: "10px" }}>COLLECTION: {totalGems}</span>
    </header>
  )
}

// Gem Card component
function GemCard({
  viz,
  count,
  onClick,
}: {
  viz: VisualizationConfig
  count: number
  onClick: () => void
}) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="flex flex-col items-center justify-center p-4 transition-transform duration-200 cursor-pointer"
      style={{
        width: "160px",
        height: "200px",
        backgroundColor: COLORS.panel,
        border: `3px solid ${viz.color}`,
        boxShadow: isHovered
          ? `0 0 20px ${viz.color}, inset 0 0 10px rgba(${hexToRgb(viz.color)}, 0.2)`
          : `0 0 12px ${viz.color}, inset 0 0 6px rgba(${hexToRgb(viz.color)}, 0.1)`,
        transform: isHovered ? "scale(1.05)" : "scale(1)",
      }}
    >
      <GemIcon type={viz.gem.toLowerCase()} color={viz.color} size={48} />
      <span className="mt-3" style={{ color: viz.color, fontSize: "8px" }}>
        {viz.label}
      </span>
      <span className="mt-1" style={{ color: COLORS.dimtext, fontSize: "6px" }}>
        {viz.subtitle}
      </span>
      <span
        className="mt-3 px-2 py-1"
        style={{
          color: COLORS.white,
          backgroundColor: viz.color + "33",
          fontSize: "8px",
          border: `1px solid ${viz.color}`,
        }}
      >
        {count}
      </span>
    </button>
  )
}

// Status bar component
function StatusBar() {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const interval = setInterval(() => setVisible((v) => !v), 500)
    return () => clearInterval(interval)
  }, [])

  return (
    <footer
      className="w-full px-4 py-3 text-center"
      style={{
        backgroundColor: COLORS.panel,
        borderTop: `2px solid ${COLORS.magenta}`,
      }}
    >
      <span style={{ color: COLORS.white, fontSize: "8px" }}>
        SELECT GEM TO EXPLORE {visible ? "▶" : " "}
      </span>
    </footer>
  )
}

// ─────────────────────────────────────────
// MAIN GEM HUB COMPONENT
// ─────────────────────────────────────────
export default function GemHub() {
  const [activeViz, setActiveViz] = useState<string | null>(null)
  const [gemCounts, setGemCounts] = useState<Record<string, number>>({
    diamond: 0,
    ruby: 0,
    emerald: 0,
    topaz: 0,
    amethyst: 0,
  })
  const [currentThemeId, setCurrentThemeId] = useState("neon")
  
  const currentTheme = P5_THEMES.find((t) => t.id === currentThemeId) || P5_THEMES[0]

  // Auto-increment gem counts
  useEffect(() => {
    const intervals: NodeJS.Timeout[] = []

    VISUALIZATIONS.forEach((viz) => {
      const gemKey = viz.gem.toLowerCase()
      const interval = setInterval(
        () => {
          const increment = Math.floor(Math.random() * 5) + 1
          setGemCounts((prev) => ({
            ...prev,
            [gemKey]: prev[gemKey] + increment,
          }))
        },
        2000 + Math.random() * 2000
      )
      intervals.push(interval)
    })

    return () => intervals.forEach(clearInterval)
  }, [])

  const totalGems = Object.values(gemCounts).reduce((a, b) => a + b, 0)

  const handleGemBurst = (gemKey: string, amount: number) => {
    setGemCounts((prev) => ({
      ...prev,
      [gemKey]: prev[gemKey] + amount,
    }))
  }

  // Render active visualization
  if (activeViz) {
    const vizConfig = VISUALIZATIONS.find((v) => v.id === activeViz)
    if (!vizConfig) return null

    const gemKey = vizConfig.gem.toLowerCase()

    // Sierpinski - render real component
    if (vizConfig.id === "sierpinski") {
      return (
        <>
          <CRTOverlay />
          <SierpinskiViz
            onBack={() => setActiveViz(null)}
            gemCount={gemCounts[gemKey]}
            onGemBurst={(amount) => handleGemBurst(gemKey, amount)}
            theme={currentTheme}
            onThemeChange={setCurrentThemeId}
          />
        </>
      )
    }

    // Mandelbrot - render real component
    if (vizConfig.id === "mandelbrot") {
      return (
        <>
          <CRTOverlay />
          <MandelbrotViz
            onBack={() => setActiveViz(null)}
            gemCount={gemCounts[gemKey]}
            onGemBurst={(amount) => handleGemBurst(gemKey, amount)}
            theme={currentTheme}
            onThemeChange={setCurrentThemeId}
          />
        </>
      )
    }

    // Other visualizations - coming soon stub
    return (
      <>
        <CRTOverlay />
        <ComingSoonViz
          vizConfig={vizConfig}
          onBack={() => setActiveViz(null)}
          gemCount={gemCounts[gemKey]}
        />
      </>
    )
  }

  // Hub screen
  return (
    <>
      <CRTOverlay />
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: COLORS.bg }}>
        <Header totalGems={totalGems} />

        {/* Gem grid */}
        <main className="flex-1 flex items-center justify-center p-8">
          <div className="flex flex-wrap justify-center gap-6">
            {VISUALIZATIONS.map((viz) => (
              <GemCard
                key={viz.id}
                viz={viz}
                count={gemCounts[viz.gem.toLowerCase()]}
                onClick={() => setActiveViz(viz.id)}
              />
            ))}
          </div>
        </main>

        <StatusBar />
      </div>
    </>
  )
}
