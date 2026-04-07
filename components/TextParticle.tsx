"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"

interface Particle {
  x: number
  y: number
  size: number
  baseX: number
  baseY: number
  density: number
  color: string
}

interface TextParticleAnimationProps {
  text: string
  fontSize?: number
  fontFamily?: string
  particleSize?: number
  particleColor?: string
  particleDensity?: number
  backgroundColor?: string
  className?: string
}

export function TextParticle({
  text,
  fontSize = 60,
  fontFamily = "Inter, sans-serif",
  particleSize = 1.2,
  particleColor = "#ffffff",
  particleDensity = 4,
  backgroundColor = "transparent",
  className = "",
}: TextParticleAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [particles, setParticles] = useState<Particle[]>([])
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })
  const [mouse, setMouse] = useState({ x: null as number | null, y: null as number | null })
  const animationRef = useRef<number | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d", { willReadFrequently: true })
    if (!ctx) return

    const init = async () => {
      if (typeof document !== 'undefined' && 'fonts' in document) {
        await (document as any).fonts.ready;
      }

      ctx.font = `bold ${fontSize}px ${fontFamily}`
      const metrics = ctx.measureText(text)
      const textWidth = Math.ceil(metrics.width)
      const textHeight = fontSize * 1.8 // More height padding for descenders and accents
      
      const dpr = window.devicePixelRatio || 1;
      
      // Increased safety padding to 80px to prevent clipping
      const finalWidth = textWidth + 80;
      const finalHeight = textHeight + 40;
      
      canvas.width = finalWidth * dpr;
      canvas.height = finalHeight * dpr;
      canvas.style.width = `${finalWidth}px`;
      canvas.style.height = `${finalHeight}px`;
      
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      setDimensions({ width: finalWidth, height: finalHeight });
      
      initParticles(finalWidth, finalHeight);
    }

    const initParticles = (width: number, height: number) => {
      ctx.clearRect(0, 0, width, height)
      ctx.font = `bold ${fontSize}px ${fontFamily}`
      ctx.fillStyle = "black"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"

      const x = width / 2
      const y = height / 2

      ctx.fillText(text, x, y)

      const dpr = window.devicePixelRatio || 1;
      const textCoordinates = ctx.getImageData(0, 0, width * dpr, height * dpr)
      const newParticles: Particle[] = []
      const step = Math.max(1, Math.floor(particleDensity * dpr));

      for (let py = 0; py < textCoordinates.height; py += step) {
        for (let px = 0; px < textCoordinates.width; px += step) {
          const index = (py * textCoordinates.width + px) * 4
          const alpha = textCoordinates.data[index + 3]

          if (alpha > 128) {
            newParticles.push({
              x: px / dpr,
              y: py / dpr,
              size: particleSize,
              baseX: px / dpr,
              baseY: py / dpr,
              density: Math.random() * 30 + 1,
              color: particleColor,
            })
          }
        }
      }

      setParticles(newParticles)
      ctx.clearRect(0, 0, width, height)
    }

    init();
    
    window.addEventListener("resize", init)
    return () => {
      window.removeEventListener("resize", init)
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [text, fontSize, fontFamily, particleSize, particleColor, particleDensity])

  useEffect(() => {
    if (particles.length === 0) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const animate = () => {
      ctx.clearRect(0, 0, dimensions.width, dimensions.height)
      
      particles.forEach((particle) => {
        let dx = 0, dy = 0, distance = 0, forceX = 0, forceY = 0

        if (mouse.x !== null && mouse.y !== null) {
          dx = mouse.x - particle.x
          dy = mouse.y - particle.y
          distance = Math.sqrt(dx * dx + dy * dy)
          if (distance < 80) {
            forceX = (dx / distance) * 2.5
            forceY = (dy / distance) * 2.5
          }
        }

        const moveX = forceX + (particle.baseX - particle.x) * 0.08
        const moveY = forceY + (particle.baseY - particle.y) * 0.08
        particle.x += moveX
        particle.y += moveY

        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
        ctx.fillStyle = particle.color
        ctx.fill()
      })
      animationRef.current = requestAnimationFrame(animate)
    }

    animate()
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [particles, mouse, dimensions])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    setMouse({ x: e.clientX - rect.left, y: e.clientY - rect.top })
  }

  return (
    <div 
      className={`inline-block relative ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setMouse({ x: null, y: null })}
      style={{ verticalAlign: 'middle' }}
    >
      <canvas ref={canvasRef} className="block pointer-events-none" />
      <span className="sr-only">{text}</span>
    </div>
  )
}
