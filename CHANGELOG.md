_English | [Chinese](./CHANGELOG.zh.md)_

# Update Log

## 5.2.2

- Upgrade the underlying native SDKs to iOS 5.2.2 and Android 5.2.2.

### New Features

- Add `ChatRoomManager.fetchChatRoomMuteListFromServer` on iOS and Android. Chat room owners and admins can fetch muted members by page and get their mute expiration times as Unix timestamps in milliseconds. The existing `fetchChatRoomMuteList` still returns only member IDs.

### Bug Fixes

- (iOS) `ChatGroupManager.getGroupNamecard` returns `undefined` instead of an empty string when a group member's namecard is unset, deleted, or not found in the local cache.
- (iOS) `ChatGroupManager.fetchGroupInfoWithoutMembersFromServer` now rejects with a `ChatError` when the group has been disbanded.
- (iOS) Fix path handling for image messages sent from local files, including GIFs. The native SDK now keeps the original, compressed, and thumbnail paths separate.

## 5.2.0

- Upgrade the underlying native SDKs to iOS 5.2.0 and Android 5.2.1.

### New Features

- Add multi-body messages: a single message can now carry several message bodies (for example, text plus files). `ChatMessage` adds `bodies` (the full list) and `contentType` (`ChatMessageType.MULTIBODY` when the message has more than one body, otherwise the type of its only body), `ChatMessage.createSendMessage` accepts `bodies` as an alternative to `body`, and `ChatMessage.appendBody` / `ChatMessage.setBodies` append a body or replace the whole list before sending. The native SDK allows at most 20 bodies per message and validates the type combination when sending.
- Add `ChatClient.getConnectionState`, which returns the three-state `ChatConnectionState` (`connected`, `connecting`, `disconnected`).
- Add `ChatOptions.disconnectNotifyThreshold` (unit: seconds, default: `10`). When a recoverable disconnection is restored within the threshold, `onDisconnected` is not called.

### Behavior Changes

- `ChatMessage.body` is now an accessor over `bodies`: reading it returns the first body, and assigning it replaces the whole list with that single body. For a single-body message nothing changes. Because it is no longer an own property, `JSON.stringify(message)` contains `bodies` instead of `body`.
- `ChatOptions.enableChatroomConversation` now means whether chatroom conversations are included when getting the local conversation list. It no longer controls whether conversations are created or stored, and does not affect sending or receiving chatroom messages.
- `ChatConnectEventListener.onDisconnected` can now be deferred by `ChatOptions.disconnectNotifyThreshold`.
- (Android) The native SDK now disconnects in the background only when `usePushInBackground` is enabled and a push token is bound, 10 seconds after the app enters the background (previously: for FCM, 3 minutes). This React Native SDK does not expose `usePushInBackground`, so by default the connection is no longer closed because of the background transition.

### Improvements

- Message upload and download progress is now reported at the message level for multi-body messages (aggregated by file size). The result of a download is reported once per request.

### Deprecations

- `ChatClient.isConnected` is deprecated by the native SDKs; use `ChatClient.getConnectionState` instead.

### Bug Fixes

- (iOS) Fix group invitation events losing their reason/message: the iOS bridge sent the invitation reason under the key `message` while the TypeScript layer reads `reason`, so `ChatGroupEventListener.onInvitationReceived` always received `undefined`. The bridge now sends `reason`, matching Android and the TS layer. The same key misalignment affected `onAutoAcceptInvitationFromGroup` (`message` vs `inviteMessage`) and is fixed the same way.
- Preserve the optional `buildingName` field when creating, sending, and reading location messages.

## 5.1.1

Wrapper-only release; the underlying native SDKs remain iOS 5.1.0 and Android 5.1.0.

### Bug Fixes

- (Android/iOS) Unify dispatch fallback errors: unknown method names and routes with no platform implementation now answer `OPERATION_UNSUPPORTED` (111) instead of code 1. Previously, iOS crashed the app with an uncaught `NSException` for unknown method names, and Android rejected with a raw error instead of a `ChatError`.
- (Android) Requests whose arguments cannot be parsed now answer `INVALID_PARAM` (110) instead of code 1.

## 5.1.0

- Upgrade the underlying native SDKs to iOS 5.1.0 and Android 5.1.0.

### Breaking Changes

- Android now synchronizes conversations automatically after login: the native default for `ChatOptions.dataSyncType` changes from `ChatDataSyncType.None` to `ChatDataSyncType.Conversations`, matching iOS. Omitting this option uses the native default.
- Local conversation lists exclude chatroom conversations by default. Add `ChatOptions.enableChatroomConversation`, which defaults to `false`. Set it to `true` before initializing the SDK to create conversations when sending or receiving chatroom messages.

### New Features

- Add `ChatManager.getConversationsFromDB` to paginate local conversations. Add the corresponding `ChatOptions.autoLoadConversations` option (default: `true`); set it to `false` when initializing the SDK before using pagination.
- Add the `isSort` parameter to `ChatManager.getAllConversations` (default: `true`): pinned conversations come first, followed by unpinned conversations in descending order of the latest message timestamp; pass `false` to skip sorting.
- Android now exposes the group invitation confirmation setting through `ChatGroup.configs.inviteNeedConfirm`.
- Android adds the `GROUP_UPDATE` multi-device event (34) for group information changes. This event is now supported on both platforms.

### Improvements

The native SDK upgrade includes the following improvements:

