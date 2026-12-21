import { ChatError } from './ChatError';

export enum ChatAreaCode {
  GLOB = -1,
  CN = 1,
  NA = 2,
  EU = 4,
  AS = 8,
  JP = 16,
  IN = 32,
}

/**
 * The data synchronization types.
 *
 * The type is a bitmask. Multiple types can be combined with the bitwise OR operator,
 * for example, `ChatDataSyncType.Conversations | ChatDataSyncType.Contacts`.
 *
 * See {@link ChatOptions.dataSyncType}.
 */
export enum ChatDataSyncType {
  /**
   * No data is synchronized.
   */
  None = 0,
  /**
   * The conversation data is synchronized.
   */
  Conversations = 1, // 1 << 0
  /**
   * The contact data is synchronized.
   */
  Contacts = 2, // 1 << 1
  /**
   * The data of joined groups is synchronized.
   */
  JoinedGroups = 4, // 1 << 2
}

/**
 * The chat setting class that defines parameters and options of the SDK, including whether to encrypt the messages before sending them and whether to automatically accept the friend invitations.
 */
export class ChatOptions {
  /**
   * The App Key you get from the console when creating a chat app. It is the unique identifier of your app.
   */
  appKey: string;
  /**
   * It is the unique identifier of your app.
   */
  appId: string;
  /**
   * Whether to output the debug information.
   * - `true`: Yes.
   * - (Default) `false`: No.
   *
   */
  debugModel: boolean;
  /**
   * Global flag for printing logs.
   */
  logTag?: string;
  /**
   * Whether to activate the timestamp of the log.
   */
  logTimestamp?: boolean;
  /**
   * Whether to accept friend invitations from other users automatically.
   *
   * - `true`: Yes.
   * - (Default) `false`: No.
   */
  acceptInvitationAlways: boolean;
  /**
   * Whether to accept group invitations automatically.
   *
   * - `true`: Yes.
   * - (Default) `false`: No.
   */
  autoAcceptGroupInvitation: boolean;
  /**
   * Whether to require the delivery receipt.
   *
   * **Note**
   *
   * Only valid for single chat messages. {@link ChatMessageChatType.PeerChat}
   *
   * - `true`: Yes.
   * - (Default) `false`: No.
   */
  requireDeliveryAck: boolean;
  /**
   * Whether to delete the historical messages of the group stored in the memory and local database when leaving a group (either voluntarily or passively).
   *
   * - (Default) `true`: Yes.
   * - `false`: No.
   */
  deleteMessagesAsExitGroup: boolean;
  /**
   * Whether to delete the historical messages of the chat room in the memory and local database when leaving the chat room (either voluntarily or passively).
   *
   * - (Default) `true`: Yes.
   * - `false`: No.
   */
  deleteMessagesAsExitChatRoom: boolean;
  /**
   * Whether to allow the chat room owner to leave the chat room.
   *
   * - (Default) `true`: Yes. Even if the chat room owner leaves the chat room, the owner still has all privileges, except for receiving messages in the chat room.
   * - `false`: No.
   */
  isChatRoomOwnerLeaveAllowed: boolean;
  /**
   * Whether to sort the messages in the reverse chronological order of the time when they are received by the server.
   *
   * - (Default) `true`: Yes;
   * - `false`: No. Messages are sorted in the reverse chronological order of the time when they are created.
   */
  sortMessageByServerTime: boolean;
  /**
   * Whether only HTTPS is used for REST operations.
   *
   * - (Default) `true`: Only HTTPS is supported.
   * - `false`: Both HTTP and HTTPS are allowed.
   */
  usingHttpsOnly: boolean;
  /**
   * Whether to upload the message attachments automatically to the chat server.
   *
   * - (Default) `true`: Yes.
   * - `false`: No. A custom path is used.
   */
  serverTransfer: boolean;
  /**
   * Whether to automatically download the thumbnail.
   *
   * - (Default) `true`: Yes.
   * - `false`: No.
   */
  isAutoDownload: boolean;
  /**
   * The name of the APNs certificate, which is used for the offline push notifications.
   *
   * **Note** This attribute is used only for the iOS platform. Set the APNs certificate name that you configured in the console. It can be set only when you call {@link ChatClient.init} and cannot be changed during the app runtime.
   */
  apnsCertName?: string;
  /**
   * The name of the PushKit certificate, which is used for the VoIP push notifications.
   *
   * **Note** This attribute is used only for the iOS platform. Set the PushKit certificate name that you configured in the console, and bind the token reported by `PKPushRegistry` with {@link ChatClient.bindPushKitToken}. It can be set only when you call {@link ChatClient.init} and cannot be changed during the app runtime.
   */
  pushKitCertName?: string;
  /**
   * Whether to disable DNS.
   *
   * When enabled, the restServer, imServer, and webSocketServer parameters will be ignored.
   *
   * - (Default) `true`: Yes.
   * - `false`: No. DNS needs to be disabled for private deployment.
   */
  enableDNSConfig: boolean;
  /**
   * The URL of the DNS server.
   */
  dnsUrl: string;
  /**
   * The custom address of the REST server.
   *
   * This address is used when you implement data isolation and data security during private deployment.
   *
   * If you need the address, contact our business manager.
   */
  restServer: string;
  /**
   * The custom address of the IM message server.
   *
   * This address is used when you implement data isolation and data security during private deployment.
   *
   * If you need the address, contact our business manager.
   */
  imServer: string;
  /**
   * The custom port of the IM server.
   *
   * The custom port is used when you implement data isolation and data security during private deployment.
   *
   * If you need the port, contact our business manager.
   */
  imPort: number;
  /**
   * Whether to enable TLS connection, which takes effect during initialization and is `false` by default.
   */
  enableTLS: boolean;
  /**
   * Whether the sent message is included in `ChatMessageEventListener.onMessagesReceived`.
   * - `true`: Yes. Besides the received message, the sent message is also included in `ChatMessageEventListener.onMessagesReceived`.
   * - (Default)`false`: No. Only the received message is included in `ChatMessageEventListener.onMessagesReceived`.
   */
  messagesReceiveCallbackIncludeSend: boolean;
  /**
   * Whether to set messages from the server side as read.
   * - `true`: Yes.
   * - (Default) `false`: No.
   */
  regardImportMessagesAsRead: boolean;
  /**
   * The area code.
   * This attribute is used to restrict the scope of accessible edge nodes. The default value is `GLOB`. See {@link ChatAreaCode}.
   * This attribute can be set only when you call {@link ChatClient.init}. The attribute setting cannot be changed during the app runtime.
   */
  areaCode: ChatAreaCode;

