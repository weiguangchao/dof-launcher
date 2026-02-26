# DOF LAUNCH

## 开发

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
