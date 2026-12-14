# PoE2 ascendancy icons and trade site fixes
## Bug fixes 🐛
- Adds the missing Path of Exile 2 ascendancy icons to the bookmark folder picker: Disciple of Varashta (Sorceress), Spirit Walker (Huntress) and Martial Artist (Monk)
- Fixes pinning an item in the results panel: the pin button no longer fails with a generic error on the current trade site, whose rendered item moved to the new `.item-popup` markup. The pinned item also renders once instead of twice, and fits the panel width instead of forcing a horizontal scrollbar
- Fixes the trade history titles: the search name, item category and rarity are read from the current trade panel, so entries are labeled again instead of showing only the raw search slug
- Trade history slugs stay on a single truncated line instead of wrapping over several lines

Thanks to @JohnsonMauro for the PoE2 ascendancy icons.
