# DOF LAUNCH

基于 Electron + React 的登录器。

## 版本

node.js

```bash
node -v
v24.14.0
```

## 目录结构

```
electron/
  main/      主进程：窗口、文件读写、HTTP 请求、启动 dnf.exe
  preload/   通过 contextBridge 向页面暴露 window.launcher
  shared/    主进程与页面共用的 IPC 类型
src/         页面（React）
build/       打包图标
```

页面不能直接访问 Node，所有系统能力都通过 `window.launcher` 调用主进程完成。

## 开发

```bash
npm install
npm run dev
```

开发模式下，配置文件 `dof-launcher.json` 和 `dnf.exe` 从项目根目录读取。

类型检查：

```bash
npm run typecheck
```

## 代码规范

`js`、`jsx`、`ts`、`tsx` 文件：

- 禁止添加注释（规则见 `eslint-rules/no-comments.js`，`eslint-disable` 等行内指令也不生效）
- 单个文件最多 400 行

```bash
npm run lint
npm run lint:fix
```

`lint:fix` 会自动删除注释，行数超限需要手动拆分文件。

## 打包

产物输出到 `release/<版本号>/`。

### Windows 打包

在 macOS 上也可以直接打包，不需要额外安装工具。

```bash
npm run dist:win
```

会同时生成两种包：

- `dof-launcher-<版本号>-setup.exe`：安装包，安装时选择游戏目录
- `dof-launcher-<版本号>-portable.exe`：免安装版，放到游戏目录直接运行

### macOS 打包

```bash
npm run dist:mac
```