- Enable WAL mode for the local database to improve concurrent reads and writes. Android also improves read connection pooling, lazy loading of contact remarks, and database migration.
- Use NTP-adjusted time to check token expiration, reducing incorrect results caused by device clock differences. NTP time synchronization must be enabled on iOS.
- Android increases the TCP/WebSocket connection timeout from 5 to 20 seconds, the non-attachment HTTP request timeout from 10 to 20 seconds, and the overall login timeout from 30 to 70 seconds. Internal reconnection waits during message sending and DNS list requests now use a 20-second timeout.
- Android rebuilds `libcipherdb.so` with NDK 29 and enables certificate validation for chunked uploads over DoH.

### Bug Fixes

- (iOS) Fix `ChatContactManager.deleteContact` inverting the `keepConversation` behavior: the value was passed directly to the native `isDeleteConversation` parameter, so the conversation was deleted when `keepConversation` was `true` and retained when `false`. The parameter now behaves as documented. Android is unaffected.

The native SDK upgrade includes the following fixes:

- Fix incorrect ordering of group message and group event callbacks, and failures to apply repeated server address changes in private deployments.
- Fix failures to reconnect after network errors. Android also fixes reconnection hangs and occasional deadlocks.
- (Android) Fix crashes when push token uploads overlap with logout, and stale upload tasks incorrectly updating local token state.
- (Android) Fix conversation last messages not being updated after fetching message history from the server.
- (Android) Fix crashes caused by empty message IDs and database errors caused by empty message bodies. Messages with empty bodies are no longer stored or delivered through callbacks.
- (Android) Fix crashes when calling `ChatManager.deleteAllMessageAndConversation` before login.
- (Android) Fix missing send callbacks for invalid attachment remote paths, and incorrect unit conversion for attachment upload HTTP timeouts.
- (Android) Fix crashes when updating user attributes and JNI local reference leaks in user attribute callbacks.
- (Android) Fix timing-related crashes between local cleanup and callback threads when leaving or destroying groups, and crashes when resetting connection address lists.
- (Android) Fix uninitialized Presence timestamps and missing page size validation.
- (iOS) Fix potential crashes when iterating over DNS configuration.
- (iOS) Fix `ChatUserInfoManager.fetchSubscribedUsers` returning an empty array after subscribing to user information.
- (iOS) Fix missing send callbacks when automatic attachment upload is disabled and the attachment remote path is empty.
- (iOS) Fix incorrect conversation do-not-disturb information caused by parsing errors during multi-device synchronization.