  /**
   * Whether to include empty conversations when the SDK loads conversations from the local database:
   *
   * - `true`: Yes. Empty conversations are included.
   * - (Default) `false`: No. Empty conversations are excluded.
   */
  enableEmptyConversation: boolean;

  /**
   * Whether to automatically load all conversations into memory upon a successful login:
   *
   * - (Default) `true`: Yes. All conversations are automatically loaded.
   * - `false`: No. Conversations are not automatically loaded.
   *
   * Set this to `false` before initialization to use {@link ChatManager.getConversationsFromDB}.
   *
   * @since 5.1.0
   */
  autoLoadConversations: boolean;

  /**
   * Whether to include chatroom conversations in the local conversation list:
   *
   * - `true`: Yes. The local conversation list includes chatroom conversations.
   * - (Default) `false`: No. The local conversation list does not include chatroom conversations.
   *
   * This option neither controls the creation or storage of chatroom conversations nor affects normal chatroom message sending and receiving.
   *
   * Set this option before initializing the SDK.
   *
   * @since 5.1.0
   */
  enableChatroomConversation: boolean;

  /**
   * Custom device name.
   *
   * This attribute does not take effect when `customOSType` is set to `-1`.
   *
   * An application scenario is as follows: User A wants to log in to a mobile phone and a tablet with the same user account. Then the user sets `customOSType` to `1` and `customDeviceName` to `foo`.
   *
   */
  customDeviceName?: string;

