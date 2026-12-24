import { MODULE_ID } from "./constants.js";
import { TradeWorkspace } from "./ui/trade-workspace.js";
import { StorageService } from "./services/storage-service.js";

Hooks.once("init", () => {
  console.info(`${MODULE_ID} | Initializing`);
});

Hooks.once("ready", () => {
  console.info(`${MODULE_ID} | Ready`, {
    foundry: game.version,
    system: game.system.id,
    systemVersion: game.system.version
  });

  game.modules.get(MODULE_ID).api = {
    openGMWorkspace: () => new TradeWorkspace().render(true),
    storage: StorageService
  };

  if (game.user.isGM) {
    game.settings.register(MODULE_ID, "showToolbarButton", {
      name: "Show GM toolbar button",
      hint: "Show a button in the scene controls to open the shop and container workspace.",
      scope: "client",
      config: true,
      type: Boolean,
      default: true,
      onChange: () => ui.controls?.render()
    });
  }
});

Hooks.on("getSceneControlButtons", (controls) => {
  if (!game.user.isGM || !game.settings.get(MODULE_ID, "showToolbarButton")) return;

  const tools = controls.tokens?.tools;
  if (!tools) return;

  tools["trade-containers"] = {
    name: "trade-containers",
    title: "Trade & Containers",
    icon: "fas fa-store",
    button: true,
    onClick: () => new TradeWorkspace().render(true)
  };
});
