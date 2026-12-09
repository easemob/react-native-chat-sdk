# 5.2.2 实施

- `5.2.0` 合入 `5.x`（`0bf7da0`），`5.2.2` 以该合并提交为起点。
- iOS SPM 与 CocoaPods 依赖、Android Maven 依赖、RN 包和示例版本同步为 `5.2.2`。
- Objective-C 分发接通新的 Native 异步方法；Android wrapper 和两端旧接口不变。恢复 TS 方法、中英文 API 概览和变更日志。
- 恢复 HIM-24590 单设备脚本，覆盖默认分页、毫秒到期时间、解除禁言后回读；`RN-ROOM-006` 为双端增加同一断言，保留已有覆盖。