  /**
   * Custom system type.
   */
  customOSType?: number;

  /**
   * Whether the server returns the sender the text message with the content replaced during text moderation:
   * - `true`: Yes.
   * - (Default) `false`: No. The server returns the original message to the sender.
   */
  useReplacedMessageContents: boolean;

  /**
   * Extra login information. Can be a string in json format.
   *
   * This attribute is used to pass extra login information to the server. The server can use this information to verify the user's identity.
   */
  loginExtraInfo?: string;

  /**
   * Whether the work path is copyable.
   *
   * **Note** This attribute is used only for the iOS platform.
   *
   * default is `false`
   */
  workPathCopiable?: boolean;

  /**
   * The UIKit version.
   *
   * - (Default) undefined.
   *
   */
  uikitVersion?: string;

  /**
   * The WebSocket server.
   *
   * This property is effective only when `enableDnsConfig` is `false`.
   */
  webSocketServer?: string;

  /**
   * The WebSocket server port.
   *
   * This property is effective only when `enableDnsConfig` is `false`.
   */
  webSocketPort?: number;

  /**
   * The DoH vendor.
   *
   * 0: disable 1.china 2.global
   *
   * This property is used to specify the DoH vendor when `enableDNSConfig` is `true`.
   */
  dohVendor?: number;

  /**
   * Whether to enable the user information feature, including user attributes and contact information.
   *
   * - `true`: Yes.
   * - (Default) `false`: No.
   */
  enableUserInfo: boolean;

  /**
   * The data types to be synchronized from the server after login. See {@link ChatDataSyncType}.
   *
   * The value is a bitmask, for example, `ChatDataSyncType.Conversations | ChatDataSyncType.Contacts`.
   *
   * If this attribute is not set, the native SDK default is used.
   * Since native SDK 5.1.0, both platforms default to `ChatDataSyncType.Conversations`.
   */
  dataSyncType?: ChatDataSyncType;

  /**
   * The custom NTP server address list.
   *
   * Each address is in the format of `host` or `host:port`. If the port is not specified, the default port 123 is used.
   *
   * The NTP server must comply with NTPv4 (RFC 5905).
   *
   * This attribute can be set only when you call {@link ChatClient.init}.
   */
  ntpServers?: string[];

  /**
   * The grace period in seconds before {@link ChatConnectEventListener.onDisconnected} is invoked for recoverable disconnections, such as network errors.
   *
   * If the connection is restored within the grace period, no disconnection callback is invoked at all; otherwise the callback is invoked once when the period expires. Fatal errors, such as the user being kicked offline, ignore this value and are reported immediately. The value of {@link ChatClient.getConnectionState} changes immediately; only the callback is deferred.
   *
   * The default value is `10`.
   *
   * @since 5.2.0
   */
  disconnectNotifyThreshold: number;

  /**
   * Whether to automatically fetch the latest users of reactions when history
   * messages are loaded (Reaction V2).
   *
   * - `true`: Yes.
   * - (Default) `false`: No. The latest users stay unknown until fetched.
   *
   * Set this option before initializing the SDK.
   *
   * @since 5.3.0
   */
  autoFetchReactionLatestUsers: boolean;

