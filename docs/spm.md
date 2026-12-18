# iOS 集成方式：Swift Package Manager 与 CocoaPods

ChatSdk 的 iOS 端支持两种 `HyphenateChat` 依赖集成方式。example 默认使用 Swift Package Manager（SPM），宿主 App 推荐使用 SPM；需要静态链接时回退到 CocoaPods。

| 条件 | 集成方式 |
| --- | --- |
| example 默认 `pod install` | Swift Package Manager（`spm_dependency`） |
| React Native >= 0.75 且 `USE_FRAMEWORKS=dynamic pod install` | Swift Package Manager（`spm_dependency`） |
| React Native < 0.75 或 `USE_FRAMEWORKS=static pod install` | CocoaPods（`HyphenateChat` pod） |

## Swift Package Manager（默认）

要求：

- React Native >= 0.75（提供 `spm_dependency` 帮助方法）
- 动态链接 frameworks

本仓库 example 已在 `example/ios/Podfile` 中默认设置动态链接，直接执行：

```sh
pod install
```

其他宿主 App 在 `ios` 目录执行：

```sh
USE_FRAMEWORKS=dynamic pod install
```

此时 podspec 会通过 `spm_dependency` 把官方 SPM 包加入 Pods 工程。example 的 Podfile 还会把同一个 product 添加到 App target，确保 Xcode 将 `HyphenateChat.framework` 及其依赖嵌入 App，避免启动时出现 dyld `Library not loaded` 错误。

- 包地址：<https://github.com/easemob/HyphenateChat_iOS.git>
- product：`HyphenateChat`
- 版本约束：`upToNextMinorVersion`，最低 `4.27.0`
- `ShengwangInfra_iOS` 由该 SPM 包自动带入

注意事项：

- `pod install` 后请重新打开 `.xcworkspace`，让 Xcode 刷新 SPM 包状态。
- 首次安装需要联网下载 SPM 包及其二进制 xcframework。
- 静态链接下请勿使用 SPM 路径，可能遇到 duplicate symbols / undefined symbols 等链接错误；显式设置 `USE_FRAMEWORKS=static` 会回退到 CocoaPods。
- 源码中的 `#import <HyphenateChat/EMClient.h>` 等导入方式在两种集成方式下均无需修改。

## CocoaPods（回退）

在 App 的 `ios` 目录执行：

```sh
USE_FRAMEWORKS=static pod install
```

SDK 依赖 `HyphenateChat ~> 4.27.0` pod。CocoaPods trunk 已于 2026-12-02 进入只读状态，已发布的版本仍可 `pod install`，但无法再从 trunk 获取新版本。

## 选择逻辑

example 的 `example/ios/Podfile` 默认设置：

```ruby
ENV['USE_FRAMEWORKS'] ||= 'dynamic'
```

`ChatSdk.podspec` 根据动态链接配置选择依赖：

```ruby
if defined?(:spm_dependency) && ENV['USE_FRAMEWORKS'] == 'dynamic'
  spm_dependency(s, ...)
else
  s.dependency 'HyphenateChat', '~> 4.27.0'
end
```

因此 example 默认走 SPM；其他宿主 App 使用动态链接且 RN 版本支持时走 SPM，显式使用静态链接或 RN 版本不支持时走 CocoaPods。
