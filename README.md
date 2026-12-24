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

## 配置文件

`dof-launcher.json` 保存在登录器所在目录：

```json
{
  "accounts": [
    { "username": "player01", "password": "12345678", "serverGroup": 3 }
  ],
  "ip": "192.168.1.103",
  "gatewayIp": "192.168.1.100",
  "port": 8000,
  "serverGroup": 3
}
```

- `gatewayIp`、`port`：网关地址，在“服务器设置”中填写。旧版配置没有 `gatewayIp`，此时使用 `ip`。
- `ip`：游戏服务器地址，由客户端补丁读取。每次登录时写入所选大区的地址，不需要手动修改。
- `serverGroup`：上次选择的大区编号。

大区列表来自网关的 `GET /server_groups`。网关没有配置大区时，登录器不显示大区选项，游戏服务器与网关使用同一地址。

`accounts` 按最近登录排序；未勾选“记住密码”的账户没有 `password`，`serverGroup` 是账户所属的大区。旧版顶层的 `username` / `password` 会在读取时自动并入 `accounts`，下次保存时写成新格式。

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

项目使用 [Ultracite](https://www.ultracite.ai/)（基于 Oxlint + Oxfmt）进行代码检查与格式化：

```bash
npm run check
npm run fix
```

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
