_Chinese | [English](./CHANGELOG.md)_

# Update Log

## 5.2.2

- 依赖的原生 SDK 升级至 iOS 5.2.2 和 Android 5.2.2。

### 新增功能（New Features）

- iOS 和 Android 均新增 `ChatRoomManager.fetchChatRoomMuteListFromServer`。聊天室所有者和管理员可以分页查询禁言成员及其禁言到期时间（毫秒级 Unix 时间戳）。原有 `fetchChatRoomMuteList` 仍只返回成员 ID。

### 问题修复（Bug Fixes）

- （iOS）群组成员名片未设置、已删除或未在本地缓存命中时，`ChatGroupManager.getGroupNamecard` 返回 `undefined`，不再返回空字符串。
- （iOS）修复 `ChatGroupManager.fetchGroupInfoWithoutMembersFromServer` 查询已解散群组未返回错误的问题，现在会以 `ChatError` 拒绝。
- （iOS）修复从本地文件发送图片消息（包括 GIF）时的路径处理问题，区分原图、压缩图和缩略图的路径。

## 5.2.0

- 依赖的原生 SDK 升级至 iOS 5.2.0 和 Android 5.2.1。

### 新增功能（New Features）

- 新增多体消息：一条消息可以携带多个消息体（例如文本加文件）。`ChatMessage` 新增 `bodies`（完整消息体列表）和 `contentType`（消息含多个消息体时为 `ChatMessageType.MULTIBODY`，否则为唯一消息体的类型）；`ChatMessage.createSendMessage` 除 `body` 外也可传入 `bodies`；发送前可用 `ChatMessage.appendBody` 追加消息体，或用 `ChatMessage.setBodies` 替换整个列表。原生 SDK 限制每条消息最多 20 个消息体，并在发送时校验消息体类型组合。
- 新增 `ChatClient.getConnectionState`，返回三态的 `ChatConnectionState`（`connected`、`connecting`、`disconnected`）。
- 新增 `ChatOptions.disconnectNotifyThreshold`（单位：秒，默认 `10`）。可恢复的断开若在阈值内恢复，则不回调 `onDisconnected`。

### 行为变更（Behavior Changes）

- `ChatMessage.body` 改为基于 `bodies` 的访问器：读取返回第一个消息体，赋值会把整个列表替换为该单个消息体。单消息体消息的使用方式不变。由于它不再是实例自身属性，`JSON.stringify(message)` 的结果中包含 `bodies` 而不再包含 `body`。
- `ChatOptions.enableChatroomConversation` 的含义改为：获取本地会话列表时是否包含聊天室会话。它不再控制会话的创建或存储，也不影响聊天室消息的收发。
- `ChatConnectEventListener.onDisconnected` 现在可被 `ChatOptions.disconnectNotifyThreshold` 延迟回调。
- （Android）原生 SDK 现在仅在开启 `usePushInBackground` 且已绑定推送 token 时，才会在应用退到后台 10 秒后断开连接（此前：FCM 类型为 3 分钟）。本 React Native SDK 未暴露 `usePushInBackground`，因此默认不再因切到后台而断开连接。

### 改进（Improvements）

- 多体消息的上传、下载进度按消息级别上报（按文件大小聚合）；下载的结果每次请求只上报一次。

### 废弃（Deprecations）

- `ChatClient.isConnected` 已被原生 SDK 废弃，请改用 `ChatClient.getConnectionState`。

### 修复（Bug Fixes）

- （iOS）修复群组邀请事件的邀请附言/入群附言丢失问题：iOS 桥接层将邀请附言以 `message` 键下发，而 TypeScript 层读取的是 `reason`，导致 `ChatGroupEventListener.onInvitationReceived` 收到的 `reason` 恒为 `undefined`。桥接层现改为下发 `reason`，与 Android 及 TS 层保持一致。`onAutoAcceptInvitationFromGroup` 存在同样的键名错位（`message` 与 `inviteMessage`），已一并修复。
- 创建、发送和读取位置消息时，保留可选的建筑物名称 `buildingName`。

## 5.1.1

仅 wrapper 修复版本；底层原生 SDK 保持 iOS 5.1.0 和 Android 5.1.0 不变。

### 问题修复（Bug Fixes）

- (Android/iOS) 统一 dispatch 兜底错误：未知方法名及平台未实现的路由现在返回 `OPERATION_UNSUPPORTED`（111），不再返回错误码 1。此前 iOS 对未知方法名会抛出未捕获的 `NSException` 导致 App 崩溃，Android 则以裸错误 reject 而非 `ChatError`。
- (Android) 参数无法解析的请求现在返回 `INVALID_PARAM`（110），不再返回错误码 1。

## 5.1.0

- 依赖的原生 SDK 升级至 iOS 5.1.0 和 Android 5.1.0。

### 重大变更（Breaking Changes）

- Android 登录后默认自动同步会话列表：`ChatOptions.dataSyncType` 的原生默认值由 `ChatDataSyncType.None` 调整为 `ChatDataSyncType.Conversations`，与 iOS 保持一致。不传该属性时使用原生默认值。
- 本地会话列表默认不包含聊天室会话。新增 `ChatOptions.enableChatroomConversation`，默认 `false`；如需在收发聊天室消息时创建对应会话，请在初始化 SDK 前设为 `true`。

### 新增功能（New Features）

- 新增 `ChatManager.getConversationsFromDB`，支持分页获取本地会话列表。配套新增 `ChatOptions.autoLoadConversations`（默认 `true`）；使用分页接口前需在初始化 SDK 时将其设为 `false`。
- `ChatManager.getAllConversations` 新增 `isSort` 参数（默认 `true`）：置顶会话在前，其余会话按最新消息时间戳倒序排列；传 `false` 则不排序，返回顺序不保证。
- Android 支持通过 `ChatGroup.configs.inviteNeedConfirm` 获取群组邀请是否需要被邀请人确认的配置。
- Android 新增多设备群组信息更新事件 `GROUP_UPDATE`（34），该事件现在双端均支持。

### 优化（Improvements）

以下优化随原生 SDK 升级引入：

