# DOF LAUNCH

## 版本

rust

```bash
rustc --version
rustc 1.94.0 (4a4ef493e 2026-03-02)
```

node.js

```bash
node -v
v24.14.0
```

## 开发

环境变量

在 `.env.local` 文件中配置环境变量

```bash
VITE_AES_KEY=12345678
```

开发环境启动

```bash
npm run tauri dev
```

## 打包

### macOS 打包

```bash
npm run tauri -- build --bundles app
```

### Windows 打包

参考：https://v2.tauri.app/distribute/windows-installer/#build-windows-apps-on-linux-and-macos

安装依赖及运行环境

```bash
brew install nsis
brew install llvm
rustup target add x86_64-pc-windows-msvc
cargo install --locked cargo-xwin
```

打包

```bash
npm run tauri build -- --runner cargo-xwin --target x86_64-pc-windows-msvc
```