For native release details, see [Android 5.1.0](https://doc.easemob.com/document/android/releasenote.html#v5-1-0-dev-2026-9-24) and [iOS 5.1.0](https://doc.easemob.com/document/ios/releasenote.html#v5-1-0-dev-2026-9-24).

## 5.0.0

This is a major release with breaking changes. Starting from this version, the React Native SDK version number is kept in sync with the underlying native SDK versions.

- Dependent native SDKs are upgraded to versions (iOS 5.0.0 and Android 5.0.0).
- iOS integration: Swift Package Manager (SPM) is the recommended default integration from this version; CocoaPods remains supported, and `ChatSdk.podspec` picks one automatically based on the host app environment. See [SPM integration](./docs/spm.md).

### Breaking Changes

#### Login and Disconnection

- Token login only: `ChatClient.loginWithToken` is the only remaining login method. Remove password login `ChatClient.login`, Agora token login `ChatClient.loginWithAgoraToken`, account registration `ChatClient.createAccount`, and `ChatClient.isLoginBefore`.
- Auto-login is removed: the `autoLogin` property of `ChatOptions` and the `onUserDidLoginFromOtherDevice` callback are removed; call `loginWithToken` proactively after app startup.
- Rename `ChatClient.renewAgoraToken` to `ChatClient.renewToken`.
- Device management APIs now authenticate with a token instead of a password: `ChatClient.getLoggedInDevicesFromServer(userId, token)`, `ChatClient.kickDevice(userId, token, resource)`, and `ChatClient.kickAllDevices(userId, token)`.
- Connection events: the server-side disconnection callbacks of `ChatConnectEventListener` are consolidated into a single `onDisconnected(errorCode?, info?)` callback that carries the reason as an error code (see the new `ChatDisconnectErrorCode` enum, whose values match the native `EMError` codes). Remove `onAppActiveNumberReachLimit`, `onUserDidLoginFromOtherDeviceWithInfo`, `onUserDidRemoveFromServer`, `onUserDidForbidByServer`, `onUserDidChangePassword`, `onUserDidLoginTooManyDevice`, `onUserKickedByOtherDevice`, and `onUserAuthenticationFailed`. For `USER_LOGIN_FROM_OTHER_DEVICE` (206), the device name and extension information are carried by the `info` parameter. The error code is passed through unchanged and codes not listed in the enum may also be received: the logout reasons (8, 104, 110, 202, 204, 206, 207, 213, 214, 216, 217, 220, 304, 305) invalidate the login state and require logging in again; the connection reasons (2, 4, 300, 303, 306) and any unlisted code keep the user logged in while the SDK reconnects automatically. A network disconnection carries no code on iOS and `NETWORK_ERROR` (2) on Android. A logout caused by token expiration still only fires `onTokenDidExpire`.

#### Message Read Receipts

- Message read receipts are reworked to batch sending: remove `ChatManager.sendMessageReadAck`, `sendGroupMessageReadAck`, `sendConversationReadAck`, `markAllConversationsAsRead`, `markMessageAsRead`, `markAllMessagesAsRead`, `fetchGroupAcks`, and `groupAckCount`; add `ChatManager.sendMessageReadReceipts` (send read receipts in batches), `clearConversationUnreadMessageCount`, `clearAllConversationUnreadMessageCount` (clearing the unread count no longer sends read receipts), `getGroupMessageReadReceipts`, and `fetchGroupMessageReadReceipts`. Remove the `onMessagesRead`, `onGroupMessageRead`, and `onConversationRead` callbacks and add the unified `onMessageReadReceipts` callback in `ChatMessageEventListener`; replace the `ChatGroupMessageAck` model with `ChatGroupReadReceipt` (the `from` field changes from a user ID string to a `ChatGroupMemberInfo` object, and the `content` field is removed), and add the `ChatMessageReadReceipt` model.
- Rename message read-state properties in `ChatMessage`: `hasReadAck` -> `isPeerRead`, `hasRead` -> `isRead`, `needGroupAck` -> `isNeedReadReceipt`, and `groupAckCount` -> `groupReadReceiptCount`. `isPeerRead`, `isRead`, and `groupReadReceiptCount` are read-only now; set `isNeedReadReceipt` before sending a message to request a read receipt for it.

#### Group Configuration

- Group configuration model refactor: remove the `ChatGroupStyle` enum and the `ChatGroupOptions` class; add the `ChatGroupConfigs` class (`isPublic`, `joinApprovalRequired`, `allowInvites`, `maxCount`, `inviteNeedConfirm`, `ext`) and the `ChatGroupConfigsType` enum. The `options` property of `ChatGroup` is replaced by `configs`, `createGroupEx` takes `configs` instead of `options`, the deprecated `createGroup` method is removed, and the `isDisabled` property moves to the top level of `ChatGroup`. Add `ChatGroupManager.updateGroupConfigs` to update group configs by type after group creation. Remove `ChatGroupManager.fetchPublicGroupsFromServer`.

#### Removed Legacy APIs

- Server-side pull APIs are removed in favor of the data automatically synced after login: `ChatManager.fetchAllConversations`, `ChatManager.fetchConversationsFromServerWithPage`, `ChatManager.fetchConversationsFromServerWithCursor`, `ChatManager.fetchPinnedConversationsFromServerWithCursor`, `ChatManager.fetchConversationsByOptions`, `ChatGroupManager.fetchJoinedGroupsFromServer`, `ChatContactManager.getAllContactsFromServer`, `ChatContactManager.fetchAllContacts`, and `ChatContactManager.fetchContacts`; read local data instead after `onDataSyncFinish`. The `onContactSyncStart` and `onContactSyncFinish` callbacks are removed. The `requireAck` and `enableAutoSyncContacts` properties of `ChatOptions` are removed, and the `ChatConversationFetchOptions` class is removed.
- Remove `ChatRoomManager.createChatRoom` and `ChatRoomManager.destroyChatRoom`; create and destroy chat rooms through the server-side REST API. The native SDKs on both platforms have also removed `getAllChatRooms`.
- Remove `ChatManager.reportMessage`; report messages to your app server instead.
- Remove long-deprecated APIs (use the replacements): `ChatRoomManager.joinChatRoom` (use `joinChatRoomEx`), `ChatGroupManager.fetchGroupInfoFromServer` (use `fetchGroupInfoWithoutMembersFromServer`), `ChatManager.searchMsgFromDB`/`getMessagesWithMsgType`/`getMessages`/`getMessagesWithKeyword`/`getMessageWithTimestamp` and the same four deprecated methods on `ChatConversation` (use `getMsgsWithMsgType`/`getMsgs`/`getMsgsWithKeyword`/`getMsgWithTimestamp`), `ChatManager.modifyMessageBody` (use `modifyMsgBody`), `ChatManager.fetchHistoryMessages` (use `fetchHistoryMessagesByOptions`), `ChatImageMessageBody.thumbnailSecret` (use `secret`), `ChatFetchMessageOptions.from` (use `senders`), the deprecated `sender` parameter of `ChatManager.getConvMsgsWithKeyword` and `ChatConversation.getMsgsWithKeyword` (use `senders`), `ChatRoom.muteList` (use `muteKVList`), the deprecated group callbacks `onMemberJoined`/`onMemberExited` (use `onMembersJoined`/`onMembersExited`), and the deprecated chat room callback `onMuteListAdded` (use `onMuteListAddedV2`). The public constructor of `ChatOptions` is removed; use `ChatOptions.withAppKey` or `ChatOptions.withAppId`. The deprecated event constants `onMessagesRecalled`, `onMessageReadAck`, `onMessageDeliveryAck`, and `onMessageStatusChanged` are removed.

#### Other Behavior Changes

- The statistical scope of `ChatManager.getUnreadMessageCount` changes: chat room conversations, thread messages, and conversations whose push remind type is `MentionOnly` or `None` are no longer counted.

#### Push Credentials

- Remove the `pushConfig` property of `ChatOptions` and the `ChatPushConfig` class: the configuration object that carried the vendor push appId / appKey / certificate name is no longer serialized by `ChatOptions`, and the native branches that read it are removed as well (the `EMOptions` mapping in the iOS `ExtSdkToJson`, and the `EMPushConfig` building in the Android `ExtSdkOptionsHelper`). **Initializing the Android vendor pushes (FCM, HUAWEI, Xiaomi, Meizu, OPPO, vivo) moves to the native project** (push dependencies, manifest, and `EMPushConfig`); the SDK only binds the device token.
- The two iOS certificate names became initialization options: add `ChatOptions.apnsCertName` (APNs) and `ChatOptions.pushKitCertName` (PushKit), which are passed to the native `EMOptions` by `ChatClient.init` and cannot change at runtime. The native SDK reads them when a token is bound instead of being written while binding.
- Remove `ChatClient.updatePushConfig(config)` in favor of `ChatClient.bindDeviceToken({ deviceToken, notifierName? })`: `notifierName` is the vendor push credential required on Android (FCM Sender ID, HUAWEI/Honor app ID, Xiaomi/Meizu app ID, OPPO app key, or the vivo `appId#appKey`) and is ignored on iOS, where the certificate name comes from `ChatOptions.apnsCertName`.

### New Features

- Data sync: add the `dataSyncType` property in `ChatOptions` and the `ChatDataSyncType` enum to configure automatic sync of conversations, contacts, and joined groups after login. Add the `onDataSyncStart`, `onDataSyncFinish`, and `onDatabaseOpened` callbacks in `ChatConnectEventListener`.
- Add the `displayName` and `displayAvatar` properties in `ChatConversation` (both may be empty).
- Add the `ConversationUnreadMessageCountCleared`(65) and `AllConversationUnreadMessageCountCleared`(66) multi-device events, which are fired when another device of the current account clears conversation unread counts.
- Add the `GROUP_UPDATE`(34) multi-device event, when another device of the current account updates the group information.
- Add `ChatManager.deleteConversations` to delete multiple local conversations at once, with an option to also delete the messages in them. IDs of conversations that do not exist are ignored.
- Add `ChatClient.bindDeviceToken({ deviceToken, notifierName? })` to bind the push token of the device, replacing the removed `ChatClient.updatePushConfig` (the method existed in 4.x; it is renamed here and its parameters are adjusted).
- Add the `apnsCertName` and `pushKitCertName` properties in `ChatOptions` to configure the iOS APNs and PushKit certificate names at initialization; both are available on iOS only and are ignored on other platforms.
- Add the iOS-only PushKit (VoIP push) APIs: `ChatClient.bindPushKitToken({ deviceToken })` binds a token and `ChatClient.unbindPushKitToken()` unbinds it, calling the native asynchronous `registerPushKitToken:completion:` and `unRegisterPushKitTokenWithCompletion:`; on other platforms both do nothing. Binding before login fails but caches the token, which the SDK binds automatically after the next successful login; `ChatClient.logout` with `unbindDeviceToken` set to `true` unbinds the PushKit token as well.

### Bug Fixes

- Fix `ChatManager.getConvMsgsWithKeyword` on Android: when the optional `senders` parameter was omitted, the native bridge passed a sender list containing an empty string, so the keyword search in the local database always returned an empty result. Omitting `senders` now disables sender filtering as documented.
- Fix `ChatManager.getUnreadCount` on iOS: it now uses the native unread-count statistic, so chat room conversations, chat threads, and conversations whose push remind type is `MentionOnly` or `None` are excluded, consistent with Android.
- Fix event payload key mismatches between the native bridge and the TypeScript layer: `onAdminAdded`/`onAdminRemoved` in `ChatGroupEventListener` now correctly carry `admin`, `onAllGroupMemberMuteStateChanged`/`onAllChatRoomMemberMuteStateChanged` now correctly carry `isAllMuted`, `onRequestToJoinDeclined` on iOS now carries `decliner` (previously always `undefined` on iOS), and `ChatRecalledMessageInfo.recalledConvId` is now populated from recall events.
- `ChatMessage.isPeerRead`, `ChatMessage.isRead`, and `ChatMessage.groupReadReceiptCount` are now typed as `readonly` in TypeScript, matching the native read-only semantics.
- Fixes included from the upgraded native SDKs:
  - Fix the issue where the local login state might not be cleaned up in time after the account is forcibly disconnected by the server (including login on another device, account removal, or account disablement).
  - (Android) Fix the issue where the database cache of the previous account might be reused when switching accounts.
  - (Android) Fix the issue where reusing the request identifier when modifying a message could cause response matching errors.
  - (Android) Fix the issue where the group namecard could not be set to an empty string in some scenarios.
  - (Android) Fix the issue where MD5 pre-verification might still be performed when uploading attachments after the attachment MD5 verification was disabled.
  - (Android) Fix several concurrency safety issues in network transmission, task queues, and database caching.
  - (iOS) Fix the issue where uploading an attachment might hit the 2 MB size limit when `displayName` was not set; the SDK now falls back to the local file name as the display name.

## 1.20.0

- Dependent native SDKs are upgraded to versions (iOS 4.24.1 and Android 4.24.1).
- Add `ChatManager.searchMessagesFromServer` method to search for messages from the server, and the `ChatMessageSearchOption`, `ChatSearchServerMessageResult`, and `ChatSearchKeywordMatchType` types. To use this method, you need to activate the message search value-added service on the Console.
- Add the `webhookEnv` property in `ChatMessage`.
- Add the `ntpServers` property in `ChatOptions`.

## 1.18.0

- Dependent native SDKs are upgraded to versions (iOS 4.22.0 and Android 4.22.0).
- Add `enableUserInfo` and `enableAutoSyncContacts` properties in `ChatOptions`.
- Add `ChatGroupManager.updateGroupNamecard` and `ChatGroupManager.getGroupNamecard` methods to update and get the group namecard, and the `ChatGroupEventListener.onUserGroupNamecardChanged` callback.
- Add `namecard`, `nickname`, and `avatarUrl` properties in `ChatGroupMember`.
- Add `userInfo` and `addTimestamp` properties in `ChatContact`, and the `onContactSyncStart`, `onContactSyncFinish`, and `onContactInfoUpdate` callbacks in `ChatContactEventListener`.
- Add `ChatUserInfoManager.getLocalUserInfoByIds`, `subscribeUsersInfo`, `unsubscribeUsersInfo`, and `fetchSubscribedUsers` methods, and the `ChatUserInfoEventListener` listener.
- Add `ChatManager.voiceMessageToText` and `ChatManager.voiceFileToText` methods to convert voice to text, and the `ChatVoiceParam` class.
- Add `ChatManager.downloadBigImage` method, and the `bigImageLocalPath`, `bigImageRemotePath`, `bigImageDownloadStatus`, and `isOriginalImage` properties in `ChatImageMessageBody`.
- Add the `text` property in `ChatVoiceMessageBody`.
- Add the `senderInfo` property in `ChatMessage`, and the `ChatMessageSenderInfo` class.

## 1.15.3

- Fix Android and iOS native input conversion so optional fields are only applied when provided, preserving explicit user input instead of overwriting it with bridge defaults.
- Align TypeScript message factory and message body constructor optionality with native SDK semantics for file, image, video, voice, and location messages.
- Correct `ChatPresence.lastTime`, `ChatPresence.expiryTime`, `ChatRoom.memberCount`, and `ChatRoom.maxUsers` types from string to number.
- Update Android native wrappers to use async SDK APIs, and document Android-specific parameter limitations for `deleteContact.keepConversation` and `addMembers.welcome`.
- Add native deprecated API scan scripts and Yarn commands for Android and iOS compatibility checks.
- Add SDK upgrade workflow documentation and compatibility audit notes.
- Update the project Yarn release from 3.6.1 to 4.14.1.

## 1.15.2

- Dependent native SDKs are upgraded to versions (Android 4.19.3).

## 1.15.1

- Fix iOS build error where Xcode attempts to compile markdown files in the objc module.

## 1.15.0

- Dependent native SDKs are upgraded to versions (iOS 4.19.1 and Android 4.19.2).
- Supports receiving streaming messages sent by the server.
- Supports LZ4 protocol compression.

## 1.14.0

- Dependent native SDKs are upgraded to versions (iOS 4.18.1 and Android 4.18.1).
- Supports secure DNS resolution DoH at the underlying layer, improving connectivity.
- Supports setting IPv6 format REST addresses for private deployment.

## 1.13.0

- Dependent native SDKs are upgraded to versions (iOS 4.17.1 and Android 4.17.1).
- Add webSocketServer property in ChatOptions.
- Add webSocketPort property in ChatOptions.
- Fix bugs on native platform.

## 1.12.0

- Dependent native SDKs are upgraded to versions (iOS 4.16.2 and Android 4.16.1).

## 1.11.5

- Add 16KB page alignment support for Android 15+ compatibility.

## 1.11.4

- Fix circular dependencies between files.

## 1.11.3

- Fix the missing feature: Whether it is in the muted list of the chat.

## 1.11.2

- Fix the data conversion issue of EMFetchMessageOption on the android platform.

## 1.11.1

- Fix the data conversion issue of session types on the ios platform.

## 1.11.0

- Dependent native SDKs are upgraded to versions (iOS 4.15.1 and Android 4.15.2).
- Updated message modification: `modifyMessageBody` is deprecated, and `modifyMsgBody` is added. For text and custom messages, both the message body and extension information can be modified. For file, video, audio, image, location, and merged forward messages, only extension information can be modified.
- Image messages now support GIF format. For details, see the `ChatImageMessageBody` type.
- Update on the group creation interface: The `createGroup` interface is deprecated, and a new `createGroupEx` interface is added as a replacement. The new interface supports custom group avatars.
- Attachment-type messages support authentication, which is disabled by default. If enabled, you need to call relevant download interfaces to download attachments. For details, see `_ChatFileMessageBody.secret`.
- Supports pulling only messages sent by specified group members when fetching roaming messages. For details, see the `ChatFetchMessageOptions` parameter of the `fetchHistoryMessagesByOptions` interface.
- Supports loading only messages sent by specified group members when loading local conversation messages. For details, see the `getMsgsWithMsgType` interface.
- Added a group interface, `fetchMemberInfoListFromServer`, which retrieves the group member list including member roles and join times.
- Added a group interface, `updateGroupAvatar`, to update the group avatar.
- Updated the login token expiration reminder mechanism, which is changed from reminding when 50% of the validity period has passed to 80%.
- Modified message revocation to allow group administrators, creators, and chat room creators to revoke messages sent by other users.
- Modified group member notification events, changing from notifying for each member's entry or exit to one-time notification. For details, see the `onMembersJoined` and `onMembersExited` methods in the `ChatGroupEventListener` type; the original `onMemberJoined` and `onMemberExited` are deprecated.
- Added a message search interface `getConvsMsgsWithKeyword` to search for message ID lists of specified conversation lists locally by keyword.
- Added a message search interface `getMessagesWithIds` to search for messages locally by message ID list.
- Updated the message search interface `getConvMsgsWithKeyword`, deprecating the `sender` parameter and adding the `senders` parameter.

## 1.8.2

- Fixed an issue where applications using React Native versions 0.77, 0.78, 0.79, 0.80 failed to compile when integrating the chat SDK.

## 1.8.1

- Use `fetchGroupInfoWithoutMembersFromServer` to replace `fetchGroupInfoFromServer`.

## 1.8.0

- Update `ChatOptions`, deprecate the constructor, and add static constructors `withAppId` and `withAppKey`.
- Added `ChatClient` api `changeAppId`.
- Added `changeAppId` interface to `ChatClient`.
- Updated ChatRoom object properties, added isInWhitelist, createTimestamp, muteExpireTimestamp.

## 1.7.0

- Upgraded the dependent native SDK to version (iOS 4.11.0 and Android 4.11.0).
- Updated the server connection status listener `ChatConnectEventListener`, added `onOfflineMessageSyncStart` and `onOfflineMessageSyncFinish`.
- Updated the chat room listener `ChatRoomEventListener`, deprecated `onMuteListAdded`, replaced with `onMuteListAddedV2`.
- Updated the message listener `ChatMessageEventListener`, removed the deprecated interface `onMessagesRecalled`.
- Added the message manager `ChatManager` interface `getMessageCount`.

## 1.6.2

- Fixed the issue of data conversion error in push notification type on the Android platform.

## 1.6.1

- Fixed the issue of compilation error on the Android platform where `CMakeLists.txt` could not be found.

## 1.6.0

- Upgraded the dependent native SDK to version (iOS 4.8.1 and Android 4.8.2).
- Added login with extended information, other devices being kicked out will receive this extended information. (See ChatOptions.loginExtraInfo, ChatConnectEventListener.onUserDidLoginFromOtherDeviceWithInfo)
- Added search message interface: supports searching multiple types of messages at once. (See ChatManager.searchMessages)
- Added interface to search messages in a specified conversation: supports searching multiple types of messages at once. (See ChatManager.searchMessagesInConversation)
- Added the ability to delete chat room messages only on the server side. (See ChatManager.removeMessagesWithTimestamp)
- Added interface to join chat rooms with extended information, can decide to exit all chat rooms. Users joining chat rooms with extended information will notify others. (See ChatRoomManager.joinChatRoomEx, ChatRoomEventListener.onMemberJoined)
- Added conversation interface: get the number of messages in a specified time period from the database. (See ChatManager.getMessageCountWithTimestamp)
- native: Added error code 407.
- native: Fixed the issue where the second request to get the friend list (including friend remarks) from the server would not get data if there was no change in the friend list.
- native: Fixed the issue where the message would still be sent successfully when the attachment failed to send under special circumstances.
- native: Fixed the issue of incorrect nextkey when pulling roaming messages.
- native: Optimized the success rate of server connection under weak network conditions.
- native: Fixed the issue where the cache was not updated in time when blacklisting contacts.
- native: Fixed the issue where push notifications might not work after logging out and logging back in.
- Updated `ChatConnectEventListener` interface: deprecated `onUserDidLoginFromOtherDevice`, replaced with `onUserDidLoginFromOtherDeviceWithInfo`.
- Deprecated `fetchHistoryMessages`, replaced with `fetchHistoryMessagesByOptions`.
- Deprecated `joinChatRoom`, replaced with `joinChatRoomEx`.

## 1.5.1

- Upgraded the dependent native SDK to version (iOS 4.7.0 and Android 4.7.0). Only resolved issues that occurred in the native SDK.

## 1.5.0

- Upgraded the dependent native SDK to version (iOS 4.6.1 and Android 4.6.1).
- Added new features and fixed issues provided by the native SDK.
- Updated the interface `recallMessage`, added extended parameters.
- Added message recall notification `onMessagesRecalledInfo`, deprecated the original notification `onMessagesRecalled`.
- native: Fixed the issue where the second request to get the friend list (including friend remarks) from the server would not get data if there was no change in the friend list.
- native: Fixed the issue where the message would still be sent successfully when the attachment failed to send under special circumstances.
- native: Fixed the issue of incorrect nextkey when pulling roaming messages.

## 1.4.0

- The dependent native SDKs are upgraded to versions (`iOS` 4.5.0 and `Android` 4.5.0). Adds new features and fixed issues provided by the native SDK.
- Added global configuration options
  - `enableTLS`: Whether to enable security policy. Off by default.
  - `messagesReceiveCallbackIncludeSend`: Whether the message listener receives callback notifications for sent messages. Off by default.
  - `regardImportMessagesAsRead`: Whether to set messages imported by the server as read.
  - `useReplacedMessageContents`: When the content of the sent text message is replaced by the text moderation (Moderation) service, whether it needs to be returned to the sender.
- Added message callback notification
  - `onMessagePinChanged`: Receive notification of pinned message.
- Added multi-device events
  - `CONVERSATION_UPDATE_MARK`: Multi-device session mark update notification.
- Added message manager related interfaces
  - `addRemoteAndLocalConversationsMark`: Add conversation mark.
  - `deleteRemoteAndLocalConversationsMark`: Delete the conversation mark.
  - `fetchConversationsByOptions`: Get the conversation list with specified conditions.
  - `deleteAllMessageAndConversation`: Delete all conversations and messages of the conversation.
  - `pinMessage`: pinned message.
  - `unpinMessage`: Unpin the message.
  - `fetchPinnedMessages`: Get the pinned messages of the specified session.
  - `getPinnedMessages`: Get the local pinned messages of the specified session.
  - `getMessagePinInfo`: Get the pinned message details.
- Added message attributes
  - `isContentReplaced`: Whether the message content has been modified. Main user server-side message auditing. Requires global configuration of `useReplacedMessageContents`.
  - `getPinInfo`: Get the pinned details of the message.
- Obsolete interface description
  - `getMessagesWithKeyword`: `getMsgsWithKeyword` replaces this interface.
  - `getMessages`: `getMsgs` replaces this interface.
  - `getMessageWithTimestamp`: `getMsgWithTimestamp` replaces this interface.
  - `getMessagesWithMsgType`: `getConvMsgsWithMsgType` replaces this interface.
  - `searchMsgFromDB`: `getMsgsWithMsgType` replaces this interface.

## 1.3.1

Issues fixed

- Program crash caused by receiving unsupported multi-device event notifications. Solution: Wrap the unsupported type into an except object and notify the caller through the listener. The modifications involve the Contact Manager, Group Manager, and Chat Room Manager. Related types `ChatMultiDeviceEvent`.
- Receiving an unsupported message body type causes the program to crash. Wrap unsupported types into except objects and notify the caller through the listener. Related types `ChatMessageType`.
- `getConversation、getLatestMessage、getLatestReceivedMessage、getConversationUnreadCount、getConversationMessageCount、markMessageAsRead、markAllMessagesAsRead、 updateConversationMessage、deleteMessage、deleteMessagesWithTimestamp、deleteConversationAllMessages、getMessagesWithMsgType、getMessages、getMessagesWithKeyword、 getMessageWithTimestamp, setConversationExtension, removeMessagesFromServerWithMsgIds, removeMessagesFromServerWithTimestamp, increment parameter ` isChatThread`defaults to`false`.
- The `createSendMessage` interface has changed from a private claim to a public one.
- `fetchMembersWithChatThreadFromServer` changes the return value type
- `ChatTextMessageBody` changed the property name from `targetLanguages` to `targetLanguageCodes`
- Add `downloadAttachmentInCombine` and `downloadThumbnailInCombine` api.
- Supports log output in multi-tag mode.

## 1.3.0

New Features

- The dependent native SDK has been upgraded to version (iOS 4.2.0 and Android 4.2.1). Added new features provided by the native SDK.
- Added friend remarks. See `ChatContact`
- Added global broadcast. See `ChatMessage.isBroadcast`
- Added the ability to get the number of joined groups. See `ChatGroupManager.fetchJoinedGroupCount`
- Updated the callback notification when a group application is declined. See `ChatGroupEventListener.onRequestToJoinDeclined`

## 1.2.2

Issues fixed

- An issue with the `permissionType` property during the construction of a `ChatGroup` object.
- Added the missing method of `getConversationMessageCount` API in `ChatManager`.

## 1.2.1

Issues fixed

- create send message: remove `secret` parameter. `secret` parameter is generated by server.

## 1.2.0

New features

- React-Native upgrade to 0.71.11 from 0.66.5

Improvements

- Dependent native SDK upgraded to version 4.1.1 (`iOS` and `Android`). Add new features provided by the native SDK.
- Optimize the disconnection notification, separate the notification of the server`s active disconnection, and the user can specifically deal with the reason for the server`s active disconnection.
- Optimize git commit specification with commitlint. Code cannot be submitted if it is not in accordance with the specification.
- Optimize git commit with lefthook. Add sensitive information check with gitleaks.
- Add merge type message body, create merge message method, and get merge message content method.
- Support for modifying the content of text messages and adding modification attributes.
- Added message modification callback notification.
- Added settings to customize the current device type and name.
- Added the use of tokens to kick specified devices and kick all devices.
- Added the use of token to get the list of online devices.
- Update multi-device notification events.
- Update connection status notification event.
- Update message notification event.
- Update chat room notification event.

Issues fixed

- Fix the problem that the application crashes due to the addition of emoticon responses under the android platform.

### Detail

Rename API

- `deleteAllMessages` is renamed `deleteConversationAllMessages`.
- `onRemoved` is renamed `onMemberRemoved` in `ChatRoomEventListener`.
- `onUserRemoved` is renamed `onMemberRemoved` in `ChatGroupEventListener`.
- `onChatRoomDestroyed` is renamed `onDestroyed` in `ChatRoomEventListener`.
- `onGroupDestroyed` is renamed `onDestroyed` in `ChatGroupEventListener`.

Updated API

- `getLoggedInDevicesFromServer`: add token support.
- `kickDevice`: add token support.
- `kickAllDevices`: add token support.

Added API

- `fetchConversationsFromServerWithCursor`: Get the list of conversations from the server with pagination.
- `fetchPinnedConversationsFromServerWithCursor`: Get the list of pinned conversations from the server with pagination.
- `pinConversation`: Sets whether to pin a conversation.
- `modifyMessageBody`: Modifies a local message or a message at the server side.
- `fetchCombineMessageDetail`: Get information about combine type messages.
- `selectPushTemplate`: Select the push template with template name for offline push.
- `fetchSelectedPushTemplate`: Get selected push template for offline push.

Deprecated API

- fetchAllConversations: please use `fetchConversationsFromServerWithCursor` instead.

Update Data Object

- `ChatConversation`: add `isPinned` and `pinnedTime` properties.
- `ChatMessageType`: add `COMBINE` type message body.
- `ChatMessage`: add `receiverList` property.
- create send message: add `secret` parameter.
- `ChatMessageBody`: add `lastModifyOperatorId`, `lastModifyTime` and `modifyCount` properties.
- `ChatOptions`: add `enableEmptyConversation`, `customDeviceName` and `customOSType` properties.
- `ChatMultiDeviceEvent`：添加 `CONVERSATION_PINNED`、`CONVERSATION_UNPINNED` 和 `CONVERSATION_DELETED`。

Add Data Object

- `ChatCombineMessageBody`: add combine message body object.

Update Listener

- `ChatConnectEventListener.onUserDidLoginFromOtherDevice`: add `deviceName` parameter.
- `ChatConnectEventListener`: add `onUserDidRemoveFromServer`, `onUserDidForbidByServer`, `onUserDidChangePassword`, `onUserDidLoginTooManyDevice`, `onUserKickedByOtherDevice`, `onUserAuthenticationFailed` event notifications.
- `ChatConnectEventListener.onDisconnected`: remove code parameter.
- `ChatMultiDeviceEventListener`: add `onMessageRemoved` event notification.
- `ChatMultiDeviceEventListener`: add `onConversationEvent` event notification.
- `ChatMessageEventListener`: add `onMessageContentChanged` event notification.
- `ChatRoomEventListener.onRemoved`: add `reason` parameter.

## 1.1.2

New features

- Dependent native SDK upgraded to version 4.0.2 (`iOS` and `Android`).
- Added the api to get the current SDK version.
- Adds the `setMemberAttribute` group manager api.
- Adds the `fetchMemberAttributes` group manager api.
- Adds the `fetchMembersAttributes` group manager api.
- Adds the `fetchHistoryMessagesByOptions` chat manager api.
- Adds the `deleteMessagesWithTimestamp` chat manager api.

Improvements

- Remove sensitive information.
- Improve log.
- Adds `ChatGroupEventListener.onMemberAttributesChanged` notification.
- Updates the `fetchHistoryMessages` chat manager api.
- Adds `ChatConnectEventListener.onAppActiveNumberReachLimit` notification.
- Optimized file types messages for iOS.

Issues fixed

- `renewAgoraToken`: Repair update token interface.
- Fixed failure to send video messages on android.

## 1.1.1

Issues fixed

- `fetchJoinedGroupsFromServer` fixed the issue that the extended attribute of fetching joined public groups was empty.

---

## 1.1.0

New features

- Upgrades the native platforms `iOS` and `Android` to 1.1.0.
- Adds the function of managing custom chat room attributes.
- Adds the `fetchConversationsFromServerWithPage` method to allow users to get the conversation list from the server with pagination.
- Adds the `ChatMessage#messagePriority` method to implement the chat room message priority.
- Adds the `removeMessagesFromServerWithTimestamp` and `removeMessagesFromServerWithMsgIds` methods to allow users to delete messages on the server in a unidirectional way.

Improvements

- Removed the sensitive information from the test data.
- Changed the `inviterUser` method in the `ChatGroupManager` class to `inviteUser`.
- Changed `GROUP_ADD_USER_WHITE_LIST` in the enumeration type `ChatMultiDeviceEvent` to `GROUP_ADD_USER_ALLOW_LIST`.
- Changed `GROUP_REMOVE_USER_WHITE_LIST` in the enumeration type `ChatMultiDeviceEvent` to `GROUP_REMOVE_USER_ALLOW_LIST`.

Issues fixed

- Some insecure code of native platforms was fixed.
- An issue where getting a session might fail.
- The potential deadlock issue caused by a callback method that repeatedly enters the main thread for execution. This issue occurs only on the iOS platform.

---

## 1.0.11

What`s new

- Dependent native SDK upgraded to version 3.9.9 (`iOS` and `Android`).

Issues fixed

- Fixed SDK crash in extreme cases.
- Other fixes, see versions 3.9.8 and 3.9.9 (`iOS` and `Android`).

---

## 1.0.10

Issues fixed

- json conversion on the android platform may have an overlimit problem. If more than 50 data elements are returned, an exception will be thrown. An interface that involves returning arrays.

---

## 1.0.9

Improvements

- The dependent native SDK iOS is upgraded to V3.9.7.1.

Issues fixed

- Fixed the chat room attribute bug.
- Updated the group listener.

The following Object are updated:

- `ChatGroupEventListener` add `onDetailChanged` notification.
- `ChatGroupEventListener` add `onStateChanged` notification.

---

## 1.0.8

Improvements

- The dependent native SDK (iOS and Android) is upgraded to V3.9.7.
- Added chat room custom attribute function.
- Added group disabled status in group details: isDisabled property, which needs to be set by the developer on the server side.
- Optimized the performance of getting roaming messages.
- Added area code for server.

Issues fixed

- Fixed the problem that in a few scenarios, when the message volume is large when synchronizing or pulling messages, the collection fails.
- Fixed incorrect data statistics.
- Fixed a crash caused by printing logs on rare occasions.

The following APIs are added:

- `updatePushNickname`: update push display name.
- `updatePushDisplayStyle`: update push display style.
- `fetchPushOptionFromServer`: get push option from server.
- `fetchChatRoomAttributes`: get chat room custom attributes.
- `addAttributes`: add chat room custom attributes.
- `removeAttributes`: remove chat rom custom attributes.
- `ChatPushDisplayStyle`: the push display style.
- `ChatPushOption`: the push display option.
- `ChatAreaCode`: the area code.

The following APIs are renamed:

- `ChatGroupPermissionType` is renamed `ChatGroupType`.

The following Object are updated:

- `ChatGroupOptions` add `isDisabled` attribute.
- `ChatRoomEventListener` add `onSpecificationChanged`, `onAttributesUpdated`, `onAttributesRemoved` attribute.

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
