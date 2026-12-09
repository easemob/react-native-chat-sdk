# HIM-24590 双端契约

- TS：`fetchChatRoomMuteListFromServer(roomId, pageNum = 1, pageSize = 200): Promise<Map<string, number>>`。沿用历史 RN 实现与 Flutter 一致的分页默认值，不修改调用方传入的分页参数。
- iOS：`IEMChatroomManager.h` 声明 `fetchChatroomMuteListFromServerWithId:pageNumber:pageSize:completion:`；成功返回 `NSDictionary<NSString *, NSNumber *>`，错误由 `EMError` 返回。
- Android：现有 `EMChatRoomManager.asyncFetchChatRoomMuteList` 返回 `Map<String, Long>`。两端桥接透传成员 ID 和原生数值；TS 将 JSON 对象转为 `Map`，空页为空 Map，原生错误转换为 `ChatError`。
- 兼容：旧的 `fetchChatRoomMuteList` 仍只返回成员 ID。Android 源码注释将返回值描述为禁言时长、分页大小为 `1–50`；此前 RN 在 Android 验证过默认请求和未来的 Unix 毫秒时间戳，但 5.2.2 尚未做设备验证。待发版后复测两端的默认分页、显式分页与毫秒时间戳，不在桥接层猜测或转换单位。
