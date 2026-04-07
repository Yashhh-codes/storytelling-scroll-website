'use client';

import React from 'react';

interface MagneticTextProps {
  children: string;
}

export default function MagneticText({ children }: MagneticTextProps) {
  if (typeof children !== 'string') {
    return <>{children}</>;
  }

  const words = children.split(' ');

  return (
    <span style={{ display: 'inline-block', flexWrap: 'wrap' }}>
      {words.map((word, wordIndex) => (
        <span key={wordIndex} style={{ display: 'inline-block', whiteSpace: 'nowrap', marginRight: wordIndex !== words.length - 1 ? '0.3em' : '0' }}>
          {word.split('').map((char, charIndex) => (
            <span
              key={charIndex}
              className="magnetic-char"
              style={{ 
                display: 'inline-block', 
                position: 'relative', 
                willChange: 'transform'
              }}
            >
              {char}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}
