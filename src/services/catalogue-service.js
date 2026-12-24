/**
 * Catalogue records intentionally contain only index-level data.
 * Compendium documents are not imported just to populate the GM browser.
 */
export class CatalogueService {
  static async search({ query = "", type = "", pack = "", limit = 100 } = {}) {
    const needle = query.trim().toLocaleLowerCase();
    const results = [];

    for (const item of game.items.contents) {
      if (type && item.type !== type) continue;
      const record = this.#worldRecord(item);
      if (this.#matches(record, needle)) results.push(record);
    }

    for (const compendium of game.packs.values()) {
      if (compendium.documentName !== "Item") continue;
      if (pack && compendium.collection !== pack) continue;
      let index;
      try {
        index = await compendium.getIndex({
          fields: ["name", "type", "img", "system.description"]
        });
      } catch (error) {
        console.warn("Trade & Containers | Could not index pack", compendium.collection, error);
        continue;
      }

      for (const entry of index) {
        if (type && entry.type !== type) continue;
        const record = {
          id: entry._id,
          uuid: `Compendium.${compendium.collection}.Item.${entry._id}`,
          name: entry.name,
          type: entry.type,
          img: entry.img,
          source: compendium.collection,
          sourceLabel: compendium.title,
          isWorld: false
        };
        if (this.#matches(record, needle)) results.push(record);
      }
    }

    return results
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, Math.max(1, limit));
  }

  static #worldRecord(item) {
    return {
      id: item.id,
      uuid: item.uuid,
      name: item.name,
      type: item.type,
      img: item.img,
      source: "world",
      sourceLabel: "World",
      isWorld: true
    };
  }

  static #matches(record, needle) {
    if (!needle) return true;
    return `${record.name} ${record.type} ${record.sourceLabel}`
      .toLocaleLowerCase().includes(needle);
  }
}
