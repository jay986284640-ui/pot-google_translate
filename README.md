# Google 翻译 · Pot 外部插件

从 Pot Desktop 3.0.7 的内置 Google 翻译移植。保留自动检测源语言、自定义请求地址、普通翻译和 Google 返回的词典结果。无需 API Key 或额外运行时。

## 安装

1. 从本仓库 Releases 下载 `plugin.pot-google-translate.potext`。Windows、macOS 和 Linux 使用同一文件。
2. 进入 **Pot → 偏好设置 → 服务设置 → 翻译 → 添加外部插件 → 安装外部插件**。
3. 选择下载的文件，保留原文件名。安装后将 **Google 翻译（外部插件）** 添加到服务列表。
4. 保存后输入一段文字试译。自定义请求地址留空时访问 `https://translate.google.com`。自定义服务须兼容 `/translate_a/single`，并会收到待翻译文本。

插件沿用 Google 网页翻译接口 `/translate_a/single`，可用性取决于网络、限流及接口兼容性。词典和例句由 Google 按查询返回。长文本受 GET 请求长度限制。

## 与上游的对应关系

| 上游文件 | 插件适配 |
| --- | --- |
| `src/services/translate/google/index.jsx` | `main.js` 通过 Pot 注入的 `utils.tauriFetch` 发送请求，保留原请求参数和翻译、词典返回结构。 |
| `src/services/translate/google/info.ts` | `info.json` 保留语言映射和自动检测。 |
| `src/services/translate/google/Config.jsx` | `info.json` 的 `needs` 声明自定义地址，由 Pot 渲染和保存。 |
| `src/utils/invoke_plugin.js` | Pot 读取 `main.js` 并获取其中的 `translate` 函数。 |
| `src-tauri/src/cmd.rs` | Pot 安装以 `plugin` 开头的 `.potext` ZIP，`info.json` 和 `main.js` 位于归档根目录。 |

基于 [Pot Desktop 3.0.7 源码](https://github.com/pot-app/pot-desktop/tree/594d32ede96acd106b0256deaa8bb440ffcdff40)。依据 GPL-3.0 分发，见 `LICENSE` 和 `NOTICE`。

## 构建与发布

运行 `node --test tests/plugin.test.cjs` 测试，再运行 `python3 scripts/package.py` 生成 `dist/plugin.pot-google-translate.potext`。推送 `v1.0.0` 等新标签后，GitHub Actions 会测试、打包并创建含安装包的 Release。
