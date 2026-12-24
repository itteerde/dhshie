import { MODULE_ID, CONTAINER_TYPES } from "../constants.js";
import { StorageService } from "../services/storage-service.js";
import { CatalogueService } from "../services/catalogue-service.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export class TradeWorkspace extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "trade-containers-workspace",
    tag: "section",
    window: {
      title: "Trade & Containers",
      icon: "fas fa-store",
      resizable: true
    },
    position: {
      width: 1120,
      height: 760
    },
    actions: {
      createShop: TradeWorkspace.createShop,
      createChest: TradeWorkspace.createChest,
      refresh: TradeWorkspace.refresh,
      selectContainer: TradeWorkspace.selectContainer,
      cloneContainer: TradeWorkspace.cloneContainer,
      deleteContainer: TradeWorkspace.deleteContainer,
      addInventoryEntry: TradeWorkspace.addInventoryEntry,
      removeInventoryEntry: TradeWorkspace.removeInventoryEntry,
      saveContainer: TradeWorkspace.saveContainer
    }
  };

  static PARTS = {
    main: {
      template: `modules/${MODULE_ID}/templates/workspace.hbs`
    }
  };

  constructor(options = {}) {
    super(options);
    this.selectedId = null;
    this.catalogue = [];
    this.search = "";
    this.typeFilter = "";
  }

  async _prepareContext() {
    const containers = await StorageService.listContainers();
    if (!this.selectedId && containers.length) this.selectedId = containers[0].id;
    const selected = containers.find(c => c.id === this.selectedId) ?? null;
    this.catalogue = await CatalogueService.search({
      query: this.search,
      type: this.typeFilter,
      limit: 150
    });

    return {
      containers,
      selected,
      catalogue: this.catalogue,
      itemTypes: game.documentTypes.Item,
      isGM: game.user.isGM,
      hasSelection: Boolean(selected),
      json: JSON.stringify(selected, null, 2)
    };
  }

  static async createShop(_event, _target) {
    const record = await StorageService.createContainer({
      name: "New Shop",
      type: CONTAINER_TYPES.SHOP
    });
    this.selectedId = record.id;
    await this.render(true);
  }

  static async createChest(_event, _target) {
    const record = await StorageService.createContainer({
      name: "New Chest",
      type: CONTAINER_TYPES.CHEST
    });
    this.selectedId = record.id;
    await this.render(true);
  }

  static async refresh(_event, _target) {
    await this.render(true);
  }

  static async selectContainer(_event, target) {
    this.selectedId = target.dataset.containerId;
    await this.render(true);
  }

  static async cloneContainer(_event, _target) {
    if (!this.selectedId) return;
    const clone = await StorageService.cloneContainer(this.selectedId);
    this.selectedId = clone.id;
    await this.render(true);
  }

  static async deleteContainer(_event, _target) {
    if (!this.selectedId) return;
    const confirmed = await foundry.applications.api.DialogV2.confirm({
      window: { title: "Delete shop/container?" },
      content: "<p>This deletes its module page and inventory definition. It does not delete the referenced Items.</p>"
    });
    if (!confirmed) return;
    await StorageService.deleteContainer(this.selectedId);
    this.selectedId = null;
    await this.render(true);
  }

  static async addInventoryEntry(_event, target) {
    const uuid = target.dataset.itemUuid;
    const item = await fromUuid(uuid);
    if (!item || !this.selectedId) return;
    const record = (await StorageService.listContainers()).find(c => c.id === this.selectedId);
    if (!record) return;
    record.items.push({
      id: foundry.utils.randomID(),
      itemUuid: uuid,
      name: item.name,
      img: item.img,
      type: item.type,
      quantity: 1,
      priceOverride: null,
      notes: ""
    });
    await StorageService.updateContainer(record.id, { items: record.items });
    await this.render(true);
  }

  static async removeInventoryEntry(_event, target) {
    const entryId = target.dataset.entryId;
    const record = (await StorageService.listContainers()).find(c => c.id === this.selectedId);
    if (!record) return;
    await StorageService.updateContainer(record.id, {
      items: record.items.filter(entry => entry.id !== entryId)
    });
    await this.render(true);
  }

  static async saveContainer(_event, _target) {
    const form = this.element.querySelector("form[data-container-form]");
    if (!form || !this.selectedId) return;
    const data = new FormData(form);
    await StorageService.updateContainer(this.selectedId, {
      name: String(data.get("name") ?? "").trim() || "Unnamed",
      description: String(data.get("description") ?? ""),
      pricing: {
        enabled: data.get("pricingEnabled") === "on",
        shopMultiplier: Math.max(0, Number(data.get("shopMultiplier") ?? 1))
      }
    });
    ui.notifications.info("Shop/container saved.");
    await this.render(true);
  }

  _onRender(context, options) {
    super._onRender(context, options);
    const search = this.element.querySelector("[name=catalogueSearch]");
    const type = this.element.querySelector("[name=typeFilter]");
    search?.addEventListener("input", foundry.utils.debounce(async (event) => {
      this.search = event.target.value;
      await this.render(true);
    }, 250));
    type?.addEventListener("change", async (event) => {
      this.typeFilter = event.target.value;
      await this.render(true);
    });
  }
}
