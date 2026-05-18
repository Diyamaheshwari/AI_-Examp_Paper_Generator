import React from 'react';
import { Cookie } from 'lucide-react';
import styles from './CookieConsent.module.css';

const CookieConsent = ({ onAccept }) => {
  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.iconContainer}>
          <Cookie size={48} className={styles.icon} />
        </div>
        <h2 className={styles.title}>Cookie Consent</h2>
        <p className={styles.description}>
          To provide a personalized experience and manage your session for <strong>3 hours</strong>, 
          we store your name and email in a local cookie. We don't share this data with third parties.
        </p>
        <div className={styles.dataBadge}>
          <span>Store: Name & Email</span>
          <span className={styles.dot}>•</span>
          <span>Expiry: 3 Hours</span>
        </div>
        <button className={styles.acceptBtn} onClick={onAccept}>
          Accept & Continue
        </button>
      </div>
    </div>
  );
};

export default CookieConsent;
