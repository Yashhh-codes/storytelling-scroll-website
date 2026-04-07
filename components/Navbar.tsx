'use client';

import Link from 'next/link';
import styles from './Navbar.module.css';
import { useScroll, useTransform, motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const { scrollY } = useScroll();
  const [hasScrolled, setHasScrolled] = useState(false);

  // Apple-style fade in after small scroll
  const opacity = useTransform(scrollY, [0, 50], [0, 1]);
  const translateY = useTransform(scrollY, [0, 50], [-10, 0]);

  useEffect(() => {
    const handleScroll = () => {
      setHasScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.nav 
      className={`${styles.nav} ${hasScrolled ? styles.scrolled : ''}`}
      style={{ opacity, y: translateY }}
    >
      <div className={styles.container}>
        <div className={styles.logo}>
          <Link href="/">Sony WH-1000XM6</Link>
        </div>
        
        <div className={styles.links}>
          <Link href="#" className={styles.link}>Overview</Link>
          <Link href="#" className={styles.link}>Technology</Link>
          <Link href="#" className={styles.link}>Noise Cancelling</Link>
          <Link href="#" className={styles.link}>Specs</Link>
          <Link href="#" className={styles.link}>Buy</Link>
        </div>

        <div className={styles.cta}>
          <button className={styles.button}>
            Experience WH-1000XM6
          </button>
        </div>
      </div>
    </motion.nav>
  );
}
