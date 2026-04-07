'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import { useScroll, useTransform, motion } from 'framer-motion';
import styles from './ScrollytellingCanvas.module.css';
import WordParticleText from './WordParticleText';

const TOTAL_FRAMES = 240;

export default function ScrollytellingCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);

  const { scrollYProgress } = useScroll();

  // Map scroll progress [0, 1] to frame index [0, 239]
  const frameIndex = useTransform(scrollYProgress, [0, 1], [0, TOTAL_FRAMES - 1]);

  // Preload images
  useEffect(() => {
    let loadedCount = 0;
    const preloadImages = async () => {
      const loadedImages: HTMLImageElement[] = [];
      for (let i = 1; i <= TOTAL_FRAMES; i++) {
        const img = new Image();
        // Frame naming: ezgif-frame-001.jpg, ezgif-frame-002.jpg ...
        const frameNumber = i.toString().padStart(3, '0');
        img.src = `/images/sequence/ezgif-frame-${frameNumber}.jpg`;
        
        img.onload = () => {
          loadedCount++;
          setLoadProgress(Math.floor((loadedCount / TOTAL_FRAMES) * 100));
          if (loadedCount === TOTAL_FRAMES) {
            setIsLoaded(true);
          }
        };
        loadedImages.push(img);
      }
      setImages(loadedImages);
    };

    preloadImages();
  }, []);

  // Draw current frame to canvas
  useEffect(() => {
    if (!isLoaded || images.length === 0) return;

    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const render = (index: number) => {
      const img = images[Math.floor(index)];
      if (!img) return;

      // Handle responsive scaling: contain the image in the canvas
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const imgRatio = img.width / img.height;
      const canvasRatio = canvasWidth / canvasHeight;

      let drawWidth, drawHeight, offsetX, offsetY;

      if (imgRatio > canvasRatio) {
        drawWidth = canvasWidth;
        drawHeight = canvasWidth / imgRatio;
        offsetX = 0;
        offsetY = (canvasHeight - drawHeight) / 2;
      } else {
        drawWidth = canvasHeight * imgRatio;
        drawHeight = canvasHeight;
        offsetX = (canvasWidth - drawWidth) / 2;
        offsetY = 0;
      }

      context.clearRect(0, 0, canvasWidth, canvasHeight);
      context.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    };

    let animationFrameId: number;
    let lastRenderedIndex = -1;

    const tick = () => {
      const currentIndex = Math.floor(frameIndex.get());
      if (currentIndex !== lastRenderedIndex) {
        render(currentIndex);
        lastRenderedIndex = currentIndex;
      }
      animationFrameId = requestAnimationFrame(tick);
    };

    tick();

    return () => cancelAnimationFrame(animationFrameId);
  }, [isLoaded, images, frameIndex]);

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
        // Re-render current frame on resize
        const currentFrame = Math.floor(frameIndex.get());
        if (images[currentFrame]) {
           // We'd need to trigger a render here, but the scrollIndex will trigger it shortly
        }
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isLoaded, images, frameIndex]);

  return (
    <div ref={containerRef} className={styles.scrollContainer}>
      <div className={styles.stickyWrapper}>
        {!isLoaded && (
          <div className={styles.loader}>
            <div className={styles.loaderContent}>
              <h2 className="premium-gradient-text">Get ready for the cinematic experience</h2>
              <div className={styles.progressBar}>
                <div 
                  className={styles.progressFill} 
                  style={{ width: `${loadProgress}%` }}
                />
              </div>
              <p>{loadProgress}%</p>
            </div>
          </div>
        )}
        <canvas 
          ref={canvasRef} 
          className={styles.canvas} 
          style={{ opacity: isLoaded ? 1 : 0 }}
        />
        
        {/* Story Overlays will be placed here */}
        <div className={styles.overlays}>
          {isLoaded && <StoryContent scrollYProgress={scrollYProgress} />}
        </div>
      </div>
    </div>
  );
}

