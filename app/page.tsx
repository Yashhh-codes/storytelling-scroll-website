import Navbar from '@/components/Navbar';
import ScrollytellingCanvas from '@/components/ScrollytellingCanvas';
import styles from './page.module.css';

export default function Home() {
  return (
    <main className={styles.main}>
      <Navbar />
      <ScrollytellingCanvas />
      
      {/* Footer / Final Sections could go here */}
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <p>© 2026 Sony Electronics Inc. All rights reserved.</p>
          <div className={styles.footerLinks}>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Support</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
