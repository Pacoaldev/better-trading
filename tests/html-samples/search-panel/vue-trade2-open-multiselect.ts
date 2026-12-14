export default `
<div class="search-panel">
  <div class="search-bar">
    <div class="search-left">
      <div class="multiselect multiselect--active search-select">
        <div class="multiselect__tags">
          <input name="" type="text" autocomplete="off" placeholder="Search Items..." class="multiselect__input" value="">
        </div>
      </div>
    </div>
  </div>
  <div class="search-advanced-items">
    <div class="filter-group">
      <div class="filter-property">
        <div class="multiselect multiselect--active filter-select">
          <div class="multiselect__tags">
            <input type="text" class="multiselect__input" value="" placeholder="Dagger">
          </div>
          <ul class="multiselect__content">
            <li class="multiselect__element" aria-selected="true"><span class="multiselect__option multiselect__option--selected">Dagger</span></li>
          </ul>
        </div>
      </div>
      <div class="filter-property">
        <div class="multiselect multiselect--active filter-select">
          <div class="multiselect__tags">
            <input type="text" class="multiselect__input" value="" placeholder="Rare">
          </div>
          <ul class="multiselect__content">
            <li class="multiselect__element" aria-selected="true"><span class="multiselect__option multiselect__option--selected">Rare</span></li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</div>
`;
