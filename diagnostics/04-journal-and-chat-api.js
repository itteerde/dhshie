// Read-only runtime capability probe.
(() => {
  const report = {
    journal: {
      documentName: JournalEntry.documentName,
      pageDocumentName: JournalEntryPage.documentName,
      createEmbeddedDocuments: typeof JournalEntry.prototype.createEmbeddedDocuments,
      setFlag: typeof JournalEntry.prototype.setFlag
    },
    chat: {
      create: typeof ChatMessage.create,
      documentName: ChatMessage.documentName
    },
    applications: {
      ApplicationV2: typeof foundry.applications.api.ApplicationV2,
      HandlebarsApplicationMixin: typeof foundry.applications.api.HandlebarsApplicationMixin,
      DialogV2: typeof foundry.applications.api.DialogV2
    }
  };
  console.log(JSON.stringify(report, null, 2));
  return report;
})();
