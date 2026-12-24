// Read-only. Dumps representative item system schemas from selected Daggerheart packs.
// Limit is intentionally small. Redact anything private before sharing.
(async () => {
  const packNames = [
    "daggerheart.weapons",
    "daggerheart.armors",
    "daggerheart.consumables",
    "daggerheart.loot"
  ];
  const result = {};
  for (const name of packNames) {
    const pack = game.packs.get(name);
    if (!pack || pack.documentName !== "Item") continue;
    const index = await pack.getIndex();
    const sample = index.contents.slice(0, 3);
    result[name] = [];
    for (const entry of sample) {
      const doc = await pack.getDocument(entry._id);
      result[name].push({
        name: doc.name,
        type: doc.type,
        system: foundry.utils.deepClone(doc.system),
        flags: foundry.utils.deepClone(doc.flags),
        uuid: doc.uuid
      });
    }
  }
  console.log(JSON.stringify(result, null, 2));
  return result;
})();
