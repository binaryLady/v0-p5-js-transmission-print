"use client"

import { useState, useEffect, useRef, useCallback } from "react"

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

// Gem data
const GEMS = [
  { id: "diamond", name: "SIERPINSKI", subtitle: "FRACTAL", color: COLORS.cyan, route: "sierpinski" },
  { id: "ruby", name: "MANDELBROT", subtitle: "CHAOS", color: COLORS.red, route: "mandelbrot" },
  { id: "emerald", name: "LISSAJOUS", subtitle: "WAVES", color: COLORS.green, route: "lissajous" },
  { id: "topaz", name: "LORENZ", subtitle: "ATTRACTOR", color: COLORS.yellow, route: "lorenz" },
  { id: "amethyst", name: "FOURIER", subtitle: "SERIES", color: COLORS.purple, route: "fourier" },
]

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
  gem,
  count,
  onClick,
}: {
  gem: (typeof GEMS)[0]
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
        border: `3px solid ${gem.color}`,
        boxShadow: isHovered
          ? `0 0 20px ${gem.color}, inset 0 0 10px rgba(${hexToRgb(gem.color)}, 0.2)`
          : `0 0 12px ${gem.color}, inset 0 0 6px rgba(${hexToRgb(gem.color)}, 0.1)`,
        transform: isHovered ? "scale(1.05)" : "scale(1)",
      }}
    >
      <GemIcon type={gem.id} color={gem.color} size={48} />
      <span className="mt-3" style={{ color: gem.color, fontSize: "8px" }}>
        {gem.name}
      </span>
      <span className="mt-1" style={{ color: COLORS.dimtext, fontSize: "6px" }}>
        {gem.subtitle}
      </span>
      <span
        className="mt-3 px-2 py-1"
        style={{
          color: COLORS.white,
          backgroundColor: gem.color + "33",
          fontSize: "8px",
          border: `1px solid ${gem.color}`,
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

// Back button component
function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="absolute top-4 left-4 px-3 py-2 cursor-pointer transition-all hover:opacity-80"
      style={{ color: COLORS.cyan, fontSize: "8px" }}
    >
      {"◀ BACK"}
    </button>
  )
}

// Sierpinski visualization
function SierpinskiViz({
  onBack,
  gemCount,
  onGemBurst,
}: {
  onBack: () => void
  gemCount: number
  onGemBurst: (amount: number) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [depth, setDepth] = useState(7)
  const [frameCount, setFrameCount] = useState(0)
  const [notification, setNotification] = useState<string | null>(null)

  const triangleCount = Math.pow(3, depth)

  // Draw Sierpinski triangle
  const drawSierpinski = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height

    ctx.fillStyle = COLORS.bg
    ctx.fillRect(0, 0, width, height)

    const drawTriangle = (
      ax: number,
      ay: number,
      bx: number,
      by: number,
      cx: number,
      cy: number,
      n: number
    ) => {
      if (n === 0) {
        // Color based on y position (top: purple 280, bottom: magenta 320)
        const avgY = (ay + by + cy) / 3
        const hue = 200 + (avgY / height) * 120

        ctx.fillStyle = `hsl(${hue}, 100%, 50%)`
        ctx.beginPath()
        ctx.moveTo(ax, ay)
        ctx.lineTo(bx, by)
        ctx.lineTo(cx, cy)
        ctx.closePath()
        ctx.fill()
        return
      }

      const abx = (ax + bx) / 2
      const aby = (ay + by) / 2
      const bcx = (bx + cx) / 2
      const bcy = (by + cy) / 2
      const acx = (ax + cx) / 2
      const acy = (ay + cy) / 2

      drawTriangle(ax, ay, abx, aby, acx, acy, n - 1)
      drawTriangle(abx, aby, bx, by, bcx, bcy, n - 1)
      drawTriangle(acx, acy, bcx, bcy, cx, cy, n - 1)
    }

    // Main triangle vertices
    const padding = 40
    const topX = width / 2
    const topY = padding
    const leftX = padding
    const leftY = height - padding
    const rightX = width - padding
    const rightY = height - padding

    drawTriangle(topX, topY, leftX, leftY, rightX, rightY, depth)

    setFrameCount((f) => f + 1)
  }, [depth])

  useEffect(() => {
    drawSierpinski()
  }, [drawSierpinski])

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" && depth < 9) {
        setDepth((d) => d + 1)
        const burst = Math.floor(Math.random() * 16) + 10
        onGemBurst(burst)
        setNotification(`✦ +${burst} GEMS!`)
        setTimeout(() => setNotification(null), 1500)
      } else if (e.key === "ArrowDown" && depth > 1) {
        setDepth((d) => d - 1)
        const burst = Math.floor(Math.random() * 16) + 10
        onGemBurst(burst)
        setNotification(`✦ +${burst} GEMS!`)
        setTimeout(() => setNotification(null), 1500)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [depth, onGemBurst])

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: COLORS.bg }}>
      <BackButton onClick={onBack} />

      {/* Title bar */}
      <div
        className="w-full px-4 py-3 flex justify-between items-center mt-12"
        style={{ backgroundColor: COLORS.panel, borderBottom: `2px solid ${COLORS.cyan}` }}
      >
        <span style={{ color: COLORS.cyan, fontSize: "10px" }}>{"◈ SIERPINSKI'S TRIANGLE"}</span>
        <span style={{ color: COLORS.dimtext, fontSize: "8px" }}>{"↑↓ CHANGE DEPTH"}</span>
      </div>

      {/* Canvas container */}
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            style={{
              border: `3px solid ${COLORS.cyan}`,
              boxShadow: `0 0 12px ${COLORS.cyan}, inset 0 0 6px rgba(0, 255, 255, 0.1)`,
              maxWidth: "100%",
              height: "auto",
            }}
          />

          {/* Notification */}
          {notification && (
            <div
              className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 animate-pulse"
              style={{
                color: COLORS.cyan,
                fontSize: "12px",
                backgroundColor: COLORS.panel,
                border: `2px solid ${COLORS.cyan}`,
                boxShadow: `0 0 20px ${COLORS.cyan}`,
              }}
            >
              {notification}
            </div>
          )}
        </div>

        {/* Stats panel */}
        <div
          className="mt-4 p-4 grid grid-cols-3 gap-8"
          style={{
            backgroundColor: COLORS.panel,
            border: `3px solid ${COLORS.magenta}`,
            boxShadow: `0 0 12px ${COLORS.magenta}`,
          }}
        >
          <div className="text-center">
            <div style={{ color: COLORS.dimtext, fontSize: "6px" }}>DEPTH</div>
            <div style={{ color: COLORS.white, fontSize: "12px" }}>{depth}</div>
          </div>
          <div className="text-center">
            <div style={{ color: COLORS.dimtext, fontSize: "6px" }}>TRIANGLES</div>
            <div style={{ color: COLORS.white, fontSize: "12px" }}>{triangleCount}</div>
          </div>
          <div className="text-center">
            <div style={{ color: COLORS.dimtext, fontSize: "6px" }}>ITERATIONS</div>
            <div style={{ color: COLORS.white, fontSize: "12px" }}>{frameCount}</div>
          </div>
        </div>
      </div>

      {/* Gem counter */}
      <div
        className="fixed bottom-4 right-4 flex items-center gap-2 p-3"
        style={{
          backgroundColor: COLORS.panel,
          border: `3px solid ${COLORS.cyan}`,
          boxShadow: `0 0 12px ${COLORS.cyan}`,
        }}
      >
        <GemIcon type="diamond" color={COLORS.cyan} size={24} />
        <span style={{ color: COLORS.cyan, fontSize: "10px" }}>{gemCount}</span>
      </div>
    </div>
  )
}

