import Image from 'next/image';
import { existsSync } from 'node:fs';
import path from 'node:path';
import gs from '@/assets/gs.png';
import styles from './ComingSoon.module.css';

interface ComingSoonProps {
  locale: string;
  storeName?: string;
  logoUrl?: string;
}

export default function ComingSoon({ locale, storeName, logoUrl }: ComingSoonProps) {
  const ar = locale === 'ar';
  const clientLogo = existsSync(path.join(process.cwd(), 'public', 'logo.png')) ? '/logo.png' : logoUrl;
  const message = ar ? 'قريبًا' : 'Coming Soon';

  return (
    <section data-coming-soon className={styles.screen}>
      <div className={styles.band} aria-hidden="true">
        <div className={styles.track}>
          {[0, 1].map(group => (
            <div key={group} className={styles.group}>
              {Array.from({ length: 8 }, (_, index) => <span key={index}>{message}</span>)}
            </div>
          ))}
        </div>
      </div>
      <div className={styles.center}>
        <div className={styles.brand}>
          {clientLogo ? (
            <Image src={clientLogo} width={150} height={10} alt={storeName || (ar ? 'شعار المتجر' : 'Store logo')} unoptimized />
          ) : storeName ? <span>{storeName}</span> : null}
        </div>
        <h1 className={styles.title}>
          {ar ? <>الافتتاح<br />قريبًا!</> : <>Launching<br />Soon!</>}
        </h1>
      </div>
      <div className={`${styles.band} ${styles.credit}`} aria-label="Website by Genius System">
        <div className={`${styles.track} ${styles.reverse}`} aria-hidden="true">
          {[0, 1].map(group => (
            <div key={group} className={styles.group}>
              {Array.from({ length: 8 }, (_, index) => (
                <span key={index}><span className={styles.poweredBy}>Powered by</span><Image src={gs} alt="" unoptimized /></span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
