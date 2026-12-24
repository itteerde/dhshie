// Read-only. Run in a test world with a test character selected.
// Select the Actor in the sidebar first, or set actorName below.
(async () => {
  const actorName = "";
  const actor = (actorName
    ? game.actors.getName(actorName)
    : canvas.tokens.controlled[0]?.actor)
    ?? game.user.character;

  if (!actor) {
    ui.notifications.warn("Select a token with an Actor, assign a user character, or set actorName in this macro.");
    return;
  }

  const report = {
    name: actor.name,
    type: actor.type,
    uuid: actor.uuid,
    system: foundry.utils.deepClone(actor.system),
    items: actor.items.contents.map(item => ({
      name: item.name,
      type: item.type,
      id: item.id,
      uuid: item.uuid,
      system: foundry.utils.deepClone(item.system),
      flags: foundry.utils.deepClone(item.flags),
      sort: item.sort
    })),
    documentSchema: {
      actorClass: actor.constructor.name,
      itemClass: actor.items.contents[0]?.constructor.name ?? null
    }
  };
  console.log(JSON.stringify(report, null, 2));
  return report;
})();
