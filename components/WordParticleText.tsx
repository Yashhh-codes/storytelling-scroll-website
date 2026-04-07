"use client"

import React from 'react';
import { TextParticle } from './TextParticle';

interface WordParticleTextProps {
  text: string;
  fontSize?: number;
  particleColor?: string;
  className?: string;
}

export default function WordParticleText({ 
  text, 
  fontSize = 60, 
  particleColor = "#ffffff", 
  className = "" 
}: WordParticleTextProps) {
  const [activeFontSize, setActiveFontSize] = React.useState(fontSize);
  const words = text.split(' ');

  React.useEffect(() => {
    const handleResize = () => {
      // Scale down font size for mobile screens (under 768px)
      if (window.innerWidth < 768) {
        setActiveFontSize(Math.max(24, Math.floor(fontSize * 0.6)));
      } else if (window.innerWidth < 1024) {
        setActiveFontSize(Math.max(32, Math.floor(fontSize * 0.8)));
      } else {
        setActiveFontSize(fontSize);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [fontSize]);

  return (
    <span 
      className={`inline-flex flex-wrap justify-center items-center gap-x-[0.2em] gap-y-[0.1em] ${className}`}
      style={{ 
        width: '100%', 
        maxWidth: '100%', 
        textAlign: 'center',
        margin: '0 auto',
        pointerEvents: 'none'
      }}
    >
      {words.map((word, index) => (
        <span key={index} className="inline-block" style={{ pointerEvents: 'auto' }}>
          <TextParticle 
            text={word} 
            fontSize={activeFontSize} 
            particleColor={particleColor}
            particleDensity={activeFontSize > 40 ? 4 : 3}
          />
        </span>
      ))}
    </span>
  );
}