  private constructor(params: {
    appKey: string;
    appId: string;
    debugModel?: boolean;
    acceptInvitationAlways?: boolean;
    autoAcceptGroupInvitation?: boolean;
    requireDeliveryAck?: boolean;
    deleteMessagesAsExitGroup?: boolean;
    deleteMessagesAsExitChatRoom?: boolean;
    isChatRoomOwnerLeaveAllowed?: boolean;
    sortMessageByServerTime?: boolean;
    usingHttpsOnly?: boolean;
    serverTransfer?: boolean;
    isAutoDownload?: boolean;
    apnsCertName?: string;
    pushKitCertName?: string;
    areaCode?: ChatAreaCode;
    logTag?: string;
    logTimestamp?: boolean;
    enableEmptyConversation?: boolean;
    autoLoadConversations?: boolean;
    enableChatroomConversation?: boolean;
    customDeviceName?: string;
    customOSType?: number;
    enableDNSConfig?: boolean;
    dnsUrl?: string;
    restServer?: string;
    imServer?: string;
    imPort?: number;
    enableTLS?: boolean;
    messagesReceiveCallbackIncludeSend?: boolean;
    regardImportMessagesAsRead?: boolean;
    useReplacedMessageContents?: boolean;
    loginExtraInfo?: string;
    workPathCopiable?: boolean;
    uikitVersion?: string;
    webSocketServer?: string;
    webSocketPort?: number;
    dohVendor?: number;
    enableUserInfo?: boolean;
    dataSyncType?: ChatDataSyncType;
    ntpServers?: string[];
    disconnectNotifyThreshold?: number;
    autoFetchReactionLatestUsers?: boolean;
  }) {
    if (!params.appKey && !params.appId) {
      throw new ChatError({
        code: -1,
        description: 'appId and appKey cannot be undefined at the same time!',
      });
    }
    this.appId = params.appId;
    this.appKey = params.appKey;
    this.debugModel = params.debugModel ?? false;
    this.acceptInvitationAlways = params.acceptInvitationAlways ?? false;
    this.autoAcceptGroupInvitation = params.autoAcceptGroupInvitation ?? false;
    this.requireDeliveryAck = params.requireDeliveryAck ?? false;
    this.deleteMessagesAsExitGroup = params.deleteMessagesAsExitGroup ?? true;
    this.deleteMessagesAsExitChatRoom =
      params.deleteMessagesAsExitChatRoom ?? true;
    this.isChatRoomOwnerLeaveAllowed =
      params.isChatRoomOwnerLeaveAllowed ?? true;
    this.sortMessageByServerTime = params.sortMessageByServerTime ?? true;
    this.usingHttpsOnly = params.usingHttpsOnly ?? true;
    this.serverTransfer = params.serverTransfer ?? true;
    this.isAutoDownload = params.isAutoDownload ?? true;
    this.apnsCertName = params.apnsCertName;
    this.pushKitCertName = params.pushKitCertName;
    this.enableDNSConfig =
      params.enableDNSConfig !== undefined ? params.enableDNSConfig : true;
    this.dnsUrl = params.dnsUrl ?? '';
    this.restServer = params.restServer ?? '';
    this.imServer = params.imServer ?? '';
    this.imPort = params.imPort !== undefined ? params.imPort : 0;
    this.areaCode = params.areaCode ?? ChatAreaCode.GLOB;
    this.logTag = params.logTag;
    this.logTimestamp = params.logTimestamp;
    this.enableEmptyConversation = params.enableEmptyConversation ?? false;
    this.autoLoadConversations = params.autoLoadConversations ?? true;
    this.enableChatroomConversation =
      params.enableChatroomConversation ?? false;
    this.customDeviceName = params.customDeviceName;
    this.customOSType = params.customOSType;
    this.enableTLS = params.enableTLS ?? false;
    this.messagesReceiveCallbackIncludeSend =
      params.messagesReceiveCallbackIncludeSend ?? false;
    this.regardImportMessagesAsRead =
      params.regardImportMessagesAsRead ?? false;
    this.useReplacedMessageContents =
      params.useReplacedMessageContents ?? false;
    this.loginExtraInfo = params.loginExtraInfo;
    this.workPathCopiable = params.workPathCopiable ?? false;
    this.uikitVersion = params.uikitVersion;
    this.webSocketServer = params.webSocketServer;
    this.webSocketPort = params.webSocketPort ?? 0;
    this.dohVendor = params.dohVendor ?? 1; // agora is 2.
    this.enableUserInfo = params.enableUserInfo ?? false;
    this.dataSyncType = params.dataSyncType;
    this.ntpServers = params.ntpServers;
    this.disconnectNotifyThreshold = params.disconnectNotifyThreshold ?? 10;
    this.autoFetchReactionLatestUsers =
      params.autoFetchReactionLatestUsers ?? false;
  }

