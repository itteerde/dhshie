import { MODULE_ID, STORAGE_NAME, SCHEMA_VERSION, CONTAINER_TYPES } from "../constants.js";

const FLAG = "state";

function initialState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    containers: {},
    transactions: {},
    updatedAt: new Date().toISOString()
  };
}

export class StorageService {
  static get host() {
    return game.journal?.find(entry =>
      entry.getFlag(MODULE_ID, "storageHost") === true
    ) ?? null;
  }

  static async ensureHost() {
    if (!game.user.isGM) throw new Error("Only a GM can initialize module storage.");
    let host = this.host;
    if (host) return host;

    host = await JournalEntry.create({
      name: STORAGE_NAME,
      ownership: { default: 0 },
      flags: {
        [MODULE_ID]: {
          storageHost: true,
          [FLAG]: initialState()
        }
      }
    });
    return host;
  }

  static async readState() {
    const host = this.host;
    if (!host) return initialState();
    return foundry.utils.deepClone(host.getFlag(MODULE_ID, FLAG) ?? initialState());
  }

  static async writeState(state) {
    if (!game.user.isGM) throw new Error("Only a GM can modify module storage.");
    const host = await this.ensureHost();
    const next = {
      ...state,
      schemaVersion: SCHEMA_VERSION,
      updatedAt: new Date().toISOString()
    };
    await host.setFlag(MODULE_ID, FLAG, next);
    return next;
  }

  static async listContainers() {
    const state = await this.readState();
    return Object.values(state.containers).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }

  static async createContainer({ name, type = CONTAINER_TYPES.SHOP }) {
    if (!game.user.isGM) throw new Error("Only a GM can create shops and containers.");
    const host = await this.ensureHost();
    const page = await host.createEmbeddedDocuments("JournalEntryPage", [{
      name,
      type: "text",
      text: { content: "", format: 1 },
      ownership: { default: 0 }
    }]);

    const pageDoc = page[0];
    const record = {
      id: foundry.utils.randomID(),
      pageId: pageDoc.id,
      name,
      type,
      description: "",
      image: "",
      items: [],
      relationships: [],
      pricing: {
        enabled: type === CONTAINER_TYPES.SHOP,
        shopMultiplier: 1
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const state = await this.readState();
    state.containers[record.id] = record;
    await this.writeState(state);
    await pageDoc.setFlag(MODULE_ID, "containerId", record.id);
    return record;
  }

  static async updateContainer(id, patch) {
    const state = await this.readState();
    const current = state.containers[id];
    if (!current) throw new Error(`Unknown container: ${id}`);
    const next = {
      ...current,
      ...foundry.utils.deepClone(patch),
      id,
      updatedAt: new Date().toISOString()
    };
    state.containers[id] = next;
    await this.writeState(state);
    return next;
  }

  static async deleteContainer(id) {
    if (!game.user.isGM) throw new Error("Only a GM can delete shops and containers.");
    const state = await this.readState();
    const record = state.containers[id];
    if (!record) return false;

    const host = this.host;
    const page = host?.pages.get(record.pageId);
    if (page) await page.delete();

    delete state.containers[id];
    await this.writeState(state);
    return true;
  }

  static async cloneContainer(id) {
    const state = await this.readState();
    const source = state.containers[id];
    if (!source) throw new Error(`Unknown container: ${id}`);
    const clone = foundry.utils.deepClone(source);
    clone.id = foundry.utils.randomID();
    clone.name = `${source.name} (Copy)`;
    clone.pageId = null;
    clone.createdAt = new Date().toISOString();
    clone.updatedAt = clone.createdAt;
    clone.items = clone.items.map(entry => ({ ...entry, id: foundry.utils.randomID() }));
    const created = await this.createContainer({ name: clone.name, type: clone.type });
    const merged = { ...clone, pageId: created.pageId };
    const nextState = await this.readState();
    nextState.containers[created.id] = merged;
    await this.writeState(nextState);
    return merged;
  }
}
