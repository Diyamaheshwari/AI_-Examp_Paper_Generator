/**
 * Cookie Utilities for Session Management
 */

/**
 * Sets a cookie with user information
 * @param {string} name 
 * @param {string} email 
 * @param {number} hours 
 */
export const setConsentCookie = (name, email, hours = 3) => {
  const data = JSON.stringify({ name, mailid: email });
  const expires = new Date();
  expires.setHours(expires.getHours() + hours);
  
  document.cookie = `user_session_data=${encodeURIComponent(data)}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
};

/**
 * Retrieves the consent cookie if it exists
 * @returns {object|null}
 */
export const getConsentCookie = () => {
  const name = "user_session_data=";
  const decodedCookie = decodeURIComponent(document.cookie);
  const ca = decodedCookie.split(';');
  
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') {
      c = c.substring(1);
    }
    if (c.indexOf(name) === 0) {
      try {
        return JSON.parse(c.substring(name.length, c.length));
      } catch (e) {
        return null;
      }
    }
  }
  return null;
};

/**
 * Clears the consent cookie
 */
export const deleteConsentCookie = () => {
  document.cookie = "user_session_data=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
};
