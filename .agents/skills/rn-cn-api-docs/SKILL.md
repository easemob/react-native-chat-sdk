---
name: rn-cn-api-docs
description: 为 react-native-chat-sdk 的 1.x、5.x 开发版或发布版维护中文 API 注释、生成和检查中文 TypeDoc。复用已有中文资产，隔离中文工作树，由子代理增量翻译、主代理复核。
---

# RN SDK 中文 API 文档

## 1. 固定英文基线与工具版本

先读仓库根目录的 [AGENTS.md](../../../AGENTS.md)。核对 `package.json` 中的 **RN SDK 版本** `SDK_VERSION`（不是原生 SDK 版本），选对应的英文长期线 `1.x` 或 `5.x`。检查 `git remote -v`、`git worktree list` 和各目标目录的 `git status --short`。刷新并分别查询远端 `refs/heads/`、`refs/tags/`，用 `^{commit}` 解析带注释的标签。记录各端 SHA，不凭短名、本地缓存或默认分支判断。

| 场景 | 英文目标 `EN_SHA` | 中文目标 |
| --- | --- | --- |
| 开发 | 指定开发分支的固定提交，例如 `dev_4.27.0` 对应 RN `1.23.0` | 独立版本分支 `X.Y.Z-cn`，不要求英文标签已存在 |
| 发布 | `refs/tags/vX.Y.Z` 对应的提交，不用开发分支替代 | `cn-1.x` 或 `cn-5.x`；旧 `cn` 仅在确认归属后用作资产来源 |

开发分支与同版英文标签不一致时，明确本次目标。不同中文线独立，禁止与英文线互相合并。不要切换英文工作区的注释语言。

**工具来自对应英文长期线**，不是默认的 `dev`，也不要求旧中文分支已包含本 Skill。将核实的长期线提交记为 `LINE_SHA`。在 RN 仓库内提取同一提交的脚本到仓外临时目录，后续沿用 `TOOLS` 的绝对路径：

```sh
TOOLS=$(mktemp -d)
git archive -o "$TOOLS/docs.tar" "$LINE_SHA" scripts/docs
tar -xf "$TOOLS/docs.tar" -C "$TOOLS"
TOOLS="$TOOLS/scripts/docs"
```

## 2. 选择中文资产和隔离工作树

1. 优先检查已有目标分支和同版中文标签 `refs/tags/vX.Y.Z-cn`，比较提交历史、英文目标的文件集、非注释代码和文档差异。已有分支不要重建、重置或强制移动。标签存在不代表翻译完整，也不代表分支没有后续补译。
2. 在 RN 根目录 `.worktree/<中文分支>` 创建或复用任务独占的干净工作树。例如，仅当本地和远端均无目标分支且已核实同版标签时：`git worktree add -b 1.23.0-cn .worktree/1.23.0-cn refs/tags/v1.23.0-cn`。若无同版资产，选同一条线最近的已核实中文提交；完全没有中文资产时从英文目标开始，排除仅限 `dev` 的文件。存在未提交修改、分支分叉或归属不清时先保护现场。
3. **后续命令只在中文工作树根目录执行**。已有同版资产且代码与目标一致，直接进入第 3 节。代码不同须先查明原因；仅在确认需要同步英文基线时执行下列操作。首次无中文资产无需运行恢复脚本，直接翻译。

### 仅在英文基线前移时同步

先检查 `git diff --name-status HEAD "$EN_SHA"`、忽略文件冲突、子模块、受保护配置和本地日志。确认当前分支、工作树和索引都符合预期且允许替换。保留原中文 HEAD，不删除 `.git`、依赖、工作日志或 CI 调度配置。逐条检查退出码，失败即停。

```sh
# 同时更新索引和工作树以同步增删文件，再仅将索引还原至中文 HEAD。
git restore --source="$EN_SHA" --staged --worktree -- . ':(exclude)dailylog' ':(exclude).github/workflows/ci-dispatch.yml'
git restore --source=HEAD --staged -- .
git diff --cached --exit-code
git status --short
python3 "$TOOLS/restore-cn-api-comments.py" src
```

检查增删和未跟踪文件，尤其是新文件（不一定出现在 `git diff` 中）。记录恢复数、保留英文数、错位修复数和校验失败文件。失败文件应保留完整英文内容，全部纳入翻译；读写或 diff 获取失败先修复再继续。不要用整目录复制或清理替代同步。

## 3. 子代理翻译，主代理验收

按项目锁定的 Yarn 版本执行；首次或依赖变化时先 `yarn install --immutable`。生成缺失的环境文件并做初检：

```sh
yarn gen:version_file
yarn gen:env_file
node "$TOOLS/check-cn-source.js" "$EN_SHA"
```

- 初检对比 `src/` 下 TS/TSX 文件集、语法树结构及非注释 token。解析失败或代码不一致时停止，先定位基线或恢复问题，不能靠改 SDK 实现消除差异。脚本还会提示 `src/index.ts` 直接再导出模块中缺失或不含汉字的 JSDoc；提示不是完整的翻译清单，也不是自动判错。
- 主代理结合英文变更、上一版中文、恢复结果和导出面，列出新增、语义变更、缺失和残留英文的公开注释。检查嵌套导出、混合语言和旧译文未更新的情况，不只看脚本计数或 overview。
- 派子代理在指定中文工作树直接翻译，提供英文 SHA、清单和互斥的文件范围。沿用现有术语，保留标识符、示例代码、链接、标签和参数名。只改 API 注释，不改实现、签名、测试、生成物或英文工作树。返回文件、依据与疑点。翻译不设人工交接或等待确认步骤。
- 主代理逐项对照声明和原文复核注释归属、`@param`、返回值、错误码、默认值、单位、边界、废弃说明和 `{@link ...}`，特别检查 diff 错位。发现问题交原代理返工再复核。仅示例、专名等应保留的英文可豁免，记录理由。业务语义未解决不生成文档。

## 4. 验证、生成和交付

先核对目标工作树 `package.json` 的 `scripts`。以下命令适用于提供 `doc` 的版本。旧标签若只有 `doc:cn` / `doc:cn:update`，先核对该版本的 overview、TypeDoc 和后处理脚本，再按顺序替代 `yarn doc cn` 这一步；后处理脚本可能写死旧版本号，须使用目标 `SDK_VERSION` 并复查标题。无法确认兼容性时先报告差异，不直接套用新版命令。

```sh
node "$TOOLS/check-cn-source.js" "$EN_SHA"
yarn typecheck
yarn doc cn "$SDK_VERSION"
python3 "$TOOLS/check-cn-html.py" "$SDK_VERSION"
```

- 复查所有提示后再构建。`src/version.ts`、`example/src/env.ts` 是生成文件；若示例因空数组报错，仅在本任务未跟踪环境文件中使用占位字符串，不写真实凭据。类型检查不代替译文复核。
- `yarn doc` 刷新 `docs/rn_api_overview.zh.md`。检查 TypeDoc 警告、overview 和关键 API 页面；HTML 检查覆盖标题版本、`Defined in` 残留、内部页面和锚点。`docs/build/cn/index.html` 是本地入口，构建产物不入库。不要混入双语注释或用 TypeDoc 插件替换译文。
- 按 `AGENTS.md` 追加工作日志，汇报基线、复用或恢复情况、翻译、复核、检查结果、产物路径及待提交文件。提交、推送、打标签和发布须分别有明确授权。仅暂存本次文件，开发版不自动打标签，不移动或覆盖已有标签。
