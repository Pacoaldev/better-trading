// Vendor
import {expect} from 'chai';
import {setupTest} from 'ember-mocha';
import {afterEach, beforeEach, describe, it} from 'mocha';
// Types
import Pinnable from 'better-trading/services/item-results/enhancers/pinnable';

// Current trade site markup: the rendered item lives inside the details container
const VUE_ITEM_RESULT = `
<div class="row" bt-enhanced data-id="item-1">
  <div class="middle">
    <div class="item-popup">
      <div class="item-popup__header">
        <div class="item-popup__header-line">Pillar of the Caged God</div>
      </div>
      <div class="item-popup__content">Quarterstaff</div>
    </div>
  </div>
  <div class="details">
    <div class="btns"></div>
    <div class="price">
      <span class="price-label">Exact Price:</span>
    </div>
  </div>
</div>
`;

// Legacy markup: the rendered item is a sibling of the details container
const LEGACY_ITEM_RESULT = `
<div class="row" bt-enhanced data-id="item-2">
  <div class="middle">
    <div class="itemName">Pillar of the Caged God</div>
  </div>
  <div class="itemRendered">
    <div class="itemPopupContainer">rendered</div>
  </div>
  <div class="details">
    <div class="btns"></div>
    <div class="price">
      <span class="price-label">Exact Price:</span>
    </div>
  </div>
</div>
`;

describe('Unit | Services | ItemResults | Enhancers | Pinnable', () => {
  setupTest();

  let service: Pinnable;
  let resultsContainer: HTMLDivElement;

  beforeEach(function () {
    service = this.owner.lookup('service:item-results/enhancers/pinnable');
    resultsContainer = window.document.createElement('div');
    window.document.body.prepend(resultsContainer);
  });

  afterEach(() => {
    resultsContainer.remove();
  });

  const pinFirstResult = () => {
    resultsContainer.insertAdjacentHTML('afterbegin', VUE_ITEM_RESULT);
    const itemElement = resultsContainer.querySelector('[bt-enhanced]') as HTMLElement;
    service.enhance(itemElement);
    (itemElement.querySelector('.bt-pin-button') as HTMLElement).click();
    const [pinnedItem] = service.getPinnedItems();

    return pinnedItem;
  };

  it('should pin the rendered item only once on the current trade markup', () => {
    const pinnedItem = pinFirstResult();

    expect(pinnedItem.detailsElement).to.equal(null);
    expect(pinnedItem.renderedItemElement.className).to.equal('item-popup');
  });

  it('should still pin the details and rendered item apart on the legacy markup', () => {
    resultsContainer.insertAdjacentHTML('afterbegin', LEGACY_ITEM_RESULT);
    const itemElement = resultsContainer.querySelector('[bt-enhanced]') as HTMLElement;
    service.enhance(itemElement);
    (itemElement.querySelector('.bt-pin-button') as HTMLElement).click();
    const [pinnedItem] = service.getPinnedItems();

    expect(pinnedItem.detailsElement?.className).to.equal('middle');
    expect(pinnedItem.renderedItemElement.className).to.equal('itemRendered');
  });
});
