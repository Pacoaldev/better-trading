// Vendor
import {expect} from 'chai';
import {default as window, reset} from 'ember-window-mock';
import {afterEach, describe, it} from 'mocha';
// Utilities
import {getTradeAppRoot} from 'better-trading/utilities/trade-app-root';
const fakeDocument = (present: string[]): Pick<Document, 'querySelector'> =>
  ({
    querySelector: (selector: string) =>
      present.includes(selector) ? (({id: selector.slice(1)} as unknown) as Element) : null,
  } as Pick<Document, 'querySelector'>);
describe('Unit | Utilities | TradeAppRoot', () => {
  afterEach(() => {
    reset();
  });
  it('should return the trade element on the legacy trade site', () => {
    window.location.hostname = 'www.pathofexile.com';
    const root = (getTradeAppRoot(fakeDocument(['#trade', '#app'])) as unknown) as {id: string};
    expect(root.id).to.equal('trade');
  });
  it('should return nothing on the legacy trade site when the trade app is missing', () => {
    window.location.hostname = 'www.pathofexile.com';
    expect(getTradeAppRoot(fakeDocument(['#app']))).to.equal(null);
  });
  it('should fall back to the app element on the poe2 trade site', () => {
    window.location.hostname = 'pathofexile2.com';
    const root = (getTradeAppRoot(fakeDocument(['#app'])) as unknown) as {id: string};
    expect(root.id).to.equal('app');
  });
  it('should return nothing on the poe2 trade site when the app element is missing', () => {
    window.location.hostname = 'pathofexile2.com';
    expect(getTradeAppRoot(fakeDocument([]))).to.equal(null);
  });
});
