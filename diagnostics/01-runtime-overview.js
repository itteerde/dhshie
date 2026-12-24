// Read-only Foundry macro. Run as GM in a test world.
// Dumps system/version, document types, packs and world Item summary.
(async () => {
  const report = {
    foundry: { version: game.version, release: game.release },
    system: { id: game.system.id, version: game.system.version },
    itemTypes: game.documentTypes.Item,
    actorTypes: game.documentTypes.Actor,
    worldItems: game.items.contents.map(i => ({
      name: i.name, type: i.type, uuid: i.uuid, system: i.system
    })),
    packs: Array.from(game.packs.values()).map(p => ({
      collection: p.collection, documentName: p.documentName,
      indexSize: p.index?.size ?? null
    }))
  };
  console.log(JSON.stringify(report, null, 2));
  return report;
})();
