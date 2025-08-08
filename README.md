# Tauri + React + Typescript

This template should help get you started developing with Tauri, React and Typescript in Vite.

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)

开发环境启动

```bash
yarn tauri dev
```

macOS 打包

```bash
yarn tauri build --bundles app
```

Windows 打包

参考：https://v2.tauri.app/distribute/windows-installer/#build-windows-apps-on-linux-and-macos

```bash
yarn tauri build --runner cargo-xwin --target x86_64-pc-windows-msvc
```