function StoryContent({ scrollYProgress }: { scrollYProgress: any }) {
  // Story beats synchronized with progress - added strict gaps and larger travel distance
  const heroOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0], { clamp: true });
  const heroY = useTransform(scrollYProgress, [0, 0.12], [0, -100]);
  const heroVisibility = useTransform(scrollYProgress, (v: any) => v > 0.12 ? "hidden" : "visible");

  const engineeringOpacity = useTransform(scrollYProgress, [0.18, 0.28, 0.35, 0.42], [0, 1, 1, 0], { clamp: true });
  const engineeringX = useTransform(scrollYProgress, [0.18, 0.28, 0.35, 0.42], [-100, 0, 0, -100]);
  const engineeringVisibility = useTransform(scrollYProgress, (v: any) => (v < 0.18 || v > 0.42) ? "hidden" : "visible");

  const noiseOpacity = useTransform(scrollYProgress, [0.48, 0.58, 0.65, 0.72], [0, 1, 1, 0], { clamp: true });
  const noiseX = useTransform(scrollYProgress, [0.48, 0.58, 0.65, 0.72], [100, 0, 0, 100]);
  const noiseVisibility = useTransform(scrollYProgress, (v: any) => (v < 0.48 || v > 0.72) ? "hidden" : "visible");

  const soundOpacity = useTransform(scrollYProgress, [0.77, 0.85, 0.9, 0.93], [0, 1, 1, 0], { clamp: true });
  const soundY = useTransform(scrollYProgress, [0.77, 0.85, 0.9, 0.93], [100, 0, 0, -100]);
  const soundVisibility = useTransform(scrollYProgress, (v: any) => (v < 0.77 || v > 0.93) ? "hidden" : "visible");

  const finalOpacity = useTransform(scrollYProgress, [0.96, 1], [0, 1], { clamp: true });
  const finalScale = useTransform(scrollYProgress, [0.96, 1], [0.9, 1]);
  const finalVisibility = useTransform(scrollYProgress, (v: any) => v < 0.96 ? "hidden" : "visible");

  return (
    <>
      {/* 0-15%: HERO */}
      <motion.div className={styles.storySection} style={{ opacity: heroOpacity, y: heroY, visibility: heroVisibility as any }}>
        <h1 className={styles.heroTitle} style={{ height: 'auto', width: '100%', maxWidth: '1200px', display: 'flex', justifyContent: 'center' }}>
          <WordParticleText text="Sony WH-1000XM6" fontSize={80} />
        </h1>
        <p className={styles.heroSubtitle}>Silence, perfected.</p>
        <p className={styles.heroDetail}>Flagship wireless noise cancelling, re-engineered for a world that never stops.</p>
      </motion.div>

      {/* 15-40%: ENGINEERING REVEAL */}
      <motion.div className={`${styles.storySection} ${styles.left}`} style={{ opacity: engineeringOpacity, x: engineeringX, visibility: engineeringVisibility as any }}>
        <h2 className={styles.sectionTitle} style={{ height: 'auto', width: '100%', display: 'flex', justifyContent: 'flex-start' }}>
          <WordParticleText text="Precision-engineered for silence." fontSize={52} />
        </h2>
        <p className={styles.sectionBody}>Custom drivers, sealed acoustic chambers, and optimized airflow deliver studio-grade clarity.</p>
        <p className={styles.sectionBody}>Every component is tuned for balance, power, and comfort—hour after hour.</p>
      </motion.div>

      {/* 40-65%: NOISE CANCELLING */}
      <motion.div className={`${styles.storySection} ${styles.right}`} style={{ opacity: noiseOpacity, x: noiseX, visibility: noiseVisibility as any }}>
        <h2 className={styles.sectionTitle} style={{ height: 'auto', width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
          <WordParticleText text="Adaptive noise cancelling, redefined." fontSize={48} />
        </h2>
        <ul className={styles.featureList}>
          <li>Multi-microphone array listens in every direction.</li>
          <li>Real-time noise analysis adjusts to your environment.</li>
          <li>Your music stays pure—planes, trains, and crowds fade away.</li>
        </ul>
      </motion.div>

      {/* 65-85%: SOUND QUALITY */}
      <motion.div className={styles.storySection} style={{ opacity: soundOpacity, y: soundY, visibility: soundVisibility as any }}>
        <h2 className={styles.sectionTitle} style={{ height: 'auto', width: '100%', display: 'flex', justifyContent: 'center' }}>
          <WordParticleText text="Immersive, lifelike sound." fontSize={52} />
        </h2>
        <p className={styles.sectionBody}>High-performance drivers unlock detail, depth, and texture in every track.</p>
        <p className={styles.sectionBody}>AI-enhanced upscaling restores clarity to compressed audio, so every note feels alive.</p>
      </motion.div>

      {/* 85-100%: REASSEMBLY & CTA */}
      <motion.div className={styles.storySection} style={{ opacity: finalOpacity, scale: finalScale, visibility: finalVisibility as any }}>
        <h2 className={styles.finalTitle} style={{ height: 'auto', width: '100%', display: 'flex', justifyContent: 'center' }}>
          <WordParticleText text="Hear everything. Feel nothing else." fontSize={72} />
        </h2>
        <p className={styles.finalSubtitle}>WH-1000XM6. Designed for focus, crafted for comfort.</p>
        <div className={styles.actionGroup}>
          <button className={styles.primaryCta}>Experience WH-1000XM6</button>
          <button className={styles.secondaryCta}>See full specs</button>
        </div>
      </motion.div>
    </>
  );
}
