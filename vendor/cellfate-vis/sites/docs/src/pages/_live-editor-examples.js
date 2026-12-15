export const baseJson = `{
  "version": "1.0.15",
  "name": "My config",
  "description": "",
  "datasets": [],
  "coordinationSpace": {},
  "layout": [],
  "initStrategy": "auto"
}`;

export const baseJs = `const vc = new VitessceConfig({ schemaVersion: "1.0.15", name: "My config" });
return vc.toJSON();`;

export function exampleJs(csv) {
  return `const vc = new VitessceConfig({ schemaVersion: "1.0.15", name: "Bundled cells" });
const dataset = vc.addDataset("Dataset A")
  .addFile({
    url: ${JSON.stringify(csv)},
    fileType: ft.OBS_EMBEDDING_CSV,
    coordinationValues: { obsType: "cell", embeddingType: "UMAP" },
    options: { obsIndex: "cell_id", obsEmbedding: ["x", "y"] }
  })
  .addFile({
    url: ${JSON.stringify(csv)},
    fileType: ft.OBS_SETS_CSV,
    options: { obsIndex: "cell_id", obsSets: [{ name: "Groups", column: "group" }] }
  });
vc.layout(hconcat(vc.addView(dataset, vt.SCATTERPLOT, { mapping: "UMAP" }), vc.addView(dataset, vt.OBS_SETS)));
return vc.toJSON();`;
}