  static withAppId(params: {
    appId: string;
    debugModel?: boolean;
    acceptInvitationAlways?: boolean;
    autoAcceptGroupInvitation?: boolean;
    requireDeliveryAck?: boolean;
    deleteMessagesAsExitGroup?: boolean;
    deleteMessagesAsExitChatRoom?: boolean;
    isChatRoomOwnerLeaveAllowed?: boolean;
    sortMessageByServerTime?: boolean;
    usingHttpsOnly?: boolean;
    serverTransfer?: boolean;
    isAutoDownload?: boolean;
    apnsCertName?: string;
    pushKitCertName?: string;
    areaCode?: ChatAreaCode;
    logTag?: string;
    logTimestamp?: boolean;
    enableEmptyConversation?: boolean;
    autoLoadConversations?: boolean;
    enableChatroomConversation?: boolean;
    customDeviceName?: string;
    customOSType?: number;
    enableDNSConfig?: boolean;
    dnsUrl?: string;
    restServer?: string;
    imServer?: string;
    imPort?: number;
    enableTLS?: boolean;
    messagesReceiveCallbackIncludeSend?: boolean;
    regardImportMessagesAsRead?: boolean;
    useReplacedMessageContents?: boolean;
    loginExtraInfo?: string;
    workPathCopiable?: boolean;
    uikitVersion?: string;
    webSocketServer?: string;
    webSocketPort?: number;
    dohVendor?: number;
    enableUserInfo?: boolean;
    dataSyncType?: ChatDataSyncType;
    ntpServers?: string[];
    disconnectNotifyThreshold?: number;
    autoFetchReactionLatestUsers?: boolean;
  }) {
    return new ChatOptions({
      ...params,
      appId: params.appId,
      appKey: undefined as any,
    });
  }
  static withAppKey(params: {
    appKey: string;
    debugModel?: boolean;
    acceptInvitationAlways?: boolean;
    autoAcceptGroupInvitation?: boolean;
    requireDeliveryAck?: boolean;
    deleteMessagesAsExitGroup?: boolean;
    deleteMessagesAsExitChatRoom?: boolean;
    isChatRoomOwnerLeaveAllowed?: boolean;
    sortMessageByServerTime?: boolean;
    usingHttpsOnly?: boolean;
    serverTransfer?: boolean;
    isAutoDownload?: boolean;
    apnsCertName?: string;
    pushKitCertName?: string;
    areaCode?: ChatAreaCode;
    logTag?: string;
    logTimestamp?: boolean;
    enableEmptyConversation?: boolean;
    autoLoadConversations?: boolean;
    enableChatroomConversation?: boolean;
    customDeviceName?: string;
    customOSType?: number;
    enableDNSConfig?: boolean;
    dnsUrl?: string;
    restServer?: string;
    imServer?: string;
    imPort?: number;
    enableTLS?: boolean;
    messagesReceiveCallbackIncludeSend?: boolean;
    regardImportMessagesAsRead?: boolean;
    useReplacedMessageContents?: boolean;
    loginExtraInfo?: string;
    workPathCopiable?: boolean;
    uikitVersion?: string;
    webSocketServer?: string;
    webSocketPort?: number;
    dohVendor?: number;
    enableUserInfo?: boolean;
    dataSyncType?: ChatDataSyncType;
    ntpServers?: string[];
    disconnectNotifyThreshold?: number;
    autoFetchReactionLatestUsers?: boolean;
  }) {
    return new ChatOptions({
      ...params,
      appKey: params.appKey,
      appId: undefined as any,
    });
  }
}
