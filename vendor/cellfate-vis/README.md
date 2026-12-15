# 仿真可视化平台网站源码与数据

## Open this Mac installation

Double-click `open-cellfate-vis.command`, or open <http://127.0.0.1:18765/> while the service is running.
The launcher starts the built site using the project-local Node runtime and opens it in your default browser.
For the bundled CSV and Zarr datasets, open the dual-dataset sample below.

To stop the background server, run `/bin/launchctl remove local.cellfate-vis`. Double-click the launcher to start it again.

To rebuild this installation from the project root:

```sh
export PATH="$PWD/.local-tools/node-v22.14.0-darwin-arm64/bin:$PWD/.local-tools/node_modules/.bin:$PATH"
pnpm install --frozen-lockfile
pnpm build
```

`sites/docs/` 包含当前网站的页面、样式、静态资源和 Docusaurus 插件。`packages/` 包含官网编辑器调用的配置生成、数据加载、图表和交互实现。`examples/configs/` 包含网站调用的示例配置。

## 构建与预览

使用 Node.js 20.19+ 或 22.12+，以及项目声明的 pnpm 9.5.0。在解压后的项目根目录执行。

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm preview
```

构建输出位于 `sites/docs/dist-root/`。依赖构建完成后，可通过 `pnpm start` 启动网站开发服务器。

- [网站首页](http://127.0.0.1:18765/)
- [双数据集示例](http://127.0.0.1:18765/#?url=http%3A%2F%2F127.0.0.1%3A18765%2Fdata%2Fdual.json)

332 个本地样例文件位于 `sites/docs/static/data/`，由网站通过 `/data/` 提供。部署到其他域名或端口时，将本地视图配置使用的数据地址替换为实际地址。部署需要保留 Zarr 的完整目录及点号开头的元数据文件，并支持对 OME-TIFF 的 HTTP Range 请求。

## 本地数据清单

| 数据 | 文件与内容 |
| --- | --- |
| CSV 与表达矩阵 Zarr | `A.csv`、`B.csv`、`A-matrix.zarr/`、`B-matrix.zarr/`。A 为 3 个细胞 × 2 个基因，B 为 4 个细胞 × 2 个基因，有坐标和分组。配置是 `dual.json`、`csv.json`、`plain.json`。 |
| AnnData-Zarr | `ann.zarr/` 和 `ann.adata.zarr/`。3 个细胞 × 15 个基因，含 UMAP。视图配置是 `ann.json`。 |
| MuData-Zarr | `mu.zarr/`。RNA 模态为 4 个细胞 × 15 个基因，配置是 `mu.json`。 |
| OME-TIFF 与 OME-Zarr | `test.ome.tiff` 和 `test.ome.zarr/`。同一张 64 × 64 单通道测试图，中心为亮区。配置是 `tiff.json` 和 `ome.json`。 |
| SpatialData-Zarr | `blobs.sdata.zarr/`，本地合成空间样例。 |
| 导出与校验 | `empty-sets.json`、`empty-export.json`、`reference.json`、`manifest.json`。 |

当前源码默认示例页的条目列在下方。可在网站上使用 `/#?dataset=ID` 打开。包括其他配置的完整索引在 `examples/configs/src/index.js`。

- `codeluppi-2018`
- `eng-2019`
- `wang-2018`
- `spraggins-2020`
- `neumann-2020`
- `satija-2020`
- `sn-atac-seq-hubmap-2020`
- `blin-2019`
- `human-lymph-node-10x-visium`
- `habib-2017`
- `marshall-2022`
- `kuppe-2022`
- `combat-2022`
- `meta-2022-azimuth`
- `salcher-2022`
- `spatialdata-visium`
- `spatialdata-visium_io`
- `spatialdata-mcmicro_io`
- `maynard-2021`
- `jain-2024`
- `sorger-2024-2`
- `sorger-2024-4`