- 本地数据库启用 WAL 模式，提升并发读写性能；Android 同时优化读连接池、好友备注懒加载及数据库迁移流程。
- 使用 NTP 校准时间判断 Token 是否过期，减少设备本地时间偏差造成的误判；iOS 需开启 NTP 对时。
- Android 调整网络超时：TCP/WebSocket 单次连接超时由 5 秒延长至 20 秒，非附件 HTTP 请求超时由 10 秒延长至 20 秒，整体登录超时由 30 秒延长至 70 秒；发送消息时的内部重连等待及 DNS 列表获取超时统一为 20 秒。
- Android 的 `libcipherdb.so` 使用 NDK 29 重新编译，DoH 分片上传启用证书校验。

### 问题修复（Bug Fixes）

- （iOS）修复 `ChatContactManager.deleteContact` 的 `keepConversation` 参数行为与文档相反的问题：该值被直接传给原生 `isDeleteConversation` 参数（`YES` 表示删除会话），导致 `keepConversation` 为 `true` 时会话被删除、`false` 时反而被保留。修复后参数行为与文档一致。Android 不受影响。

以下修复随原生 SDK 升级引入：

- 修复群组消息与群组事件回调顺序异常，以及私有部署场景下重复设置服务地址不生效的问题。
- 修复网络异常时可能无法重连的问题；Android 同时修复重连卡死及偶发死锁。
- （Android）修复推送 Token 上传与登出并发时的崩溃，以及过期上传任务污染本地 Token 状态的问题。
- （Android）修复拉取漫游消息后未更新会话最后一条消息的问题。
- （Android）修复收到空消息 ID 时的崩溃，以及空消息内容引发的数据库读写异常；空内容消息不再入库或回调上层。
- （Android）修复未登录时调用 `ChatManager.deleteAllMessageAndConversation` 导致的崩溃。
- （Android）修复附件远端路径非法时发送消息没有回调，以及附件上传 HTTP 超时单位换算错误的问题。
- （Android）修复更新用户属性时的崩溃及用户属性回调中的 JNI 局部引用泄漏。
- （Android）修复退群或群被销毁时本地清理与回调线程的时序崩溃，以及连接地址列表重置时的崩溃。
- （Android）修复 Presence 时间戳未初始化及分页大小未校验的问题。
- （iOS）修复遍历 DNS 配置时可能发生的崩溃。
- （iOS）修复订阅用户信息后调用 `ChatUserInfoManager.fetchSubscribedUsers` 返回空数组的问题。
- （iOS）修复关闭附件自动上传后，附件远端路径为空时发送消息没有回调的问题。
- （iOS）修复多设备设置免打扰后，同步解析错误导致会话免打扰信息不准确的问题。

