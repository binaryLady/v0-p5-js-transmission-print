"use client"

import { useEffect, useRef } from "react"
import p5 from "p5"

// 7-segment display data: each digit defined as line segments
// Segments are normalized coordinates from -1 to 1
// Format: [x1, y1, x2, y2] for each line segment
const numberShapes: number[][][] = [
  // 0
  [
    [-0.5, -1, 0.5, -1],    // top
    [0.5, -1, 0.5, 0],     // top right
    [0.5, 0, 0.5, 1],      // bottom right
    [-0.5, 1, 0.5, 1],     // bottom
    [-0.5, 0, -0.5, 1],    // bottom left
    [-0.5, -1, -0.5, 0],   // top left
  ],
  // 1
  [
    [0.5, -1, 0.5, 0],     // top right
    [0.5, 0, 0.5, 1],      // bottom right
  ],
  // 2
  [
    [-0.5, -1, 0.5, -1],   // top
    [0.5, -1, 0.5, 0],     // top right
    [-0.5, 0, 0.5, 0],     // middle
    [-0.5, 0, -0.5, 1],    // bottom left
    [-0.5, 1, 0.5, 1],     // bottom
  ],
  // 3
  [
    [-0.5, -1, 0.5, -1],   // top
    [0.5, -1, 0.5, 0],     // top right
    [-0.5, 0, 0.5, 0],     // middle
    [0.5, 0, 0.5, 1],      // bottom right
    [-0.5, 1, 0.5, 1],     // bottom
  ],
  // 4
  [
    [-0.5, -1, -0.5, 0],   // top left
    [0.5, -1, 0.5, 0],     // top right
    [-0.5, 0, 0.5, 0],     // middle
    [0.5, 0, 0.5, 1],      // bottom right
  ],
  // 5
  [
    [-0.5, -1, 0.5, -1],   // top
    [-0.5, -1, -0.5, 0],   // top left
    [-0.5, 0, 0.5, 0],     // middle
    [0.5, 0, 0.5, 1],      // bottom right
    [-0.5, 1, 0.5, 1],     // bottom
  ],
  // 6
  [
    [-0.5, -1, 0.5, -1],   // top
    [-0.5, -1, -0.5, 0],   // top left
    [-0.5, 0, 0.5, 0],     // middle
    [0.5, 0, 0.5, 1],      // bottom right
    [-0.5, 1, 0.5, 1],     // bottom
    [-0.5, 0, -0.5, 1],    // bottom left
  ],
  // 7
  [
    [-0.5, -1, 0.5, -1],   // top
    [0.5, -1, 0.5, 0],     // top right
    [0.5, 0, 0.5, 1],      // bottom right
  ],
  // 8
  [
    [-0.5, -1, 0.5, -1],   // top
    [0.5, -1, 0.5, 0],     // top right
    [0.5, 0, 0.5, 1],      // bottom right
    [-0.5, 1, 0.5, 1],     // bottom
    [-0.5, 0, -0.5, 1],    // bottom left
    [-0.5, -1, -0.5, 0],   // top left
    [-0.5, 0, 0.5, 0],     // middle
  ],
  // 9
  [
    [-0.5, -1, 0.5, -1],   // top
    [0.5, -1, 0.5, 0],     // top right
    [-0.5, -1, -0.5, 0],   // top left
    [-0.5, 0, 0.5, 0],     // middle
    [0.5, 0, 0.5, 1],      // bottom right
    [-0.5, 1, 0.5, 1],     // bottom
  ],
]

export default function SloscanSketch() {
  const containerRef = useRef<HTMLDivElement>(null)
  const p5InstanceRef = useRef<p5 | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const sketch = (p: p5) => {
      const WIDTH = 800
      const HEIGHT = 600
      const DIGIT_SCALE = 30
      const SPACING_X = 100
      const SPACING_Y = 120
      const GLOW_LAYERS = 8

      p.setup = () => {
        p.createCanvas(WIDTH, HEIGHT)
        p.colorMode(p.HSB, 360, 100, 100, 100)
        p.noLoop()
      }

      const drawGlowingLine = (
        x1: number,
        y1: number,
        x2: number,
        y2: number,
        hue: number
      ) => {
        // Draw multiple layers for glow effect - outer layers are wider and more transparent
        for (let i = GLOW_LAYERS; i >= 0; i--) {
          const t = i / GLOW_LAYERS
          const weight = p.lerp(2, 20, t)
          const alpha = p.lerp(100, 5, t)
          const saturation = p.lerp(30, 100, t)
          const brightness = 100

          p.strokeWeight(weight)
          p.stroke(hue, saturation, brightness, alpha)
          p.line(x1, y1, x2, y2)
        }

        // Inner white-ish core for extra brightness
        p.strokeWeight(1.5)
        p.stroke(hue, 20, 100, 90)
        p.line(x1, y1, x2, y2)
      }

      const drawDigit = (digit: number, centerX: number, centerY: number) => {
        const hue = (digit * 36) % 360
        const segments = numberShapes[digit]

        for (const seg of segments) {
          const x1 = centerX + seg[0] * DIGIT_SCALE
          const y1 = centerY + seg[1] * DIGIT_SCALE
          const x2 = centerX + seg[2] * DIGIT_SCALE
          const y2 = centerY + seg[3] * DIGIT_SCALE

          drawGlowingLine(x1, y1, x2, y2, hue)
        }
      }

      const drawRainbowBar = () => {
        const barY = HEIGHT - 40
        const barHeight = 20

        for (let x = 0; x < WIDTH; x++) {
          const hue = p.map(x, 0, WIDTH, 0, 360)

          // Draw glow effect for rainbow bar
          for (let i = 4; i >= 0; i--) {
            const t = i / 4
            const alpha = p.lerp(100, 10, t)
            const extraHeight = p.lerp(0, 8, t)

            p.stroke(hue, 90, 100, alpha)
            p.strokeWeight(1)
            p.line(x, barY - extraHeight, x, barY + barHeight + extraHeight)
          }
        }
      }

      p.draw = () => {
        p.background(0)

        // Calculate grid positioning for 5x2 layout
        const cols = 5
        const rows = 2
        const totalWidth = (cols - 1) * SPACING_X
        const totalHeight = (rows - 1) * SPACING_Y
        const startX = (WIDTH - totalWidth) / 2
        const startY = (HEIGHT - totalHeight - 60) / 2 // Account for rainbow bar

        // Draw digits 0-9 in a 5x2 grid
        for (let i = 0; i < 10; i++) {
          const col = i % cols
          const row = Math.floor(i / cols)
          const x = startX + col * SPACING_X
          const y = startY + row * SPACING_Y

          drawDigit(i, x, y)
        }

        // Draw rainbow bar at bottom
        drawRainbowBar()
      }
    }

    // Clean up previous instance if it exists
    if (p5InstanceRef.current) {
      p5InstanceRef.current.remove()
    }

    // Create new p5 instance
    p5InstanceRef.current = new p5(sketch, containerRef.current)

    return () => {
      if (p5InstanceRef.current) {
        p5InstanceRef.current.remove()
        p5InstanceRef.current = null
      }
    }
  }, [])

  return (
    <div className="flex min-h-screen items-center justify-center bg-black p-4">
      <div
        ref={containerRef}
        className="rounded-lg shadow-2xl shadow-purple-500/20"
      />
    </div>
  )
}