// Coming Soon placeholder
function ComingSoon({
  gem,
  onBack,
  gemCount,
}: {
  gem: (typeof GEMS)[0]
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

      <GemIcon type={gem.id} color={gem.color} size={96} />
      <h1 className="mt-6" style={{ color: gem.color, fontSize: "16px" }}>
        {gem.name}
      </h1>
      <p className="mt-2" style={{ color: COLORS.dimtext, fontSize: "8px" }}>
        {gem.subtitle}
      </p>
      <p className="mt-8" style={{ color: visible ? COLORS.white : COLORS.dimtext, fontSize: "10px" }}>
        LOADING...
      </p>
      <p className="mt-4" style={{ color: COLORS.yellow, fontSize: "8px" }}>
        COMING SOON
      </p>

      {/* Gem counter */}
      <div
        className="fixed bottom-4 right-4 flex items-center gap-2 p-3"
        style={{
          backgroundColor: COLORS.panel,
          border: `3px solid ${gem.color}`,
          boxShadow: `0 0 12px ${gem.color}`,
        }}
      >
        <GemIcon type={gem.id} color={gem.color} size={24} />
        <span style={{ color: gem.color, fontSize: "10px" }}>{gemCount}</span>
      </div>
    </div>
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

// Main GemHub component
export default function GemHub() {
  const [screen, setScreen] = useState<string>("hub")
  const [gemCounts, setGemCounts] = useState<Record<string, number>>({
    diamond: 0,
    ruby: 0,
    emerald: 0,
    topaz: 0,
    amethyst: 0,
  })

  // Auto-increment gem counts
  useEffect(() => {
    const intervals: NodeJS.Timeout[] = []

    GEMS.forEach((gem) => {
      const interval = setInterval(
        () => {
          const increment = Math.floor(Math.random() * 5) + 1
          setGemCounts((prev) => ({
            ...prev,
            [gem.id]: prev[gem.id] + increment,
          }))
        },
        2000 + Math.random() * 2000
      )
      intervals.push(interval)
    })

    return () => intervals.forEach(clearInterval)
  }, [])

  const totalGems = Object.values(gemCounts).reduce((a, b) => a + b, 0)

  const handleGemBurst = (amount: number) => {
    setGemCounts((prev) => ({
      ...prev,
      diamond: prev.diamond + amount,
    }))
  }

  // Render current screen
  if (screen === "sierpinski") {
    return (
      <>
        <CRTOverlay />
        <SierpinskiViz
          onBack={() => setScreen("hub")}
          gemCount={gemCounts.diamond}
          onGemBurst={handleGemBurst}
        />
      </>
    )
  }

  const selectedGem = GEMS.find((g) => g.route === screen)
  if (selectedGem) {
    return (
      <>
        <CRTOverlay />
        <ComingSoon gem={selectedGem} onBack={() => setScreen("hub")} gemCount={gemCounts[selectedGem.id]} />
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
            {GEMS.map((gem) => (
              <GemCard
                key={gem.id}
                gem={gem}
                count={gemCounts[gem.id]}
                onClick={() => setScreen(gem.route)}
              />
            ))}
          </div>
        </main>

        <StatusBar />
      </div>
    </>
  )
}