原生版本更新详情：[Android 5.1.0](https://doc.easemob.com/document/android/releasenote.html#v5-1-0-dev-2026-9-24)、[iOS 5.1.0](https://doc.easemob.com/document/ios/releasenote.html#v5-1-0-dev-2026-9-24)。

## 5.0.0

本次为大版本升级，包含不兼容变更。自本版本起，React Native SDK 版本号与依赖的原生 SDK 版本号保持同步。

- 依赖的原生 SDK 升级到版本（`iOS` 5.0.0 和`Android` 5.0.0）。
- `iOS` 集成：自本版本起默认推荐 Swift Package Manager（SPM）方式集成，CocoaPods 继续支持，由 `ChatSdk.podspec` 按宿主 App 环境自动选择。详见 [SPM 集成说明](./docs/spm.md)。

### 不兼容变更（Breaking Changes）

#### 登录与断开连接

- 登录仅保留 Token 方式（`ChatClient.loginWithToken`）：移除密码登录 `ChatClient.login`、Agora Token 登录 `ChatClient.loginWithAgoraToken`、账号注册 `ChatClient.createAccount` 和 `ChatClient.isLoginBefore`。
- 移除自动登录：删除 `ChatOptions` 的 `autoLogin` 属性与 `onUserDidLoginFromOtherDevice` 回调，应用启动后需主动调用 `loginWithToken`。
- `ChatClient.renewAgoraToken` 更名为 `ChatClient.renewToken`。
- 设备管理接口改用 Token 鉴权（原为密码）：`ChatClient.getLoggedInDevicesFromServer(userId, token)`、`ChatClient.kickDevice(userId, token, resource)`、`ChatClient.kickAllDevices(userId, token)`。
- 连接事件：`ChatConnectEventListener` 的服务器强制下线回调收敛为统一的 `onDisconnected(errorCode?, info?)` 回调，断开原因以错误码承载（见新增 `ChatDisconnectErrorCode` 枚举，枚举值与原生 `EMError` 错误码一致）。移除 `onAppActiveNumberReachLimit`、`onUserDidLoginFromOtherDeviceWithInfo`、`onUserDidRemoveFromServer`、`onUserDidForbidByServer`、`onUserDidChangePassword`、`onUserDidLoginTooManyDevice`、`onUserKickedByOtherDevice` 和 `onUserAuthenticationFailed` 回调。`USER_LOGIN_FROM_OTHER_DEVICE`(206) 场景的设备名与扩展信息由 `info` 参数携带。错误码原样透传，枚举未列出的码也可能收到：退出原因码（8、104、110、202、204、206、207、213、214、216、217、220、304、305）表示登录态已失效，需要重新登录；连接原因码（2、4、300、303、306）与未列出的码表示用户仍在登录态，SDK 会自动重连。网络断开时 iOS 无错误码、Android 为 `NETWORK_ERROR`(2)。Token 过期导致的登出仍只触发 `onTokenDidExpire`。

#### 消息已读回执

- 消息已读回执重构为批量发送：移除 `ChatManager.sendMessageReadAck`、`sendGroupMessageReadAck`、`sendConversationReadAck`、`markAllConversationsAsRead`、`markMessageAsRead`、`markAllMessagesAsRead`、`fetchGroupAcks`、`groupAckCount`；新增 `ChatManager.sendMessageReadReceipts`（批量发送已读回执）、`clearConversationUnreadMessageCount`、`clearAllConversationUnreadMessageCount`（清除未读数不再附带发送已读回执）、`getGroupMessageReadReceipts`、`fetchGroupMessageReadReceipts`。移除 `onMessagesRead`、`onGroupMessageRead`、`onConversationRead` 回调，`ChatMessageEventListener` 新增统一的 `onMessageReadReceipts` 回调；`ChatGroupMessageAck` 模型替换为 `ChatGroupReadReceipt`（`from` 字段由用户 ID 字符串改为 `ChatGroupMemberInfo` 对象，移除 `content` 字段），新增 `ChatMessageReadReceipt` 模型。
- `ChatMessage` 已读相关属性改名：`hasReadAck` 改为 `isPeerRead`，`hasRead` 改为 `isRead`，`needGroupAck` 改为 `isNeedReadReceipt`，`groupAckCount` 改为 `groupReadReceiptCount`。其中 `isPeerRead`、`isRead`、`groupReadReceiptCount` 变为只读；如需消息已读回执，请在发送前设置 `isNeedReadReceipt`。

#### 群组配置

- 群组配置模型重构：移除 `ChatGroupStyle` 枚举与 `ChatGroupOptions` 类；新增 `ChatGroupConfigs` 类（`isPublic`、`joinApprovalRequired`、`allowInvites`、`maxCount`、`inviteNeedConfirm`、`ext`）与 `ChatGroupConfigsType` 枚举。`ChatGroup` 的 `options` 属性替换为 `configs`；`createGroupEx` 参数由 `options` 改为 `configs`；移除已废弃的 `createGroup` 方法；`isDisabled` 属性移至 `ChatGroup` 顶层。新增 `ChatGroupManager.updateGroupConfigs`，支持建群后按配置类型更新群组属性。移除 `ChatGroupManager.fetchPublicGroupsFromServer`。

#### 移除的旧 API

- 数据同步取代服务端拉取接口：移除 `ChatManager.fetchAllConversations`、`fetchConversationsFromServerWithPage`、`fetchConversationsFromServerWithCursor`、`fetchPinnedConversationsFromServerWithCursor`、`fetchConversationsByOptions`，`ChatGroupManager.fetchJoinedGroupsFromServer`，`ChatContactManager.getAllContactsFromServer`、`fetchAllContacts`、`fetchContacts`，请在 `onDataSyncFinish` 后改为读取本地数据；同时移除 `onContactSyncStart`、`onContactSyncFinish` 回调、`ChatOptions` 的 `requireAck`、`enableAutoSyncContacts` 属性及 `ChatConversationFetchOptions` 类。
- 移除 `ChatRoomManager.createChatRoom` 和 `ChatRoomManager.destroyChatRoom`，请改用服务端 REST API 创建和解散聊天室；双端原生 SDK 的 `getAllChatRooms` 也已移除。
- 移除 `ChatManager.reportMessage`，请将消息举报提交至业务服务器。
- 清理长期废弃的 API（请使用替代项）：`ChatRoomManager.joinChatRoom`（改用 `joinChatRoomEx`）、`ChatGroupManager.fetchGroupInfoFromServer`（改用 `fetchGroupInfoWithoutMembersFromServer`）、`ChatManager.searchMsgFromDB`/`getMessagesWithMsgType`/`getMessages`/`getMessagesWithKeyword`/`getMessageWithTimestamp` 及 `ChatConversation` 同名四个废弃方法（分别改用 `getMsgsWithMsgType`/`getMsgs`/`getMsgsWithKeyword`/`getMsgWithTimestamp`）、`ChatManager.modifyMessageBody`（改用 `modifyMsgBody`）、`ChatManager.fetchHistoryMessages`（改用 `fetchHistoryMessagesByOptions`）、`ChatImageMessageBody.thumbnailSecret`（改用 `secret`）、`ChatFetchMessageOptions.from`（改用 `senders`）、`ChatManager.getConvMsgsWithKeyword` 和 `ChatConversation.getMsgsWithKeyword` 的废弃参数 `sender`（改用 `senders`）、`ChatRoom.muteList`（改用 `muteKVList`）、群组废弃回调 `onMemberJoined`/`onMemberExited`（改用 `onMembersJoined`/`onMembersExited`）、聊天室废弃回调 `onMuteListAdded`（改用 `onMuteListAddedV2`）。`ChatOptions` 公开构造函数移除，请使用 `ChatOptions.withAppKey` 或 `ChatOptions.withAppId`。废弃事件常量 `onMessagesRecalled`、`onMessageReadAck`、`onMessageDeliveryAck`、`onMessageStatusChanged` 一并移除。

#### 其他行为变化

- `ChatManager.getUnreadMessageCount` 统计范围调整：不再统计聊天室会话、Thread 消息以及推送提醒方式为 `MentionOnly` 或 `None` 的会话。

#### 推送配置

- 移除 `ChatOptions.pushConfig` 属性与 `ChatPushConfig` 类：承载厂商推送 appId / appKey / 证书名的配置对象不再由 `ChatOptions` 序列化，桥接层中读取该字段的原生分支（iOS `ExtSdkToJson` 的 `EMOptions` 映射、Android `ExtSdkOptionsHelper` 的 `EMPushConfig` 构建）一并删除。**Android 厂商推送（FCM、华为、小米、魅族、OPPO、vivo）的初始化需改在原生工程侧完成**（推送依赖、manifest 与 `EMPushConfig`），SDK 只负责上报设备 token。
- iOS 的两个推送证书名改为初始化配置：新增 `ChatOptions.apnsCertName`（APNs）与 `ChatOptions.pushKitCertName`（PushKit），在 `ChatClient.init` 时下发给原生 `EMOptions`，运行时不可修改。原生在绑定 token 时读取该属性，绑定时不再写入证书名。
- 移除 `ChatClient.updatePushConfig(config)`，改用 `ChatClient.bindDeviceToken({ deviceToken, notifierName? })`：`notifierName` 是 Android 必填的厂商推送凭据（FCM Sender ID、华为/荣耀 App ID、小米/魅族 App ID、OPPO App Key、vivo `appId#appKey`），iOS 忽略该参数，其证书名由 `ChatOptions.apnsCertName` 提供。

### 新增功能（New Features）

- 数据同步：`ChatOptions` 新增 `dataSyncType` 属性与 `ChatDataSyncType` 枚举，用于配置登录后自动同步会话、好友和已加入群组；`ChatConnectEventListener` 新增 `onDataSyncStart`、`onDataSyncFinish` 和 `onDatabaseOpened` 回调。
- `ChatConversation` 新增 `displayName` 和 `displayAvatar` 属性（均可为空）。
- 新增多设备事件 `ConversationUnreadMessageCountCleared`(65) 和 `AllConversationUnreadMessageCountCleared`(66)：当前账号的其他设备清除会话未读数时触发。
- 新增多设备事件 `GROUP_UPDATE`(34)：当前账号的其他设备修改群组信息。
- 新增 `ChatManager.deleteConversations`，支持批量删除本地会话，并可选择是否同时删除会话内消息；不存在的会话 ID 会被忽略。
- 新增 `ChatClient.bindDeviceToken({ deviceToken, notifierName? })`，用于绑定设备推送 token；取代已移除的 `ChatClient.updatePushConfig`（该方法名 4.x 即已存在，本次为改名并调整参数）。
- `ChatOptions` 新增 `apnsCertName` 和 `pushKitCertName` 属性，用于在初始化时配置 iOS 的 APNs 与 PushKit 推送证书名；两个属性仅对 iOS 生效，其他平台忽略。
- 新增 iOS 专用的 PushKit（VoIP 推送）接口：`ChatClient.bindPushKitToken({ deviceToken })` 绑定 token、`ChatClient.unbindPushKitToken()` 解绑 token，内部调用原生异步接口 `registerPushKitToken:completion:` 与 `unRegisterPushKitTokenWithCompletion:`；其他平台调用直接返回。未登录时绑定会失败但 token 已缓存，下次登录成功后 SDK 自动完成绑定；`ChatClient.logout` 且 `unbindDeviceToken` 为 `true` 时也会同时解绑 PushKit token。

### 问题修复（Bug Fixes）

- 修复 Android 平台 `ChatManager.getConvMsgsWithKeyword` 的问题：省略可选参数 `senders` 时，原生桥接层会传入包含空字符串的发送者列表，导致本地关键字搜索始终返回空结果。现在省略 `senders` 即不按发送者过滤，与文档描述一致。
- 修复 iOS 平台 `ChatManager.getUnreadCount` 的问题：改用原生未读数统计接口，统计范围排除聊天室会话、消息话题及推送提醒方式为 `MentionOnly` 或 `None` 的会话，与 Android 保持一致。
- 修复原生桥接层与 TypeScript 层之间的事件载荷键名不一致问题：`ChatGroupEventListener` 的 `onAdminAdded`/`onAdminRemoved` 现在能正确携带 `admin`，`onAllGroupMemberMuteStateChanged`/`onAllChatRoomMemberMuteStateChanged` 现在能正确携带 `isAllMuted`，iOS 平台的 `onRequestToJoinDeclined` 回调现在能正确携带 `decliner`（此前 iOS 上始终为 `undefined`），`ChatRecalledMessageInfo.recalledConvId` 现在能从撤回事件中正确填充。
- `ChatMessage.isPeerRead`、`ChatMessage.isRead` 和 `ChatMessage.groupReadReceiptCount` 在 TypeScript 类型层面标记为 `readonly`，与原生只读语义一致。
- 本次升级同步包含以下原生 SDK 修复：
  - 修复账号被服务端强制断开（包括在其他设备登录、被移除或被禁用）后，本地登录状态可能未及时清理的问题。
  - （Android）修复切换账号登录时可能复用上一账号数据库缓存的问题。
  - （Android）修复修改消息时复用请求标识可能导致响应匹配异常的问题。
  - （Android）修复部分场景下群名片无法设置为空字符串的问题。
  - （Android）修复关闭附件 MD5 校验后，上传附件仍可能执行 MD5 预校验的问题。
  - （Android）修复网络传输、任务队列和数据库缓存中的若干并发安全问题。
  - （iOS）修复发送附件消息未设置 `displayName` 时上传附件可能有 2 MB 大小限制的问题，SDK 现在自动使用本地文件名作为显示名。

## 1.20.0

- 依赖的原生 SDK 升级到版本（`iOS` 4.24.1 和`Android` 4.24.1）。
- 新增 `ChatManager.searchMessagesFromServer` 方法，用于从服务端搜索消息；新增 `ChatMessageSearchOption`、`ChatSearchServerMessageResult` 和 `ChatSearchKeywordMatchType` 类型。使用该方法需在 Console 开通消息搜索增值服务。
- 在 `ChatMessage` 中新增 `webhookEnv` 属性。
- 在 `ChatOptions` 中新增 `ntpServers` 属性。

## 1.18.0

- 依赖的原生 SDK 升级到版本（`iOS` 4.22.0 和`Android` 4.22.0）。
- 在 `ChatOptions` 中新增 `enableUserInfo` 和 `enableAutoSyncContacts` 属性。
- 新增 `ChatGroupManager.updateGroupNamecard` 和 `ChatGroupManager.getGroupNamecard` 方法，用于更新和获取群名片；新增 `ChatGroupEventListener.onUserGroupNamecardChanged` 回调。
- 在 `ChatGroupMember` 中新增 `namecard`、`nickname` 和 `avatarUrl` 属性。
- 在 `ChatContact` 中新增 `userInfo` 和 `addTimestamp` 属性；在 `ChatContactEventListener` 中新增 `onContactSyncStart`、`onContactSyncFinish` 和 `onContactInfoUpdate` 回调。
- 新增 `ChatUserInfoManager.getLocalUserInfoByIds`、`subscribeUsersInfo`、`unsubscribeUsersInfo` 和 `fetchSubscribedUsers` 方法，以及 `ChatUserInfoEventListener` 监听器。
- 新增 `ChatManager.voiceMessageToText` 和 `ChatManager.voiceFileToText` 方法，用于语音转文字；新增 `ChatVoiceParam` 类。
- 新增 `ChatManager.downloadBigImage` 方法；在 `ChatImageMessageBody` 中新增 `bigImageLocalPath`、`bigImageRemotePath`、`bigImageDownloadStatus` 和 `isOriginalImage` 属性。
- 在 `ChatVoiceMessageBody` 中新增 `text` 属性。
- 在 `ChatMessage` 中新增 `senderInfo` 属性，并新增 `ChatMessageSenderInfo` 类。

## 1.15.3

- 修复 Android 和 iOS 原生输入转换问题，仅在提供可选字段时才应用对应值，避免桥接层默认值覆盖用户显式输入。
- 对齐 TypeScript 消息工厂方法和消息体构造函数的可选参数语义，使文件、图片、视频、语音和位置消息与原生 SDK 行为保持一致。
- 修正 `ChatPresence.lastTime`、`ChatPresence.expiryTime`、`ChatRoom.memberCount` 和 `ChatRoom.maxUsers` 的类型，由 string 调整为 number。
- 更新 Android 原生 wrapper，改用 SDK 异步接口，并补充 `deleteContact.keepConversation` 和 `addMembers.welcome` 的 Android 平台参数限制说明。
- 新增 Android 和 iOS 原生废弃 API 扫描脚本及 Yarn 命令，用于兼容性检查。
- 新增 SDK 升级流程文档和兼容性审计说明。
- 更新项目 Yarn 版本，由 3.6.1 升级到 4.14.1。

## 1.15.2

- 依赖的原生 SDK 升级到版本（`Android` 4.19.3）。

## 1.15.1

- 修复 iOS 编译时 Xcode 尝试编译 objc 模块中的 markdown 文件导致的错误。

## 1.15.0

- 依赖的原生 SDK 升级到版本（`iOS` 4.19.1 和`Android` 4.19.2）。
- 支持 接收服务端发送的流式消息。
- 支持 LZ4 协议压缩。

## 1.14.0

- 依赖的原生 SDK 升级到版本（`iOS` 4.18.1 和`Android` 4.18.1）。
- 底层支持安全 DNS 解析 DoH，提高连通性。
- 支持私有部署时设置 IPv6 格式的 REST 地址。

## 1.13.0

- 依赖的原生 SDK 升级到版本（`iOS` 4.17.1 和`Android` 4.17.1）。
- 在 ChatOptions 中新增 webSocketServer 属性。
- 在 ChatOptions 中新增 webSocketPort 属性。
- 修复原生平台上的 bug。

## 1.12.0

- 依赖的原生 SDK 升级到版本（`iOS` 4.16.2 和`Android` 4.16.1）。

## 1.11.5

- 新增对 Android 15+ 兼容性的 16KB 页面对齐支持。

## 1.11.4

- 修复文件之间循环引用问题。

## 1.11.3

- 修复缺失的功能：是否在聊天的禁言列表。

## 1.11.2

- 修复 android 平台 搜索历史消息的数据 转换问题。

## 1.11.1

- 修复 ios 平台 会话类型的数据 转换问题。

## 1.11.0

- 依赖的原生 SDK 升级到版本（`iOS` 4.15.1 和`Android` 4.15.2）。
- 更新修改消息：作废 `modifyMessageBody`， 新增 `modifyMsgBody`， 文本、自定义消息可以修改 消息体 和 扩展信息，文件、视频、音频、图片、位置、合并转发支持修改扩展信息。
- 图片消息新增对 `gif` 格式图片的支持。详见 `ChatImageMessageBody` 类型。
- 更新创建群组接口： 作废 `createGroup`, 新增 `createGroupEx` 接口替换，新接口支持自定义群头像。
- 附件类型消息支持鉴权，默认不开启，如果开启，需要调用下载相关接口下载附件。详见 `_ChatFileMessageBody.secret`。
- 支持拉取漫游消息时，只拉取指定的群成员发送的消息。详见 `fetchHistoryMessagesByOptions` 接口的 `ChatFetchMessageOptions` 参数
- 支持加载本地会话消息时，只加载指定群成员发送的消息。详见 `getMsgsWithMsgType` 接口
- 新增群组接口，`fetchMemberInfoListFromServer`, 获取群成员列表 时包括成员角色和入群时间。
- 新增群组接口，`updateGroupAvatar`，更新群组头像。
- 更新登录 token 过期提醒机制，由原来有效期时间的 50% 的时候提示，修改为 80% 的时候提示。
- 修改撤销消息，支持群组管理员、创建者、聊天室创建者撤回用其他用户消息。
- 修改群组成员通知事件，由原来每个成员进入退出都需要通知，修改为一次性通知。详见 `ChatGroupEventListener` 类型 `onMembersJoined` 和 `onMembersExited` 方法，原来 `onMemberJoined` 和 `onMemberExited` 作废。
- 新增搜索消息接口 `getConvsMsgsWithKeyword`, 通过 关键字 在本地 搜索指定 会话列表的 消息 id 列表。
- 新增搜索消息接口 `getMessagesWithIds`, 消息 id 列表 在本地搜索消息。
- 更新搜索消息接口 `getConvMsgsWithKeyword`, 作废 `sender` 参数、新增 `senders` 参数。

## 1.8.2

- 修复 使用 react-native 0.77,0.78,0.79,0.80 版本的应用 集成 chatsdk 无法编译通过的问题。

## 1.8.1

- 使用 接口 `fetchGroupInfoWithoutMembersFromServer` 替换 `fetchGroupInfoFromServer`。

## 1.8.0

- 依赖的原生 SDK 升级到版本（`iOS` 4.12.0 和`Android` 4.12.0）。
- 更新 `ChatOptions` ，作废构造方法，新增静态构造方法 `withAppId` 和 `withAppKey`。
- 新增接口 `ChatClient` 的接口 `changeAppId`。
- 更新聊天室 对象 ChatRoom 属性，新增 isInWhitelist、createTimestamp、muteExpireTimestamp。

## 1.7.0

- 依赖的原生 SDK 升级到版本（`iOS` 4.11.0 和`Android` 4.11.0）。
- 更新服务器连接状态监听器 `ChatConnectEventListener`，新增 `onOfflineMessageSyncStart` 和 `onOfflineMessageSyncFinish`
- 更新聊天室监听器 `ChatRoomEventListener`, 作废 `onMuteListAdded`，替换为 `onMuteListAddedV2`
- 更新消息监听器 `ChatMessageEventListener`, 移除作废的接口 `onMessagesRecalled`
- 新增消息管理器 `ChatManager` 接口 `getMessageCount`

## 1.6.2

- 修复 android 平台下推送提醒类型数据转换错误的问题。

## 1.6.1

- 修复 android 平台下编译报错找不到 `CMakeLists.txt` 的问题。

## 1.6.0

- 依赖的原生 SDK 升级到版本（`iOS` 4.8.1 和`Android` 4.8.2）。
- 新增登录携带扩展信息，其它设备被踢收到该扩展信息。（详见 ChatOptions.loginExtraInfo，ChatConnectEventListener.onUserDidLoginFromOtherDeviceWithInfo）
- 新增搜索消息接口：支持一次搜索多种类型的消息。（详见 ChatManager.searchMessages）
- 新增搜素指定会话消息的接口：支持一次搜索多种类型的消息。（详见 ChatManager.searchMessagesInConversation）
- 新增只删除服务器端的聊天室消息。（详见 ChatManager.removeMessagesWithTimestamp）
- 新增加入聊天室接口，可以携带扩展信息，可以决定退出所有的聊天室。携带扩展信息的用户加入聊天室，其他人收到通知。（详见 ChatRoomManager.joinChatRoomEx，ChatRoomEventListener.onMemberJoined）
- 新增会话接口：从数据库中获取指定会话指定时间段的消息数。（详见 ChatManager.getMessageCountWithTimestamp）
- native: 新增错误码 407
- native: 修复服务端获取好友列表（包含好友备注）时，在好友列表无变化时，第二次请求获取不到数据的问题。
- native: 修复特殊情况下附件发送失败，消息仍然成功发送的问题。
- native: 修复拉取漫游消息时 nextkey 错误的问题。
- native: 优化弱网服务器连接成功率。
- native: 修复拉黑联系人时缓存未及时更新的问题。
- native: 修复退出登录再登录后推送可能不工作的问题。
- 更新`ChatConnectEventListener`接口：`onUserDidLoginFromOtherDevice`作废，由`onUserDidLoginFromOtherDeviceWithInfo` 替代。
- `fetchHistoryMessages`作废，由`fetchHistoryMessagesByOptions`替代。
- `joinChatRoom`作废，由`joinChatRoomEx`替代。

## 1.5.1

- 依赖的原生 SDK 升级到版本（`iOS` 4.7.0 和`Android` 4.7.0）。 仅解决原生出现的问题。

## 1.5.0

- 依赖的原生 SDK 升级到版本（`iOS` 4.6.1 和`Android` 4.6.1）。 添加原生 SDK 提供的新功能和修复的问题。
- 更新接口 `recallMessage`, 增加扩展参数。
- 添加撤销消息通知 `onMessagesRecalledInfo`, 作废原来的通知 `onMessagesRecalled`。
- native: 修复服务端获取好友列表（包含好友备注）时，在好友列表无变化时，第二次请求获取不到数据的问题。
- native: 修复特殊情况下附件发送失败，消息仍然成功发送的问题。
- native: 修复拉取漫游消息时 `nextkey` 错误的问题。

## 1.4.0

- 依赖的原生 SDK 升级到版本（`iOS` 4.5.0 和`Android` 4.5.0）。 添加原生 SDK 提供的新功能和修复的问题。
- 新增全局配置选项
  - `enableTLS`: 是否开启安全策略。默认关闭。
  - `messagesReceiveCallbackIncludeSend`: 是否消息监听器接收发送消息的回调通知。默认关闭。
  - `regardImportMessagesAsRead`: 是否将服务器导入的消息设置为已读。
  - `useReplacedMessageContents`: 当发送的文本消息的内容被文本审核（Moderation）服务替换时，是否需要返回给发送方。
- 新增消息回调通知
  - `onMessagePinChanged`: 接收消息置顶的通知。
- 新增多设备事件
  - `CONVERSATION_UPDATE_MARK`: 多设备会话标记更新通知。
- 新增消息管理器相关接口
  - `addRemoteAndLocalConversationsMark`: 添加会话标记。
  - `deleteRemoteAndLocalConversationsMark`: 删除会话标记。
  - `fetchConversationsByOptions`: 获取指定条件的会话列表。
  - `deleteAllMessageAndConversation`: 删除所有会话以及会话的消息。
  - `pinMessage`: 置顶消息。
  - `unpinMessage`: 取消置顶消息。
  - `fetchPinnedMessages`: 获取指定会话的置顶消息。
  - `getPinnedMessages`: 获取指定会话的本地的置顶消息。
  - `getMessagePinInfo`: 获取消息置顶信息详情。
- 新增消息属性
  - `isContentReplaced`: 消息内容是否被修改。主要用户服务器端的消息审核。需要全局配置 `useReplacedMessageContents`。
  - `getPinInfo`: 获取消息的置顶详情。
- 作废接口说明
  - `getMessagesWithKeyword`: `getMsgsWithKeyword` 替换该接口。
  - `getMessages`: `getMsgs` 替换该接口。
  - `getMessageWithTimestamp`: `getMsgWithTimestamp`替换该接口。
  - `getMessagesWithMsgType`: `getConvMsgsWithMsgType`替换该接口。
  - `searchMsgFromDB`: `getMsgsWithMsgType`替换该接口。

## 1.3.1

修复:

- 接收不支持的多设备事件通知导致的程序崩溃。解决方法: 将不支持的类型包装为异常对象，通过监听器告知调用者。修改内容涉及联系人管理器、群组管理器、聊天室管理器。 相关类型 `ChatMultiDeviceEvent`。
- 接收不支持的消息体类型导致程序崩溃。将不支持的类型包装为异常对象，通过监听器告知调用者。 相关类型 `ChatMessageType`。
- `getConversation、getLatestMessage、getLatestReceivedMessage、getConversationUnreadCount、getConversationMessageCount、markMessageAsRead、markAllMessagesAsRead、updateConversationMessage、deleteMessage、deleteMessagesWithTimestamp、deleteConversationAllMessages、getMessagesWithMsgType、getMessages、getMessagesWithKeyword、getMessageWithTimestamp、setConversationExtension、removeMessagesFromServerWithMsgIds、removeMessagesFromServerWithTimestamp`、增加参数 `isChatThread` 默认值为 `false`.
- `createSendMessage` 接口从私有声明变成公开声明。
- `fetchMembersWithChatThreadFromServer` 修改返回值类型
- `ChatTextMessageBody` 修改属性名称: 由 `targetLanguages` 修改为 `targetLanguageCodes`
- 增加 `downloadAttachmentInCombine` 和 `downloadThumbnailInCombine` 接口。
- 支持多 tag 模式的日志输出。

## 1.3.0

新功能

- 依赖的原生 SDK 升级到版本（`iOS` 4.2.0 和`Android` 4.2.1）。 添加原生 SDK 提供的新功能。
- 新增好友备注。详见 `ChatContact`
- 新增全局广播。详见 `ChatMessage.isBroadcast`
- 新增获取已加入群组数量。 详见 `ChatGroupManager.fetchJoinedGroupCount`
- 更新群组申请被拒绝回调通知。 详见`ChatGroupEventListener.onRequestToJoinDeclined`

## 1.2.2

修复:

- 构造`ChatGroup`对象时，`permissionType`属性错误的问题。
- 新增丢失的获取会话消息数目的方法 `getConversationMessageCount`。
- 更新构造各种类型消息的方法，添加可选参数 `receiverList` 。
- 修复和优化消息对象属性 `ChatMessage.attributes`。

## 1.2.1

修复:

- 移除创建消息对象的参数 `secret`。该参数由服务器生成，在发送消息成功之后会获取到。

## 1.2.0

新功能

- React-Native 从 0.66.5 升级到 0.71.11

改进

- 依赖的原生 SDK 升级到版本 4.1.1（`iOS`和`Android`）。 添加原生 SDK 提供的新功能。
- 优化断线通知，分离出服务器主动断线的通知，用户可以具体处理服务器主动断线的原因。
- 使用 commitlint 优化 git 提交规范。 不符合规范的代码不能提交。
- 使用 lefthook 优化 git commit。 添加使用 gitleaks 检查敏感信息。
- 新增合并类型消息体，创建合并消息方法，以及获取合并消息内容方法。
- 支持修改文本消息内容，新增修改属性。
- 新增消息修改回调通知。
- 新增设置自定义当前设备类型和名称。
- 新增使用 token 踢指定设备和踢所有设备。
- 新增使用 token 获取在线设备列表。
- 更新多设备通知事件。
- 更新连接状态通知事件。
- 更新消息通知事件。
- 更新聊天室通知事件。

问题已修复

- 修复 android 平台下由于添加表情响应导致应用程序崩溃的问题。

### 细节

重命名 API

- 在 `ChatManager` 对象中，`deleteAllMessages` 被重命名为 `deleteConversationAllMessages`.
- 在 `ChatRoomEventListener` 对象中，`onRemoved` 被重命名为 `onMemberRemoved`.
- 在 `ChatGroupEventListener` 对象中，`onUserRemoved` 被重命名为 `onMemberRemoved`.
- 在 `ChatRoomEventListener` 对象中，`onChatRoomDestroyed` 被重命名为 `onDestroyed`。
- 在 `ChatGroupEventListener` 对象中，`onGroupDestroyed` 被重命名为 `onDestroyed`。

更新的 API

- `getLoggedInDevicesFromServer`: 添加令牌支持。
- `kickDevice`: 添加令牌支持。
- `kickAllDevices`: 添加令牌支持。

添加了 API

- `fetchConversationsFromServerWithCursor`: 从服务器获取带分页的对话列表。
- `fetchPinnedConversationsFromServerWithCursor`: 通过分页从服务器获取固定对话列表。
- `pinConversation`: 设置是否固定对话。
- `modifyMessageBody`: 修改本地消息或服务器端消息。
- `fetchCombineMessageDetail`: 获取有关组合类型消息的信息。
- `selectPushTemplate`: 选择带有模板名称的推送模板进行离线推送。
- `fetchSelectedPushTemplate`: 获取选定的推送模板以进行离线推送。

已弃用的 API

- fetchAllConversations: 请改用`fetchConversationsFromServerWithCursor`。

更新数据对象

- `ChatConversation`: 添加 `isPinned` 和 `pinnedTime` 属性。
- `ChatMessageType`: 添加`COMBINE`类型消息正文。
- `ChatMessage`: 添加`receiverList`属性。
- 创建发送消息: 添加`secret`参数。
- `ChatMessageBody`: 添加 `lastModifyOperatorId`、`lastModifyTime` 和 `modifyCount` 属性。
- `ChatOptions`: 添加 `enableEmptyConversation`、`customDeviceName` 和 `customOSType` 属性。
- `ChatMultiDeviceEvent`: 添加 `CONVERSATION_PINNED`、`CONVERSATION_UNPINNED` 和 `CONVERSATION_DELETED`。

添加数据对象

- `ChatCombineMessageBody`: 添加组合消息正文对象。

更新监听器

- `ChatConnectEventListener.onUserDidLoginFromOtherDevice`: 添加`deviceName`参数。
- `ChatConnectEventListener`: 添加 `onUserDidRemoveFromServer`、`onUserDidForbidByServer`、`onUserDidChangePassword`、`onUserDidLoginTooManyDevice`、`onUserKickedByOtherDevice`、`onUserAuthenticationFailed` 事件通知。
- `ChatConnectEventListener.onDisconnected`: 删除代码参数。
- `ChatMultiDeviceEventListener`: 添加`onMessageRemoved`事件通知。
- `ChatMultiDeviceEventListener`: 添加`onConversationEvent`事件通知。
- `ChatMessageEventListener`: 添加`onMessageContentChanged`事件通知。
- `ChatRoomEventListener.onRemoved`: 添加`reason`参数。

## 1.1.2

新功能

- 原生 SDK 升级到版本 4.0.2（`iOS`和`Android`）。
- 添加获取当前 SDK 版本的 api。
- 添加 `setMemberAttribute` 组管理器 api。
- 添加 `fetchMemberAttributes` 组管理器 api。
- 添加 `fetchMembersAttributes` 组管理器 api。
- 添加 `fetchHistoryMessagesByOptions` 聊天管理器 api。
- 添加 `deleteMessagesWithTimestamp` 聊天管理器 api。

改进

- 删除敏感信息。
- 改进日志。
- 添加 `ChatGroupEventListener.onMemberAttributesChanged` 通知。
- 更新 `fetchHistoryMessages` 聊天管理器 api。
- 添加 `ChatConnectEventListener.onAppActiveNumberReachLimit` 通知。
- 优化 iOS 文件类型的消息。

问题修复

- `renewAgoraToken`: 修复更新 token 接口。
- 安卓平台: 修复发送视频消息失败的问题。

## 1.1.1

修复:

- `fetchJoinedGroupsFromServer` 修复获取加入的公开群的扩展属性为空的问题。

---

## 1.1.0

新增特性:

- 依赖的原生 SDK 升级为 4.0.0 版本 (`iOS` 和 `Android`)。
- 新增实现聊天室属性自定义功能。
- 新增 `fetchConversationsFromServerWithPage` 实现从服务器分页获取会话列表。
- 新增 `ChatMessage#messagePriority` 实现聊天室消息优先级功能。
- 新增 `removeMessagesFromServerWithTimestamp` 和 `removeMessagesFromServerWithMsgIds` 实现单向删除服务端历史消息。

优化:

- 去除测试数据的敏感信息。
- ChatGroupManager 类方法 `inviterUser` 更名为 `inviteUser`
- ChatMultiDeviceEvent 枚举类型 `GROUP_ADD_USER_WHITE_LIST` 更名为 `GROUP_ADD_USER_ALLOW_LIST`
- ChatMultiDeviceEvent 枚举类型 `GROUP_REMOVE_USER_WHITE_LIST` 更名为 `GROUP_REMOVE_USER_ALLOW_LIST`

修复:

- 原生部分修复不安全代码。
- 获取会话可能失败的问题。
- 解决回调方法可能多次进入主线程导致死锁的问题。该问题只可能发生在 iOS 平台。

---

## 1.0.11

更新内容:

- 依赖的原生 SDK 升级为 3.9.9 版本 (`iOS` 和 `Android`)。

修复内容:

- 修复极端情况下 SDK 崩溃的问题。
- 其它修复内容，详见 3.9.8 和 3.9.9 版本(`iOS` 和 `Android`)。

---

## 1.0.10

修复内容:

- android 平台进行 json 转换可能出现超限问题，返回结果的数据元素超过 50 个会抛出异常。涉及返回数组的接口。

---

## 1.0.9

主要变更:

- 依赖的原生 SDK 升级为 3.9.7.1 版本 (仅升级 `iOS` 版本)。

修复内容:

- 修复聊天室属性相关问题。
- 更新群组监听器。

更新内容:

- `ChatGroupEventListener` add `onDetailChanged` notification.
- `ChatGroupEventListener` add `onStateChanged` notification.

---

## 1.0.8

主要变更:

- 依赖的原生 SDK 升级为 3.9.7 版本。
- 新增聊天室自定义属性功能。
- 新增限制连接边缘节点的范围。
- 群组属性添加禁用状态，需要开发者在服务端设置。

修复内容:

- 修复极少数场景下，从服务器获取较大数量的消息时失败的问题。
- 修复数据统计不正确的问题。
- 修复极少数场景下打印日志导致的崩溃。

增加内容:

- `updatePushNickname`: 更新推送显示标题。
- `updatePushDisplayStyle`: 更新推送显示的样式。
- `fetchPushOptionFromServer`: 获取推送样式配置信息。
- `fetchChatRoomAttributes`: 获取聊天室自定义属性。
- `addAttributes`: 添加聊天室自定义属性。
- `removeAttributes`: 删除聊天室自定义属性。
- `ChatPushDisplayStyle`: 推送显示样式类型。
- `ChatPushOption`: 推送选项类型。
- `ChatAreaCode`: 区域代码类型。

重命名内容:

- `ChatGroupPermissionType` 是 `ChatGroupType` 的新名字。

更新内容:

- `ChatGroupOptions` 增加 `isDisabled` 属性。
- `ChatRoomEventListener` 增加 `onSpecificationChanged`, `onAttributesUpdated`, `onAttributesRemoved` 通知。

---

## 1.0.7

Improvements

- The dependent native SDK (iOS and Android) is upgraded to V3.9.5.
- Support push notification settings operation. see {@link ChatPushManager}
- Support push config setting for FCM. see {@link ChatPushConfig}
- Support push initialization Settings. see {@link ChatOptions#pushConfig}
- Support push config setting update. see {@link ChatClient#updatePushConfig}
- The listener method has been made optional.
- Update the release script.
- sync update demonstration app.

Issues fixed

- Fix bug: Json parse error for type field.

The following APIs are added:

- `setConversationExtension`: set conversation extension.
- `insertMessage`: insert a message.
- `deleteMessagesBeforeTimestamp`: Deletes messages before the specified timestamp.
- `getThreadConversation`: Gets or creates a conversation for thread.

The following APIs are renamed:

- `unSubscribe` is renamed `unsubscribe`.

The following Object are updated:

- `ChatConversation` add `isChatThread` attribute.

---

## 1.0.6

New features

- Add a field {@link ChatMessage#isOnline} in chat messages.

Improvements

- The API reference example is updated.
- The dependent native SDK (iOS and Android) is upgraded to V3.9.4.
- React-Native upgrade to 0.66.4 LTS version.
- The android platform no longer needs to perform additional operations.
- agora-react-native-chat was changed to react-native-agora-chat.

The following APIs are renamed:

- `deleteRemoteConversation` is renamed `removeConversationFromServer`.
- `loadAllConversations` is renamed `getAllConversations`.
- `getConversationsFromServer` is renamed `fetchAllConversations`.
- `getUnreadMessageCount` is renamed `getUnreadCount`.
- `fetchLatestMessage` is renamed `getLatestMessage`.
- `fetchLastReceivedMessage` is renamed `getLatestReceivedMessage`.
- `unreadCount` is renamed `getConversationUnreadCount`.
- `getMessagesFromTime` is renamed `getMessageWithTimestamp`.
- `WhiteList` is renamed `AllowList`.
- `BlackList` is renamed `BlockList`.

The following API are deprecated and removed:

- `getMessageById`
- `insertMessage`
- `appendMessage`

Issues fixed

- Fix bug: Type declaration entry point is incorrect
- Optimize: The android platform no longer needs to perform additional operations.

---

## 1.0.5

- Implement IM foundation functions.
- Implement base message send and receive functions.
- Implement group functions.
- Implement chat room functions.
- Implement contact functions.
- Implement user functions.
- Implement user presence functions.
- Implement message moderation functions.
- Implement message translation functions.
- Implement message reaction functions.
- Implement message thread functions.
- The dependent native SDK (ios and android) was upgraded to version 3.9.3.
