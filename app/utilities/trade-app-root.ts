// Vendor
import window from 'ember-window-mock';
// Constants
const POE2_HOSTNAME_PATTERN = /(^|\.)pathofexile2\.com$/;
/**
 * Resolves the DOM root holding the trade application.
 *
 * The legacy trade sites (pathofexile.com/trade and pathofexile.com/trade2) mount the trade
 * app inside `#trade`. The PoE2 trade site (pathofexile2.com/trade) renders it straight into
 * `#app`, so `#trade` never exists there.
 */
export const getTradeAppRoot = (
  documentRoot: Pick<Document, 'querySelector'> = window.document
): HTMLElement | null => {
  const tradeElement = documentRoot.querySelector<HTMLElement>('#trade');
  if (tradeElement) return tradeElement;
  if (!POE2_HOSTNAME_PATTERN.test(window.location.hostname)) return null;
  return documentRoot.querySelector<HTMLElement>('#app');
};
