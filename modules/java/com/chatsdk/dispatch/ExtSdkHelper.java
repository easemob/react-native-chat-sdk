package com.chatsdk.dispatch;

import android.content.Context;
import android.net.Uri;
import com.hyphenate.chat.EMChatRoom;
import com.hyphenate.chat.EMChatThread;
import com.hyphenate.chat.EMChatThreadEvent;
import com.hyphenate.chat.EMCmdMessageBody;
import com.hyphenate.chat.EMCombineMessageBody;
import com.hyphenate.chat.EMContact;
import com.hyphenate.chat.EMConversation;
import com.hyphenate.chat.EMCursorResult;
import com.hyphenate.chat.EMCustomMessageBody;
import com.hyphenate.chat.EMDeviceInfo;
import com.hyphenate.chat.EMFetchMessageOption;
import com.hyphenate.chat.EMFileMessageBody;
import com.hyphenate.chat.EMGroup;
import com.hyphenate.chat.EMGroupConfigs;
import com.hyphenate.chat.EMGroupInfo;
import com.hyphenate.chat.EMGroupManager;
import com.hyphenate.chat.EMGroupMemberInfo;
import com.hyphenate.chat.EMGroupReadReceipt;
import com.hyphenate.chat.EMImageMessageBody;
import com.hyphenate.chat.EMLanguage;
import com.hyphenate.chat.EMLocationMessageBody;
import com.hyphenate.chat.EMMessage;
import com.hyphenate.chat.EMMessage.Type;
import com.hyphenate.chat.EMMessageBody;
import com.hyphenate.chat.EMMessagePinInfo;
import com.hyphenate.chat.EMMessageReaction;
import com.hyphenate.chat.EMMessageReactionChange;
import com.hyphenate.chat.EMMessageReactionOperation;
import com.hyphenate.chat.EMMessageReactionChangeV2;
import com.hyphenate.chat.EMMessageReactionDetailV2;
import com.hyphenate.chat.EMMessageReactionOperationV2;
import com.hyphenate.chat.EMMessageReactionSummaryV2;
import com.hyphenate.chat.EMMessageReactionV2;
import com.hyphenate.chat.EMFetchReactionLatestUsersResultV2;
import com.hyphenate.chat.EMFetchReactionResultV2;
import com.hyphenate.chat.EMMessageReadReceipt;
import com.hyphenate.chat.EMMucSharedFile;
import com.hyphenate.chat.EMNormalFileMessageBody;
import com.hyphenate.chat.EMOptions;
import com.hyphenate.chat.EMPageResult;
import com.hyphenate.chat.EMPresence;
import com.hyphenate.chat.EMPushConfigs;
import com.hyphenate.chat.EMPushManager;
import com.hyphenate.chat.EMRecallMessageInfo;
import com.hyphenate.chat.EMSearchServerMessageResult;
import com.hyphenate.chat.EMSenderInfo;
import com.hyphenate.chat.EMSilentModeParam;
import com.hyphenate.chat.EMSilentModeResult;
import com.hyphenate.chat.EMSilentModeTime;
import com.hyphenate.chat.EMStreamChunk;
import com.hyphenate.chat.EMTextMessageBody;
import com.hyphenate.chat.EMUserInfo;
import com.hyphenate.chat.EMVideoMessageBody;
import com.hyphenate.chat.EMVoiceMessageBody;
import com.hyphenate.exceptions.HyphenateException;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

class InternalConvertHelper {
    static int intTypeFromGroupPermissionType(EMGroup.EMGroupPermissionType type) {
        int ret = -1;
        switch (type) {
        case none: {
            ret = -1;
        } break;
        case member: {
            ret = 0;
        } break;
        case admin: {
            ret = 1;
        } break;
        case owner: {
            ret = 2;
        } break;
        }
        return ret;
    }
    static int intTypeFromRoomPermissionType(EMChatRoom.EMChatRoomPermissionType type) {
        int ret = -1;
        switch (type) {
        case none: {
            ret = -1;
        } break;
        case member: {
            ret = 0;
        } break;
        case admin: {
            ret = 1;
        } break;
        case owner: {
            ret = 2;
        } break;
        default:
            break;
        }
        return ret;
    }

    static EMMessage.ChatType chatTypeFromInt(int type) {
        switch (type) {
        case 0:
            return EMMessage.ChatType.Chat;
        case 1:
            return EMMessage.ChatType.GroupChat;
        case 2:
            return EMMessage.ChatType.ChatRoom;
        }
        return EMMessage.ChatType.Chat;
    }

    static int chatTypeToInt(EMMessage.ChatType type) {
        switch (type) {
        case Chat:
            return 0;
        case GroupChat:
            return 1;
        case ChatRoom:
            return 2;
        }
        return 0;
    }

    static EMMessage.EMChatRoomMessagePriority messagePriorityFromInt(int priority) {
        switch (priority) {
        case 0:
            return EMMessage.EMChatRoomMessagePriority.PriorityHigh;
        case 1:
            return EMMessage.EMChatRoomMessagePriority.PriorityNormal;
        case 2:
            return EMMessage.EMChatRoomMessagePriority.PriorityLow;
        }
        return EMMessage.EMChatRoomMessagePriority.PriorityNormal;
    }

    static EMMessage.Status messageStatusFromInt(int status) {
        switch (status) {
        case 0:
            return EMMessage.Status.CREATE;
        case 1:
            return EMMessage.Status.INPROGRESS;
        case 2:
            return EMMessage.Status.SUCCESS;
        case 3:
            return EMMessage.Status.FAIL;
        }
        return EMMessage.Status.CREATE;
    }

    static int messageStatusToInt(EMMessage.Status status) {
        switch (status) {
        case CREATE:
            return 0;
        case INPROGRESS:
            return 1;
        case SUCCESS:
            return 2;
        case FAIL:
            return 3;
        }
        return 0;
    }

    static EMOptions.AreaCode areaCodeFromInt(int areaCode) {
        switch (areaCode) {
        case 1:
            return EMOptions.AreaCode.CN;
        case 2:
            return EMOptions.AreaCode.NA;
        case 4:
            return EMOptions.AreaCode.EU;
        case 8:
            return EMOptions.AreaCode.AS;
        case 16:
            return EMOptions.AreaCode.JP;
        case 32:
            return EMOptions.AreaCode.IN;
        default:
            return EMOptions.AreaCode.GLOB;
        }
    }

    // Cross-platform contract mask: AllowInvites=1, MaxUsers=2, InviteNeedConfirm=4,
    // JoinApprovalRequired=8, IsPublic=16, Ext=32. The Android enum bit order differs,
    // so map bit by bit instead of using EMGroupConfigsType.toNativeMask.
    static EnumSet<EMGroupManager.EMGroupConfigsType> groupConfigsTypeFromInt(int mask) {
        EnumSet<EMGroupManager.EMGroupConfigsType> types = EnumSet.noneOf(EMGroupManager.EMGroupConfigsType.class);
        if ((mask & 1) != 0) { types.add(EMGroupManager.EMGroupConfigsType.ALLOW_INVITES); }
        if ((mask & 2) != 0) { types.add(EMGroupManager.EMGroupConfigsType.MAX_USERS); }
        if ((mask & 4) != 0) { types.add(EMGroupManager.EMGroupConfigsType.INVITE_NEED_CONFIRM); }
        if ((mask & 8) != 0) { types.add(EMGroupManager.EMGroupConfigsType.JOIN_APPROVAL_REQUIRED); }
        if ((mask & 16) != 0) { types.add(EMGroupManager.EMGroupConfigsType.IS_PUBLIC); }
        if ((mask & 32) != 0) { types.add(EMGroupManager.EMGroupConfigsType.EXT); }
        return types;
    }

    static EMFileMessageBody.EMDownloadStatus downloadStatusFromInt(int downloadStatus) {
        switch (downloadStatus) {
        case 0:
            return EMFileMessageBody.EMDownloadStatus.DOWNLOADING;
        case 1:
            return EMFileMessageBody.EMDownloadStatus.SUCCESSED;
        case 2:
            return EMFileMessageBody.EMDownloadStatus.FAILED;
        case 3:
            return EMFileMessageBody.EMDownloadStatus.PENDING;
        }
        return EMFileMessageBody.EMDownloadStatus.DOWNLOADING;
    }

    static int downloadStatusToInt(EMFileMessageBody.EMDownloadStatus downloadStatus) {
        switch (downloadStatus) {
        case DOWNLOADING:
            return 0;
        case SUCCESSED:
            return 1;
        case FAILED:
            return 2;
        case PENDING:
            return 3;
        }
        return 0;
    }

    static EMConversation.EMConversationType conversationTypeFromInt(int type) {
        switch (type) {
        case 0:
            return EMConversation.EMConversationType.Chat;
        case 1:
            return EMConversation.EMConversationType.GroupChat;
        case 2:
            return EMConversation.EMConversationType.ChatRoom;
        }

        return EMConversation.EMConversationType.Chat;
    }

    static int conversationTypeToInt(EMConversation.EMConversationType type) {
        switch (type) {
        case Chat:
            return 0;
        case GroupChat:
            return 1;
        case ChatRoom:
            return 2;
        }

        return 0;
    }

    static EMConversation.EMMessageSearchScope searchScopeFromInt(int scope) {
        switch (scope) {
        case 0:
            return EMConversation.EMMessageSearchScope.CONTENT;
        case 1:
            return EMConversation.EMMessageSearchScope.EXT;
        case 2:
            return EMConversation.EMMessageSearchScope.ALL;
        }
        return EMConversation.EMMessageSearchScope.ALL;
    }

    static int streamChunkToInt(EMMessage.EMStreamStatus status) {
      int ret = 4;
      switch (status) {
        case START:
          ret = 0;
          break;
        case START_AND_COMPLETE:
          ret = 1;
          break;
        case PROGRESS:
          ret = 2;
          break;
        case COMPLETE:
          ret = 3;
          break;
        case ERROR:
          ret = 4;
          break;
      }
      return ret;
    }
}

class ExtSdkOptionsHelper {

    static EMOptions fromJson(JSONObject json, Context context) throws JSONException {
        EMOptions options = new EMOptions();
        if (!json.optString("appKey").isEmpty()) { options.setAppKey(json.getString("appKey")); }
        if (!json.optString("appId").isEmpty()) { options.setAppId(json.getString("appId")); }
        if (json.has("requireDeliveryAck")) { options.setRequireDeliveryAck(json.getBoolean("requireDeliveryAck")); }
        if (json.has("sortMessageByServerTime")) { options.setSortMessageByServerTime(json.getBoolean("sortMessageByServerTime")); }
        if (json.has("acceptInvitationAlways")) { options.setAcceptInvitationAlways(json.getBoolean("acceptInvitationAlways")); }
        if (json.has("autoAcceptGroupInvitation")) { options.setAutoAcceptGroupInvitation(json.getBoolean("autoAcceptGroupInvitation")); }
        if (json.has("deleteMessagesAsExitGroup")) { options.setDeleteMessagesAsExitGroup(json.getBoolean("deleteMessagesAsExitGroup")); }
        if (json.has("deleteMessagesAsExitChatRoom")) { options.setDeleteMessagesAsExitChatRoom(json.getBoolean("deleteMessagesAsExitChatRoom")); }
        if (json.has("isAutoDownload")) { options.setAutoDownloadThumbnail(json.getBoolean("isAutoDownload")); }
        if (json.has("isChatRoomOwnerLeaveAllowed")) { options.allowChatroomOwnerLeave(json.getBoolean("isChatRoomOwnerLeaveAllowed")); }
        if (json.has("serverTransfer")) { options.setAutoTransferMessageAttachments(json.getBoolean("serverTransfer")); }
        if (json.has("usingHttpsOnly")) { options.setUsingHttpsOnly(json.getBoolean("usingHttpsOnly")); }
        if (json.has("enableDNSConfig")) { options.enableDNSConfig(json.getBoolean("enableDNSConfig")); }
        if (json.has("enableDNSConfig") && !json.getBoolean("enableDNSConfig")) {
            if (json.has("imPort")) { options.setImPort(json.getInt("imPort")); }
            if (!json.optString("imServer").isEmpty()) { options.setIMServer(json.getString("imServer")); }
            if (!json.optString("restServer").isEmpty()) { options.setRestServer(json.getString("restServer")); }
            if (!json.optString("dnsUrl").isEmpty()) { options.setDnsUrl(json.getString("dnsUrl")); }
        }
        if (json.has("areaCode")) { options.setAreaCode(InternalConvertHelper.areaCodeFromInt(json.getInt("areaCode"))); }
        if (json.has("dataSyncType")) {
            options.setDataSyncType(EMOptions.EMDataSyncType.fromNativeMask(json.getInt("dataSyncType")));
        }
        if (json.has("autoLoadConversations")) { options.setAutoLoadAllConversations(json.getBoolean("autoLoadConversations")); }
        if (json.has("enableChatroomConversation")) { options.setEnableChatroomConversation(json.getBoolean("enableChatroomConversation")); }
        if (json.has("enableEmptyConversation")) { options.setLoadEmptyConversations(json.getBoolean("enableEmptyConversation")); }
        if (json.has("autoFetchReactionLatestUsers")) { options.setAutoFetchReactionLatestUsers(json.getBoolean("autoFetchReactionLatestUsers")); }
        if (!json.optString("customDeviceName").isEmpty()) { options.setCustomDeviceName(json.getString("customDeviceName")); }
        if (json.has("customOSType")) { options.setCustomOSPlatform(json.getInt("customOSType")); }

        // 2024-04-16 4.5.0
        if (json.has("enableTLS")) { options.setEnableTLSConnection(json.getBoolean("enableTLS")); }
        if (json.has("useReplacedMessageContents")) { options.setUseReplacedMessageContents(json.getBoolean("useReplacedMessageContents")); }
        if (json.has("messagesReceiveCallbackIncludeSend")) { options.setIncludeSendMessageInMessageListener(json.getBoolean("messagesReceiveCallbackIncludeSend")); }
        if (json.has("regardImportMessagesAsRead")) { options.setRegardImportedMsgAsRead(json.getBoolean("regardImportMessagesAsRead")); }

        // 2024-08-15
        if (!json.optString("loginExtraInfo").isEmpty()) { options.setLoginCustomExt(json.getString("loginExtraInfo")); }

        if (!json.optString("uikitVersion").isEmpty()) { options.setUIKitVersion(json.getString("uikitVersion")); }

        // 2026-01-07
        if (!json.optString("webSocketServer").isEmpty()) { options.setWebSocketServer(json.getString("webSocketServer")); }
        if (json.has("webSocketPort")) { options.setWebSocketPort(json.getInt("webSocketPort")); }

        // 2026-01-16
        if (json.has("dohVendor")) { options.setDohVendor(json.getInt("dohVendor")); }

        // 2026-08-05 4.22.0
        if (json.has("enableUserInfo")) { options.setEnableUserInfo(json.getBoolean("enableUserInfo")); }

        // 2026-08-25 4.24.1
        if (json.has("ntpServers")) {
            JSONArray ntpServersJson = json.optJSONArray("ntpServers");
            if (ntpServersJson != null && ntpServersJson.length() > 0) {
                List<String> ntpServers = new ArrayList<>();
                for (int i = 0; i < ntpServersJson.length(); i++) {
                    ntpServers.add(ntpServersJson.getString(i));
                }
                options.setNtpServers(ntpServers);
            }
        }

        // 5.2.0
        if (json.has("disconnectNotifyThreshold")) { options.setDisconnectNotifyThreshold(json.getInt("disconnectNotifyThreshold")); }

        return options;
    }

    static Map<String, Object> toJson(EMOptions options) {
        if (options == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        data.put("appKey", options.getAppKey());
//        data.put("debugModel", options.)
        data.put("requireDeliveryAck", options.getRequireDeliveryAck());
        data.put("sortMessageByServerTime", options.isSortMessageByServerTime());
        data.put("acceptInvitationAlways", options.getAcceptInvitationAlways());
        data.put("autoAcceptGroupInvitation", options.autoAcceptGroupInvitations());
        data.put("deleteMessagesAsExitGroup", options.deleteMessagesOnLeaveGroup());
        data.put("deleteMessagesAsExitChatRoom", options.deleteMessagesOnLeaveChatroom());
        data.put("isAutoDownload", options.getAutodownloadThumbnail());
        data.put("isChatRoomOwnerLeaveAllowed", options.canChatroomOwnerLeave());
        data.put("serverTransfer", options.getAutoTransferMessageAttachments());
        data.put("usingHttpsOnly", options.getUsingHttpsOnly());
//        data.put("pushConfig")
        data.put("enableDNSConfig", options.getEnableDNSConfig());
        data.put("imPort", options.getImPort());
        data.put("imServer", options.getImServer());
        data.put("restServer", options.getRestServer());
        data.put("dnsUrl", options.getDnsUrl());
        data.put("areaCode", options.getAreaCode());
        data.put("dataSyncType", EMOptions.EMDataSyncType.toNativeMask(options.getDataSyncType()));
        data.put("enableEmptyConversation", options.isLoadEmptyConversations());
        data.put("autoLoadConversations", options.isAutoLoadAllConversations());
        data.put("enableChatroomConversation", options.isEnableChatroomConversation());
        data.put("customDeviceName", options.getCustomDeviceName());
        data.put("customOSType", options.getCustomOSPlatform());
        data.put("useReplacedMessageContents", options.isUseReplacedMessageContents());
        data.put("enableTLS", options.isEnableTLSConnection());
        data.put("messagesReceiveCallbackIncludeSend", options.isIncludeSendMessageInMessageListener());
        data.put("regardImportMessagesAsRead", options.regardImportedMsgAsRead());
        data.put("loginExtraInfo", options.getLoginCustomExt());
//        data.put("workPathCopiable", options.)
        data.put("appId", options.getAppId());
        data.put("webSocketServer", options.getWebSocketServer());
        data.put("webSocketPort", options.getWebSocketPort());
        data.put("dohVendor", options.getDohVendor());
        data.put("enableUserInfo", options.isEnableUserInfo());
        data.put("ntpServers", options.getNtpServers());
        data.put("disconnectNotifyThreshold", options.getDisconnectNotifyThreshold());
        data.put("autoFetchReactionLatestUsers", options.getAutoFetchReactionLatestUsers());
        return data;
    }
}

class ExtSdkGroupHelper {
    static Map<String, Object> toJson(EMGroup group) {
        if (group == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        data.put("groupId", group.getGroupId());
        data.put("groupName", group.getGroupName());
        data.put("groupAvatar", group.getGroupAvatar());
        data.put("description", group.getDescription());
        data.put("owner", group.getOwner());
        data.put("announcement", group.getAnnouncement());
        data.put("memberCount", group.getMemberCount());
        data.put("memberList", group.getMembers());
        data.put("adminList", group.getAdminList());
        data.put("blockList", group.getBlackList());
        data.put("muteList", group.getMuteList());
        data.put("messageBlocked", group.isMsgBlocked());
        data.put("isAllMemberMuted", group.isAllMemberMuted());
        data.put("isDisabled", group.isDisabled());
        data.put("permissionType",
                 InternalConvertHelper.intTypeFromGroupPermissionType(group.getGroupPermissionType()));

        Map<String, Object> configs = new HashMap<>();
        configs.put("maxCount", group.getMaxUserCount());
        configs.put("ext", group.getExtension());
        configs.put("isPublic", group.isPublic());
        configs.put("joinApprovalRequired", group.isJoinApprovalRequired());
        configs.put("allowInvites", group.isMemberAllowToInvite());
        configs.put("inviteNeedConfirm", group.isInviteNeedConfirm());
        data.put("configs", configs);

        return data;
    }
}

class ExtSdkGroupMemberInfoHelper {
    static Map<String, Object> toJson(EMGroupMemberInfo memberInfo) {
        if (memberInfo == null) {
            return null;
        }

        Map<String, Object> data = new HashMap<>();
        data.put("memberId", memberInfo.getUserId());
        data.put("joinedTimestamp", memberInfo.getJoinTime());
        data.put("role", InternalConvertHelper.intTypeFromGroupPermissionType(memberInfo.getRole()));
        if (memberInfo.getNamecard() != null) {
            data.put("namecard", memberInfo.getNamecard());
        }
        if (memberInfo.getNickname() != null) {
            data.put("nickname", memberInfo.getNickname());
        }
        if (memberInfo.getAvatarUrl() != null) {
            data.put("avatarUrl", memberInfo.getAvatarUrl());
        }
        return data;
    }
}

class ExtSdkGroupInfoHelper {
    static Map<String, Object> toJson(EMGroupInfo group) {
        Map<String, Object> data = new HashMap<>();
        data.put("groupId", group.getGroupId());
        data.put("groupName", group.getGroupName());
        return data;
    }
}

class ExtSdkMucSharedFileHelper {
    static Map<String, Object> toJson(EMMucSharedFile file) {
        Map<String, Object> data = new HashMap<>();
        data.put("fileId", file.getFileId());
        data.put("name", file.getFileName());
        data.put("owner", file.getFileOwner());
        data.put("createTime", file.getFileUpdateTime());
        data.put("fileSize", file.getFileSize());

        return data;
    }
}

class ExtSdkGroupConfigsHelper {

    static EMGroupConfigs fromJson(JSONObject json) throws JSONException {
        EMGroupConfigs configs = new EMGroupConfigs();
        if (json.has("maxCount")) { configs.maxUsers = json.getInt("maxCount"); }
        if (json.has("inviteNeedConfirm")) { configs.inviteNeedConfirm = json.getBoolean("inviteNeedConfirm"); }
        if (!json.optString("ext").isEmpty()) { configs.extField = json.getString("ext"); }
        if (json.has("isPublic")) { configs.isPublic = json.getBoolean("isPublic"); }
        if (json.has("joinApprovalRequired")) { configs.joinApprovalRequired = json.getBoolean("joinApprovalRequired"); }
        if (json.has("allowInvites")) { configs.allowInvites = json.getBoolean("allowInvites"); }
        return configs;
    }

    static Map<String, Object> toJson(EMGroupConfigs configs) {
        Map<String, Object> data = new HashMap<>();
        data.put("maxCount", configs.maxUsers);
        data.put("inviteNeedConfirm", configs.inviteNeedConfirm);
        data.put("ext", configs.extField);
        data.put("isPublic", configs.isPublic);
        data.put("joinApprovalRequired", configs.joinApprovalRequired);
        data.put("allowInvites", configs.allowInvites);
        return data;
    }
}

class ExtSdkChatRoomHelper {

    static Map<String, Object> toJson(EMChatRoom chatRoom) {
        if (chatRoom == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        data.put("roomId", chatRoom.getId());
        data.put("roomName", chatRoom.getName());
        data.put("description", chatRoom.getDescription());
        data.put("owner", chatRoom.getOwner());
        data.put("maxUsers", chatRoom.getMaxUsers());
        data.put("memberCount", chatRoom.getMemberCount());
        data.put("adminList", chatRoom.getAdminList());
        data.put("memberList", chatRoom.getMemberList());
        data.put("blockList", chatRoom.getBlacklist());
        List<String> muteList = new ArrayList<String>();
        HashMap<String, Long> muteKVList = new HashMap<String, Long>();
        for (Map.Entry<String, Long> item : chatRoom.getMuteList().entrySet()) {
            muteList.add(item.getKey());
            muteKVList.put(item.getKey(), item.getValue());
        }
        data.put("muteList", muteList);
        data.put("muteKVList", muteKVList);
        data.put("isAllMemberMuted", chatRoom.isAllMemberMuted());
        data.put("announcement", chatRoom.getAnnouncement());
        data.put("permissionType",
                 InternalConvertHelper.intTypeFromRoomPermissionType(chatRoom.getChatRoomPermissionType()));
        data.put("isInWhitelist", chatRoom.isInWhitelist());
        data.put("createTimestamp", chatRoom.getCreateTimestamp());
        data.put("muteExpireTimestamp", chatRoom.getMuteExpireTimestamp());

        return data;
    }
}

class ExtSdkMessageHelper {

    static EMMessageBody bodyFromJson(JSONObject bodyJson) throws JSONException {
        EMMessageBody messageBody = null;
        String type = bodyJson.getString("type");
        switch (type) {
        case "txt": {
            messageBody = ExtSdkMessageBodyHelper.textBodyFromJson(bodyJson);
        } break;
        case "img": {
            messageBody = ExtSdkMessageBodyHelper.imageBodyFromJson(bodyJson);
        } break;
        case "loc": {
            messageBody = ExtSdkMessageBodyHelper.localBodyFromJson(bodyJson);
        } break;
        case "video": {
            messageBody = ExtSdkMessageBodyHelper.videoBodyFromJson(bodyJson);
        } break;
        case "voice": {
            messageBody = ExtSdkMessageBodyHelper.voiceBodyFromJson(bodyJson);
        } break;
        case "file": {
            messageBody = ExtSdkMessageBodyHelper.fileBodyFromJson(bodyJson);
        } break;
        case "cmd": {
            messageBody = ExtSdkMessageBodyHelper.cmdBodyFromJson(bodyJson);
        } break;
        case "custom": {
            messageBody = ExtSdkMessageBodyHelper.customBodyFromJson(bodyJson);
        } break;
        case "combine": {
            messageBody = ExtSdkMessageBodyHelper.combineBodyFromJson(bodyJson);
        } break;
        }
        return messageBody;
    }

    static void parseAttributesFromJson(JSONObject attributes, EMMessage message) throws JSONException {
        Iterator iterator = attributes.keys();
        while (iterator.hasNext()) {
            String key = iterator.next().toString();
            Object result = attributes.get(key);
            if (result.getClass().getSimpleName().equals("Integer")) {
                message.setAttribute(key, (Integer)result);
            } else if (result.getClass().getSimpleName().equals("Boolean")) {
                message.setAttribute(key, (Boolean)result);
            } else if (result.getClass().getSimpleName().equals("Long")) {
                message.setAttribute(key, (Long)result);
            } else if (result.getClass().getSimpleName().equals("Double") ||
                       result.getClass().getSimpleName().equals("Float")) {
                message.setAttribute(key, (Double)result);
            } else if (result.getClass().getSimpleName().equals("JSONObject")) {
                message.setAttribute(key, (JSONObject)result);
            } else if (result.getClass().getSimpleName().equals("JSONArray")) {
                message.setAttribute(key, (JSONArray)result);
            } else {
                message.setAttribute(key, attributes.getString(key));
            }
        }
    }

    static Map<String, Object> attributesFromJson(JSONObject attributes) throws JSONException {
        Map<String, Object> ret = new HashMap<>();
        Iterator iterator = attributes.keys();
        while (iterator.hasNext()) {
            String key = iterator.next().toString();
            Object result = attributes.get(key);
            if (result.getClass().getSimpleName().equals("Integer")) {
                ret.put(key, (Integer)result);
            } else if (result.getClass().getSimpleName().equals("Boolean")) {
                ret.put(key, (Boolean)result);
            } else if (result.getClass().getSimpleName().equals("Long")) {
                ret.put(key, (Long)result);
            } else if (result.getClass().getSimpleName().equals("Double") ||
                       result.getClass().getSimpleName().equals("Float")) {
                ret.put(key, (Double)result);
            } else if (result.getClass().getSimpleName().equals("JSONObject")) {
                ret.put(key, (JSONObject)result);
            } else if (result.getClass().getSimpleName().equals("JSONArray")) {
                ret.put(key, (JSONArray)result);
            } else {
                ret.put(key, attributes.getString(key));
            }
        }
        return ret;
    }

    static EMMessage fromJson(JSONObject json) throws JSONException {
        if (json == null) {
          return null;
        }
        EMMessage message = null;
        // `bodies` (since 5.2.0) takes precedence; a raw JSON with only `body` is the single-body form.
        List<JSONObject> bodyJsonList = new ArrayList<>();
        JSONArray bodiesJson = json.optJSONArray("bodies");
        if (bodiesJson != null && bodiesJson.length() > 0) {
            for (int i = 0; i < bodiesJson.length(); i++) {
                bodyJsonList.add(bodiesJson.getJSONObject(i));
            }
        } else {
            bodyJsonList.add(json.getJSONObject("body"));
        }
        List<EMMessageBody> bodies = new ArrayList<>();
        for (JSONObject bodyJson : bodyJsonList) {
            EMMessageBody parsed = bodyFromJson(bodyJson);
            if (parsed == null) {
                return null;
            }
            bodies.add(parsed);
        }

        if (bodies.size() > 1) {
            // Count and type-combination rules are enforced by the native SDK when sending; do not filter here.
            message = EMMessage.createMultiBodySendMessage(json.optString("to"), bodies);
            if (message == null) {
                return null;
            }
        } else {
            message = createSingleBodyMessage(bodyJsonList.get(0).getString("type"));
            if (message == null) {
                return null;
            }
            message.addBody(bodies.get(0));
        }
        return applyMessageFields(message, json);
    }

    private static EMMessage createSingleBodyMessage(String type) {
        EMMessage message = null;
        switch (type) {
        case "txt": {
            message = EMMessage.createSendMessage(Type.TXT);
        } break;
        case "img": {
            message = EMMessage.createSendMessage(Type.IMAGE);
        } break;
        case "loc": {
            message = EMMessage.createSendMessage(Type.LOCATION);
        } break;
        case "video": {
            message = EMMessage.createSendMessage(Type.VIDEO);
        } break;
        case "voice": {
            message = EMMessage.createSendMessage(Type.VOICE);
        } break;
        case "file": {
            message = EMMessage.createSendMessage(Type.FILE);
        } break;
        case "cmd": {
            message = EMMessage.createSendMessage(Type.CMD);
        } break;
        case "custom": {
            message = EMMessage.createSendMessage(Type.CUSTOM);
        } break;
        case "combine": {
            message = EMMessage.createSendMessage(Type.COMBINE);
        } break;
        }
        return message;
    }

    private static EMMessage applyMessageFields(EMMessage message, JSONObject json) throws JSONException {
        if (json.getString("direction").equals("send")) {
            message.setDirection(EMMessage.Direct.SEND);
        } else {
            message.setDirection(EMMessage.Direct.RECEIVE);
        }

        if (!json.optString("to").isEmpty()) { message.setTo(json.getString("to")); }
        if (!json.optString("from").isEmpty()) { message.setFrom(json.getString("from")); }
        // sdk auto invoke
        //        message.setDelivered(json.getBoolean("hasDeliverAck"));
        if (json.has("isNeedReadReceipt")) { message.setIsNeedReadReceipt(json.getBoolean("isNeedReadReceipt")); }
        if (json.has("localTime")) { message.setLocalTime(json.getLong("localTime")); }
        if (json.has("serverTime")) { message.setMsgTime(json.getLong("serverTime")); }
        if (json.has("status")) { message.setStatus(InternalConvertHelper.messageStatusFromInt(json.getInt("status"))); }
        if (json.has("chatType")) { message.setChatType(InternalConvertHelper.chatTypeFromInt(json.getInt("chatType"))); }
        if (!json.optString("msgId").isEmpty()) { message.setMsgId(json.getString("msgId")); }
        if (json.has("isChatThread")) { message.setIsChatThreadMessage(json.getBoolean("isChatThread")); }
        if (json.has("deliverOnlineOnly")) { message.deliverOnlineOnly(json.getBoolean("deliverOnlineOnly")); }
        if (json.has("webhookEnv")) { message.setWebhookEnv(json.getString("webhookEnv")); }
        if (json.has("attributes")) {
            JSONObject data = json.getJSONObject("attributes");
            parseAttributesFromJson(data, message);
        }
        if (json.has("priority")) { message.setPriority(InternalConvertHelper.messagePriorityFromInt(json.getInt("priority"))); }
        if (json.has("receiverList") && json.getJSONArray("receiverList").length() > 0) {
            ArrayList<String> receiverList = new ArrayList<>();
            JSONArray ja = json.getJSONArray("receiverList");
            for (int i = 0; i < ja.length(); i++) {
                receiverList.add((String)ja.get(i));
            }
            message.setReceiverList(receiverList);
        }
        return message;
    }

    static Map<String, Object> toJson(EMMessage message) {
        if (message == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        // Do not switch on getType(): it returns MULTIBODY (no single body type) for a multi-body message.
        // `bodies` is the complete ordered list; `body` is kept as its first element.
        List<Map<String, Object>> bodiesJson = new ArrayList<>();
        for (EMMessageBody messageBody : message.getBodies()) {
            bodiesJson.add(ExtSdkMessageBodyHelper.bodyToJson(messageBody));
        }
        data.put("bodies", bodiesJson);
        if (!bodiesJson.isEmpty()) {
            data.put("body", bodiesJson.get(0));
        }

        if (message.ext().size() > 0 && null != message.ext()) {
            data.put("attributes", message.ext());
        }
        data.put("from", message.getFrom());
        data.put("to", message.getTo());
        data.put("isPeerRead", message.isPeerRead());
        data.put("hasDeliverAck", message.isDelivered());
        data.put("localTime", message.localTime());
        data.put("serverTime", message.getMsgTime());
        data.put("status", InternalConvertHelper.messageStatusToInt(message.status()));
        data.put("chatType", InternalConvertHelper.chatTypeToInt(message.getChatType()));
        data.put("direction", message.direct() == EMMessage.Direct.SEND ? "send" : "rec");
        data.put("conversationId", message.conversationId());
        data.put("msgId", message.getMsgId());
        data.put("isRead", message.isRead());
        data.put("isNeedReadReceipt", message.isNeedReadReceipt());
        data.put("groupReadReceiptCount", message.readReceiptCount());
        data.put("isChatThread", message.isChatThreadMessage());
        data.put("isOnline", message.isOnlineState());
        data.put("deliverOnlineOnly", message.isDeliverOnlineOnly());
        if (message.getWebhookEnv() != null) {
            data.put("webhookEnv", message.getWebhookEnv());
        }
        data.put("isBroadcast", message.isBroadcast());
        data.put("isContentReplaced", message.isContentReplaced());
        //        data.put("priority", ExtSdkMessageHelper.priorityToInt(;));
        if (message.receiverList().size() > 0) {
            data.put("receiverList", message.receiverList());
        }

        if (message.getStreamChunk() != null && message.getStreamChunk().getStatus() != null) {
          data.put("streamChunk", ExtSdkStreamChunkHelper.toJson(message.getStreamChunk()));
        }

        if (message.getSenderInfo() != null) {
            data.put("senderInfo", ExtSdkSenderInfoHelper.toJson(message.getSenderInfo()));
        }

        return data;
    }
}

class ExtSdkSenderInfoHelper {
    static Map<String, Object> toJson(EMSenderInfo senderInfo) {
        if (senderInfo == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        data.put("userId", senderInfo.getUserId());
        data.put("nickname", senderInfo.getNickname());
        data.put("avatarUrl", senderInfo.getAvatar());
        data.put("remark", senderInfo.getRemark());
        data.put("groupNameCard", senderInfo.getNamecard());
        return data;
    }
}

class ExtSdkGroupAckHelper {
    static Map<String, Object> toJson(EMGroupReadReceipt ack) {
        if (ack == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        data.put("msg_id", ack.getMsgId());
        data.put("ack_id", ack.getAckId());
        data.put("from", ExtSdkGroupMemberInfoHelper.toJson(ack.getFrom()));
        data.put("count", ack.getCount());
        data.put("timestamp", ack.getTimestamp());
        return data;
    }
}

class ExtSdkMessageReadReceiptHelper {
    static Map<String, Object> toJson(EMMessageReadReceipt receipt) {
        if (receipt == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        data.put("msg_id", receipt.getMessageId());
        data.put("conv_id", receipt.getConversationId());
        data.put("isPeerReceipt", receipt.isPeerReceipt());
        data.put("readCount", receipt.getReadCount());
        return data;
    }
}

class ExtSdkMessageBodyHelper {

    static void baseBodyToJson(EMMessageBody body, Map<String, Object> data) {
        if (body.operatorId() != null && body.operatorId().length() > 0) {
            data.put("lastModifyOperatorId", body.operatorId());
            data.put("lastModifyTime", body.operationTime());
            data.put("modifyCount", body.operationCount());
        }
    }

    static Map<String, Object> bodyToJson(EMMessageBody body) {
        if (body == null) {
            return null;
        }
        if (body instanceof EMTextMessageBody) {
            return textBodyToJson((EMTextMessageBody)body);
        }
        if (body instanceof EMImageMessageBody) {
            return imageBodyToJson((EMImageMessageBody)body);
        }
        if (body instanceof EMLocationMessageBody) {
            return localBodyToJson((EMLocationMessageBody)body);
        }
        if (body instanceof EMVideoMessageBody) {
            return videoBodyToJson((EMVideoMessageBody)body);
        }
        if (body instanceof EMVoiceMessageBody) {
            return voiceBodyToJson((EMVoiceMessageBody)body);
        }
        if (body instanceof EMNormalFileMessageBody) {
            return fileBodyToJson((EMNormalFileMessageBody)body);
        }
        if (body instanceof EMCmdMessageBody) {
            return cmdBodyToJson((EMCmdMessageBody)body);
        }
        if (body instanceof EMCustomMessageBody) {
            return customBodyToJson((EMCustomMessageBody)body);
        }
        if (body instanceof EMCombineMessageBody) {
            return combineBodyToJson((EMCombineMessageBody)body);
        }
        return null;
    }

    static EMTextMessageBody textBodyFromJson(JSONObject json) throws JSONException {
        String content = json.getString("content");
        EMTextMessageBody body = new EMTextMessageBody(content);
        if (json.has("targetLanguageCodes") && json.getJSONArray("targetLanguageCodes").length() > 0) {
            List<String> list = new ArrayList<>();
            JSONArray ja = json.getJSONArray("targetLanguageCodes");
            for (int i = 0; i < ja.length(); i++) {
                list.add(ja.getString(i));
            }
            body.setTargetLanguages(list);
        }
        return body;
    }

    static Map<String, Object> textBodyToJson(EMTextMessageBody body) {
        Map<String, Object> data = new HashMap<>();
        baseBodyToJson(body, data);
        data.put("content", body.getMessage());
        data.put("type", "txt");
        if (body.getTargetLanguages() != null) {
            data.put("targetLanguageCodes", body.getTargetLanguages());
        }
        if (body.getTranslations() != null) {
            HashMap<String, String> map = new HashMap<>();
            List<EMTextMessageBody.EMTranslationInfo> list = body.getTranslations();
            for (int i = 0; i < list.size(); ++i) {
                String key = list.get(i).languageCode;
                String value = list.get(i).translationText;
                map.put(key, value);
            }
            data.put("translations", map);
        }
        return data;
    }

    static EMLocationMessageBody localBodyFromJson(JSONObject json) throws JSONException {
        double latitude = json.getDouble("latitude");
        double longitude = json.getDouble("longitude");
        String address = json.optString("address").isEmpty() ? null : json.getString("address");
        String buildingName = json.optString("buildingName").isEmpty() ? null : json.getString("buildingName");
        EMLocationMessageBody body = new EMLocationMessageBody(address, latitude, longitude, buildingName);
        return body;
    }

    static Map<String, Object> localBodyToJson(EMLocationMessageBody body) {
        Map<String, Object> data = new HashMap<>();
        baseBodyToJson(body, data);
        data.put("latitude", body.getLatitude());
        data.put("longitude", body.getLongitude());
        data.put("buildingName", body.getBuildingName());
        data.put("address", body.getAddress());
        data.put("type", "loc");
        return data;
    }

    static EMCmdMessageBody cmdBodyFromJson(JSONObject json) throws JSONException {
        String action = json.getString("action");
        return new EMCmdMessageBody(action);
    }

    static Map<String, Object> cmdBodyToJson(EMCmdMessageBody body) {
        Map<String, Object> data = new HashMap<>();
        baseBodyToJson(body, data);
        // data.put("deliverOnlineOnly", body.isDeliverOnlineOnly());
        data.put("action", body.action());
        data.put("type", "cmd");
        return data;
    }

    static EMCustomMessageBody customBodyFromJson(JSONObject json) throws JSONException {
        String event = json.getString("event");
        EMCustomMessageBody body = new EMCustomMessageBody(event);

        if (json.has("params") && json.get("params") != JSONObject.NULL) {
            JSONObject jsonObject = json.getJSONObject("params");
            Map<String, String> params = new HashMap<>();
            Iterator iterator = jsonObject.keys();
            while (iterator.hasNext()) {
                String key = iterator.next().toString();
                params.put(key, jsonObject.getString(key));
            }
            body.setParams(params);
        }
        return body;
    }

    static Map<String, Object> customBodyToJson(EMCustomMessageBody body) {
        Map<String, Object> data = new HashMap<>();
        baseBodyToJson(body, data);
        data.put("event", body.event());
        data.put("params", body.getParams());
        data.put("type", "custom");
        return data;
    }

    static EMFileMessageBody fileBodyFromJson(JSONObject json) throws JSONException {
        String localPath = json.getString("localPath");
        EMNormalFileMessageBody body = new EMNormalFileMessageBody(Uri.parse(localPath));
        if (!json.optString("displayName").isEmpty()) { body.setFileName(json.getString("displayName")); }
        if (!json.optString("remotePath").isEmpty()) { body.setRemoteUrl(json.getString("remotePath")); }
        if (!json.optString("secret").isEmpty()) { body.setSecret(json.getString("secret")); }
        if (json.has("fileStatus")) { body.setDownloadStatus(InternalConvertHelper.downloadStatusFromInt(json.getInt("fileStatus"))); }
        if (json.has("fileSize")) { body.setFileLength(json.getInt("fileSize")); }
        return body;
    }

    static Map<String, Object> fileBodyToJson(EMNormalFileMessageBody body) {
        Map<String, Object> data = new HashMap<>();
        baseBodyToJson(body, data);
        data.put("localPath", body.getLocalUrl());
        data.put("fileSize", body.getFileSize());
        data.put("displayName", body.getFileName());
        data.put("remotePath", body.getRemoteUrl());
        data.put("secret", body.getSecret());
        data.put("fileStatus", InternalConvertHelper.downloadStatusToInt(body.downloadStatus()));
        data.put("type", "file");
        return data;
    }

    static Map<String, Object> combineBodyToJson(EMCombineMessageBody body) {
        Map<String, Object> ret = new HashMap<>();
        baseBodyToJson(body, ret);
        if (body.getTitle() != null) {
            ret.put("title", body.getTitle());
        }
        if (body.getSummary() != null) {
            ret.put("summary", body.getSummary());
        }
        if (body.getCompatibleText() != null) {
            ret.put("compatibleText", body.getCompatibleText());
        }
        if (body.getLocalUrl() != null) {
            ret.put("localPath", body.getLocalUrl());
        }
        if (body.getRemoteUrl() != null) {
            ret.put("remotePath", body.getRemoteUrl());
        }
        if (body.getSecret() != null) {
            ret.put("secret", body.getSecret());
        }
        ret.put("type", "combine");

        return ret;
    }

    static EMCombineMessageBody combineBodyFromJson(JSONObject json) throws JSONException {
        String title = json.optString("title").isEmpty() ? null : json.getString("title");
        String summary = json.optString("summary").isEmpty() ? null : json.getString("summary");
        String compatibleText = json.optString("compatibleText").isEmpty() ? null : json.getString("compatibleText");
        String localPath = json.optString("localPath").isEmpty() ? null : json.getString("localPath");
        String remotePath = json.optString("remotePath").isEmpty() ? null : json.getString("remotePath");
        String secret = json.optString("secret").isEmpty() ? null : json.getString("secret");
        EMCombineMessageBody ret = new EMCombineMessageBody();
        if (title != null) { ret.setTitle(title); }
        if (summary != null) { ret.setSummary(summary); }
        if (compatibleText != null) { ret.setCompatibleText(compatibleText); }
        if (localPath != null) { ret.setLocalUrl(localPath); }
        if (remotePath != null) { ret.setRemoteUrl(remotePath); }
        if (secret != null) { ret.setSecret(secret); }
        if (json.has("messageIdList") && json.getJSONArray("messageIdList").length() > 0) {
            List<String> msgIds = new ArrayList<>();
            JSONArray array = json.getJSONArray("messageIdList");
            for (int i = 0; i < array.length(); i++) {
                msgIds.add(array.getString(i));
            }
            ret.setMessageList(msgIds);
        }
        return ret;
    }

    static EMImageMessageBody imageBodyFromJson(JSONObject json) throws JSONException {
        String localPath = json.getString("localPath");
        EMImageMessageBody body = new EMImageMessageBody(Uri.parse(localPath));
        if (!json.optString("displayName").isEmpty()) { body.setFileName(json.getString("displayName")); }
        if (!json.optString("remotePath").isEmpty()) { body.setRemoteUrl(json.getString("remotePath")); }
        if (!json.optString("secret").isEmpty()) { body.setSecret(json.getString("secret")); }
        if (!json.optString("thumbnailLocalPath").isEmpty()) { body.setThumbnailLocalPath(json.getString("thumbnailLocalPath")); }
        if (!json.optString("thumbnailRemotePath").isEmpty()) { body.setThumbnailUrl(json.getString("thumbnailRemotePath")); }
        if (json.has("fileSize")) { body.setFileLength(json.getInt("fileSize")); }
        if (json.has("width") && json.has("height")) { body.setThumbnailSize(json.getInt("width"), json.getInt("height")); }
        if (json.has("sendOriginalImage")) { body.setSendOriginalImage(json.getBoolean("sendOriginalImage")); }
        if (json.has("fileStatus")) { body.setDownloadStatus(InternalConvertHelper.downloadStatusFromInt(json.getInt("fileStatus"))); }
        if (json.has("isGif")) { body.setGif(json.getBoolean("isGif")); }
        return body;
    }

    static Map<String, Object> imageBodyToJson(EMImageMessageBody body) {
        Map<String, Object> data = new HashMap<>();
        baseBodyToJson(body, data);
        data.put("localPath", body.getLocalUrl());
        data.put("displayName", body.getFileName());
        data.put("remotePath", body.getRemoteUrl());
        data.put("secret", body.getSecret());
        data.put("fileStatus", InternalConvertHelper.downloadStatusToInt(body.downloadStatus()));
        data.put("thumbnailLocalPath", body.thumbnailLocalPath());
        data.put("thumbnailRemotePath", body.getThumbnailUrl());
        data.put("height", body.getHeight());
        data.put("width", body.getWidth());
        data.put("sendOriginalImage", body.isOriginalImage());
        data.put("fileSize", body.getFileSize());
        data.put("bigImageLocalPath", body.getBigImageLocalUrl());
        data.put("bigImageRemotePath", body.getBigImageRemoteUrl());
        data.put("bigImageDownloadStatus", InternalConvertHelper.downloadStatusToInt(body.getBigImageDownloadStatus()));
        data.put("isOriginalImage", body.isOriginalImage());
        data.put("type", "img");
        return data;
    }

    static EMVideoMessageBody videoBodyFromJson(JSONObject json) throws JSONException {
        String localPath = json.getString("localPath");
        int duration = 0;
        if (json.has("duration")) { duration = json.getInt("duration"); }
        EMVideoMessageBody body = new EMVideoMessageBody(localPath, null, duration, 0);
        if (!json.optString("thumbnailRemotePath").isEmpty()) { body.setThumbnailUrl(json.getString("thumbnailRemotePath")); }
        if (!json.optString("thumbnailLocalPath").isEmpty()) { body.setLocalThumb(json.getString("thumbnailLocalPath")); }
        if (!json.optString("thumbnailSecret").isEmpty()) { body.setThumbnailSecret(json.getString("thumbnailSecret")); }
        if (json.has("fileSize")) { body.setFileLength(json.getInt("fileSize")); }
        if (!json.optString("displayName").isEmpty()) { body.setFileName(json.getString("displayName")); }
        if (!json.optString("remotePath").isEmpty()) { body.setRemoteUrl(json.getString("remotePath")); }
        if (!json.optString("secret").isEmpty()) { body.setSecret(json.getString("secret")); }
        if (json.has("fileStatus")) { body.setDownloadStatus(InternalConvertHelper.downloadStatusFromInt(json.getInt("fileStatus"))); }
        if (json.has("width") && json.has("height")) { body.setThumbnailSize(json.getInt("width"), json.getInt("height")); }
        return body;
    }

    static Map<String, Object> videoBodyToJson(EMVideoMessageBody body) {
        Map<String, Object> data = new HashMap<>();
        baseBodyToJson(body, data);
        data.put("localPath", body.getLocalUrl());
        data.put("thumbnailLocalPath", body.getLocalThumbUri());
        data.put("duration", body.getDuration());
        data.put("fileSize", body.getVideoFileLength());
        data.put("thumbnailRemotePath", body.getThumbnailUrl());
        data.put("thumbnailSecret", body.getThumbnailSecret());
        data.put("displayName", body.getFileName());
        data.put("height", body.getThumbnailHeight());
        data.put("width", body.getThumbnailWidth());
        data.put("remotePath", body.getRemoteUrl());
        data.put("fileStatus", InternalConvertHelper.downloadStatusToInt(body.downloadStatus()));
        data.put("secret", body.getSecret());
        data.put("type", "video");

        return data;
    }

    static EMVoiceMessageBody voiceBodyFromJson(JSONObject json) throws JSONException {
        String localPath = json.getString("localPath");
        int duration = json.getInt("duration");
        EMVoiceMessageBody body = new EMVoiceMessageBody(Uri.parse(localPath), duration);
        if (json.has("fileStatus")) { body.setDownloadStatus(InternalConvertHelper.downloadStatusFromInt(json.getInt("fileStatus"))); }
        if (!json.optString("displayName").isEmpty()) { body.setFileName(json.getString("displayName")); }
        if (!json.optString("secret").isEmpty()) { body.setSecret(json.getString("secret")); }
        if (!json.optString("remotePath").isEmpty()) { body.setRemoteUrl(json.getString("remotePath")); }
        if (json.has("fileSize")) { body.setFileLength(json.getLong("fileSize")); }
        return body;
    }

    static Map<String, Object> voiceBodyToJson(EMVoiceMessageBody body) {
        Map<String, Object> data = new HashMap<>();
        baseBodyToJson(body, data);
        data.put("localPath", body.getLocalUrl());
        data.put("duration", body.getLength());
        data.put("displayName", body.getFileName());
        data.put("remotePath", body.getRemoteUrl());
        data.put("fileStatus", InternalConvertHelper.downloadStatusToInt(body.downloadStatus()));
        data.put("secret", body.getSecret());
        data.put("type", "voice");
        data.put("fileSize", body.getFileSize());
        data.put("text", body.getText());
        return data;
    }
}

class ExtSdkConversationHelper {

    static Map<String, Object> toJson(EMConversation conversation) {
        if (conversation == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        data.put("convId", conversation.conversationId());
        data.put("convType", InternalConvertHelper.conversationTypeToInt(conversation.getType()));
        if (conversation.getConversationName() != null)
            data.put("name", conversation.getConversationName());
        if (conversation.getConversationAvatar() != null)
            data.put("avatar", conversation.getConversationAvatar());
        data.put("isChatThread", conversation.isChatThread());
        data.put("isPinned", conversation.isPinned());
        data.put("pinnedTime", conversation.getPinnedTime());
        data.put("remindType", ExtSdkSilentModeParamHelper.pushRemindTypeToInt(conversation.pushRemindType()));
        if (conversation.marks() != null) {
            List<Integer> list = new ArrayList<>();
            for (EMConversation.EMMarkType type : conversation.marks()) {
                list.add(type.ordinal());
            }
            data.put("marks", list);
        }
        try {
            data.put("ext", jsonStringToMap(conversation.getExtField()));
        } catch (Exception ignored) {
            return data;
        }
        return data;
    }

    private static Map<String, Object> jsonStringToMap(String content) throws JSONException {
        if (content == null)
            return null;
        content = content.trim();
        Map<String, Object> result = new HashMap<>();
        try {
            if (content.charAt(0) == '[') {
                JSONArray jsonArray = new JSONArray(content);
                for (int i = 0; i < jsonArray.length(); i++) {
                    Object value = jsonArray.get(i);
                    if (value instanceof JSONArray || value instanceof JSONObject) {
                        result.put(i + "", jsonStringToMap(value.toString().trim()));
                    } else {
                        result.put(i + "", jsonArray.getString(i));
                    }
                }
            } else if (content.charAt(0) == '{') {
                JSONObject jsonObject = new JSONObject(content);
                Iterator<String> iterator = jsonObject.keys();
                while (iterator.hasNext()) {
                    String key = iterator.next();
                    Object value = jsonObject.get(key);
                    if (value instanceof JSONArray || value instanceof JSONObject) {
                        result.put(key, jsonStringToMap(value.toString().trim()));
                    } else if (value instanceof Double) {
                        result.put(key, ((Double)value).doubleValue());
                    } else if (value instanceof Integer) {
                        result.put(key, ((Integer)value).intValue());
                    } else if (value instanceof Long) {
                        result.put(key, ((Long)value).longValue());
                    } else if (value instanceof Boolean) {
                        result.put(key, ((Boolean)value).booleanValue());
                    } else {
                        result.put(key, value.toString().trim());
                    }
                }
            } else {
                throw new JSONException("");
            }
        } catch (JSONException e) {
            throw new JSONException("");
        }
        return result;
    }
}

class ExtSdkDeviceInfoHelper {

    static Map<String, Object> toJson(EMDeviceInfo device) {
        Map<String, Object> data = new HashMap<>();
        data.put("resource", device.getResource());
        data.put("deviceUUID", device.getDeviceUUID());
        data.put("deviceName", device.getDeviceName());

        return data;
    }
}

class ExtSdkCursorResultHelper {

    static Map<String, Object> toJson(EMCursorResult result) {
        Map<String, Object> data = new HashMap<>();
        data.put("cursor", result.getCursor());
        List<Object> jsonList = new ArrayList<>();
        if (null != result.getData()) {
            List list = (List)result.getData();

            for (Object obj : list) {
                if (obj instanceof EMMessage) {
                    jsonList.add(ExtSdkMessageHelper.toJson((EMMessage)obj));
                }

                if (obj instanceof EMGroup) {
                    jsonList.add(ExtSdkGroupHelper.toJson((EMGroup)obj));
                }

                if (obj instanceof EMChatRoom) {
                    jsonList.add(ExtSdkChatRoomHelper.toJson((EMChatRoom)obj));
                }

                if (obj instanceof EMGroupReadReceipt) {
                    jsonList.add(ExtSdkGroupAckHelper.toJson((EMGroupReadReceipt)obj));
                }

                if (obj instanceof String) {
                    jsonList.add(obj);
                }

                if (obj instanceof EMGroupInfo) {
                    jsonList.add(ExtSdkGroupInfoHelper.toJson((EMGroupInfo)obj));
                }

                if (obj instanceof EMChatThread) {
                    jsonList.add(ExtSdkChatThreadHelper.toJson((EMChatThread)obj));
                }

                if (obj instanceof EMMessageReaction) {
                    jsonList.add(ExtSdkMessageReactionHelper.toJson((EMMessageReaction)obj));
                }

                if (obj instanceof EMConversation) {
                    jsonList.add(ExtSdkConversationHelper.toJson((EMConversation)obj));
                }

                if (obj instanceof EMContact) {
                    jsonList.add(ExtSdkContactHelper.toJson((EMContact)obj));
                }

                if (obj instanceof EMGroupMemberInfo) {
                    jsonList.add(ExtSdkGroupMemberInfoHelper.toJson((EMGroupMemberInfo)obj));
                }
            }
        }

        data.put("list", jsonList);

        return data;
    }
}

class ExtSdkPageResultHelper {

    static Map<String, Object> toJson(EMPageResult result) {
        Map<String, Object> data = new HashMap<>();
        data.put("count", result.getPageCount());
        List<Map> jsonList = new ArrayList<>();
        if (null != result.getData()) {
            List list = (List)result.getData();

            for (Object obj : list) {
                if (obj instanceof EMMessage) {
                    jsonList.add(ExtSdkMessageHelper.toJson((EMMessage)obj));
                }

                if (obj instanceof EMGroup) {
                    jsonList.add(ExtSdkGroupHelper.toJson((EMGroup)obj));
                }

                if (obj instanceof EMChatRoom) {
                    jsonList.add(ExtSdkChatRoomHelper.toJson((EMChatRoom)obj));
                }

                if (obj instanceof EMSearchServerMessageResult) {
                    jsonList.add(ExtSdkSearchServerMessageResultHelper.toJson((EMSearchServerMessageResult)obj));
                }
            }
        }

        data.put("list", jsonList);
        return data;
    }
}

class ExtSdkSearchServerMessageResultHelper {

    static Map<String, Object> toJson(EMSearchServerMessageResult result) {
        if (result == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        data.put("messageId", result.getMessageId());
        data.put("body", ExtSdkMessageBodyHelper.bodyToJson(result.getBody()));
        data.put("ext", result.getExt());
        data.put("from", result.getFrom());
        data.put("to", result.getTo());
        data.put("conversationId", result.getConversationId());
        data.put("chatType", InternalConvertHelper.chatTypeToInt(result.getChatType()));
        data.put("timestamp", result.getTimestamp());
        data.put("highlightTexts", result.getHighlightTexts());
        return data;
    }
}

class ExtSdkErrorHelper {
    static Map<String, Object> toJson(int errorCode, String desc) {
        Map<String, Object> data = new HashMap<>();
        data.put("code", errorCode);
        data.put("description", desc);
        return data;
    }
}

class ExtSdkPushConfigsHelper {
    static Map<String, Object> toJson(EMPushConfigs pushConfigs) {
        Map<String, Object> data = new HashMap<>();
        data.put("displayStyle", pushConfigs.getDisplayStyle().ordinal());
        data.put("displayName", pushConfigs.getDisplayNickname());
        return data;
    }
}

class ExtSdkExceptionHelper {
    static Map<String, Object> toJson(HyphenateException e) {
        Map<String, Object> data = new HashMap<>();
        data.put("code", e.getErrorCode());
        data.put("description", e.getDescription());
        return data;
    }
}

class ExtSdkJSONExceptionHelper {
    static Map<String, Object> toJson(JSONException e) {
        Map<String, Object> data = new HashMap<>();
        data.put("code",
                 1); // GENERAL_ERROR = 1
                     // http://sdkdocs.easemob.com/apidoc/android/chat3.0/classcom_1_1hyphenate_1_1_e_m_error.html
        data.put("message", e.getMessage());
        data.put("description", e.getCause());
        return data;
    }
}

class ExtSdkUserInfoHelper {
    static EMUserInfo fromJson(JSONObject obj) throws JSONException {
        EMUserInfo userInfo = new EMUserInfo();
        if (obj.has("userId")) { userInfo.setUserId(obj.getString("userId")); }
        if (obj.has("nickName")) { userInfo.setNickname(obj.getString("nickName")); }
        if (obj.has("gender")) { userInfo.setGender(obj.getInt("gender")); }
        if (obj.has("mail")) { userInfo.setEmail(obj.getString("mail")); }
        if (obj.has("phone")) { userInfo.setPhoneNumber(obj.getString("phone")); }
        if (obj.has("sign")) { userInfo.setSignature(obj.getString("sign")); }
        if (obj.has("avatarUrl")) { userInfo.setAvatarUrl(obj.getString("avatarUrl")); }
        if (obj.has("ext")) { userInfo.setExt(obj.getString("ext")); }
        if (obj.has("birth")) { userInfo.setBirth(obj.getString("birth")); }
        return userInfo;
    }

    static Map<String, Object> toJson(EMUserInfo userInfo) {
        if (userInfo == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        data.put("userId", userInfo.getUserId());
        data.put("nickName", userInfo.getNickname());
        data.put("avatarUrl", userInfo.getAvatarUrl());
        data.put("mail", userInfo.getEmail());
        data.put("phone", userInfo.getPhoneNumber());
        data.put("gender", userInfo.getGender());
        data.put("sign", userInfo.getSignature());
        data.put("birth", userInfo.getBirth());
        data.put("ext", userInfo.getExt());

        return data;
    }
}

class ExtSdkPresenceHelper {

    static Map<String, Object> toJson(EMPresence presence) {
        Map<String, Object> data = new HashMap<>();
        data.put("publisher", presence.getPublisher());
        data.put("statusDescription", presence.getExt());
        data.put("lastTime", presence.getLatestTime());
        data.put("expiryTime", presence.getExpiryTime());
        Map<String, Integer> statusList = new HashMap<String, Integer>(presence.getStatusList());
        data.put("statusDetails", statusList);
        return data;
    }
}

class ExtSdkLanguageHelper {
    static Map<String, Object> toJson(EMLanguage language) {
        Map<String, Object> data = new HashMap<>();
        data.put("code", language.LanguageCode);
        data.put("name", language.LanguageName);
        data.put("nativeName", language.LanguageLocalName);
        return data;
    }
}

class ExtSdkReactionOperationHelper {
    static Map<String, Object> toJson(EMMessageReactionOperation operation) {
        if (operation == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        data.put("userId", operation.getUserId());
        data.put("reaction", operation.getReaction());
        data.put("operate", operation.getOperation().ordinal());
        return data;
    }
}

class ExtSdkMessageReactionHelper {
    static Map<String, Object> toJson(EMMessageReaction reaction) {
        if (reaction == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        data.put("reaction", reaction.getReaction());
        data.put("count", reaction.getUserCount());
        data.put("isAddedBySelf", reaction.isAddedBySelf());
        data.put("userList", reaction.getUserList());
        return data;
    }
}

class ExtSdkMessageReactionChangeHelper {
    static Map<String, Object> toJson(EMMessageReactionChange change) {
        Map<String, Object> data = new HashMap<>();
        data.put("conversationId", change.getConversionID());
        data.put("messageId", change.getMessageId());
        ArrayList<Map<String, Object>> list = new ArrayList<>();
        for (int i = 0; i < change.getMessageReactionList().size(); i++) {
            list.add(ExtSdkMessageReactionHelper.toJson(change.getMessageReactionList().get(i)));
        }
        data.put("reactions", list);
        ArrayList<Map<String, Object>> opList = new ArrayList<>();
        for (int i = 0; i < change.getOperations().size(); i++) {
            opList.add(ExtSdkReactionOperationHelper.toJson(change.getOperations().get(i)));
        }
        data.put("operations", opList);

        return data;
    }
}

class ExtSdkMessageReactionDetailV2Helper {
    static Map<String, Object> toJson(EMMessageReactionDetailV2 detail) {
        if (detail == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        data.put("messageId", detail.getMessageId());
        data.put("userId", detail.getUserId());
        data.put("reaction", detail.getReaction());
        data.put("score", detail.getScore());
        data.put("ext", detail.getExt() == null ? "" : detail.getExt());
        data.put("createdAt", detail.getCreatedAt());
        data.put("updatedAt", detail.getUpdatedAt());
        return data;
    }
}

class ExtSdkMessageReactionV2Helper {
    static Map<String, Object> toJson(EMMessageReactionV2 reaction) {
        if (reaction == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        data.put("reaction", reaction.getReaction());
        data.put("count", reaction.getCount());
        data.put("scoreSum", reaction.getScoreSum());
        data.put("firstReactionAt", reaction.getFirstReactionAt());
        data.put("lastReactionAt", reaction.getLastReactionAt());
        if (reaction.getLatestUsers() != null) {
            data.put("latestUsers", reaction.getLatestUsers());
        }
        return data;
    }
}

class ExtSdkMessageReactionSummaryV2Helper {
    static Map<String, Object> toJson(EMMessageReactionSummaryV2 summary) {
        if (summary == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        data.put("messageId", summary.getMessageId());
        List<Map<String, Object>> reactions = new ArrayList<>();
        if (summary.getReactions() != null) {
            for (EMMessageReactionV2 reaction : summary.getReactions()) {
                reactions.add(ExtSdkMessageReactionV2Helper.toJson(reaction));
            }
        }
        data.put("reactions", reactions);
        return data;
    }
}

class ExtSdkMessageReactionOperationV2Helper {
    static Map<String, Object> toJson(EMMessageReactionOperationV2 operation) {
        if (operation == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        data.put("operation", operation.getOperation() == null ? 0 : operation.getOperation().ordinal());
        data.put("detail", ExtSdkMessageReactionDetailV2Helper.toJson(operation.getDetail()));
        return data;
    }
}

class ExtSdkMessageReactionChangeV2Helper {
    static Map<String, Object> toJson(EMMessageReactionChangeV2 change) {
        if (change == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        data.put("messageId", change.getMessageId());
        data.put("conversationType",
            change.getConversationType() == null ? 0 : change.getConversationType().ordinal());
        data.put("conversationId", change.getConversationId());
        data.put("summary", ExtSdkMessageReactionSummaryV2Helper.toJson(change.getSummary()));
        if (change.getOwnReactions() != null) {
            data.put("ownReactions", change.getOwnReactions());
        }
        data.put("changedReactions",
            change.getChangedReactions() == null ? new ArrayList<String>() : change.getChangedReactions());
        if (change.getOperations() != null) {
            List<Map<String, Object>> operations = new ArrayList<>();
            for (EMMessageReactionOperationV2 operation : change.getOperations()) {
                operations.add(ExtSdkMessageReactionOperationV2Helper.toJson(operation));
            }
            data.put("operations", operations);
        }
        return data;
    }
}

class ExtSdkFetchReactionResultV2Helper {
    static Map<String, Object> toJson(EMFetchReactionResultV2 result) {
        if (result == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        if (result.getSummary() != null) {
            data.put("summary", ExtSdkMessageReactionSummaryV2Helper.toJson(result.getSummary()));
        }
        if (result.getOwnReactions() != null) {
            data.put("ownReactions", result.getOwnReactions());
        }
        data.put("errorCode", result.getErrorCode());
        if (result.getErrorDescription() != null) {
            data.put("errorDescription", result.getErrorDescription());
        }
        return data;
    }
}

class ExtSdkFetchReactionLatestUsersResultV2Helper {
    static Map<String, Object> toJson(EMFetchReactionLatestUsersResultV2 result) {
        if (result == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        if (result.getLatestUsers() != null) {
            data.put("latestUsers", result.getLatestUsers());
        }
        data.put("errorCode", result.getErrorCode());
        if (result.getErrorDescription() != null) {
            data.put("errorDescription", result.getErrorDescription());
        }
        return data;
    }
}

class ExtSdkChatThreadHelper {
    static Map<String, Object> toJson(EMChatThread thread) {
        if (thread == null) {
            return null;
        }
        Map<String, Object> data = new HashMap<>();
        data.put("threadId", thread.getChatThreadId());
        if (thread.getChatThreadName() != null) {
            data.put("threadName", thread.getChatThreadName());
        }
        data.put("owner", thread.getOwner());
        data.put("msgId", thread.getMessageId());
        data.put("parentId", thread.getParentId());
        data.put("memberCount", thread.getMemberCount());
        data.put("msgCount", thread.getMessageCount());
        data.put("createAt", thread.getCreateAt());
        if (thread.getLastMessage() != null && thread.getLastMessage().getMsgId().length() > 0) {
            data.put("lastMessage", ExtSdkMessageHelper.toJson(thread.getLastMessage()));
        }

        return data;
    }
}

class ExtSdkChatThreadEventHelper {
    static Map<String, Object> toJson(EMChatThreadEvent thread) {
        Map<String, Object> data = new HashMap<>();
        switch (thread.getType()) {
        case UNKNOWN:
            data.put("type", 0);
            break;
        case CREATE:
            data.put("type", 1);
            break;
        case UPDATE:
            data.put("type", 2);
            break;
        case DELETE:
            data.put("type", 3);
            break;
        case UPDATE_MSG:
            data.put("type", 4);
            break;
        }
        data.put("from", thread.getFrom());
        if (thread.getChatThread() != null) {
            data.put("thread", ExtSdkChatThreadHelper.toJson(thread.getChatThread()));
        }

        return data;
    }
}

class ExtSdkSilentModeParamHelper {
    static EMSilentModeParam fromJson(JSONObject obj) throws JSONException {
        EMSilentModeParam.EMSilentModeParamType type = paramTypeFromInt(obj.getInt("paramType"));
        EMSilentModeParam param = new EMSilentModeParam(type);
        if (obj.has("startTime") && obj.has("endTime")) {
            EMSilentModeTime startTime = ExtSdkSilentModeTimeHelper.fromJson(obj.getJSONObject("startTime"));
            EMSilentModeTime endTime = ExtSdkSilentModeTimeHelper.fromJson(obj.getJSONObject("endTime"));
            param.setSilentModeInterval(startTime, endTime);
        }
        if (obj.has("remindType")) { param.setRemindType(pushRemindFromInt(obj.getInt("remindType"))); }
        if (obj.has("duration")) { param.setSilentModeDuration(obj.getInt("duration")); }
        return param;
    }

    static EMSilentModeParam.EMSilentModeParamType paramTypeFromInt(int iParamType) {
        EMSilentModeParam.EMSilentModeParamType ret = EMSilentModeParam.EMSilentModeParamType.REMIND_TYPE;
        if (iParamType == 0) {
            ret = EMSilentModeParam.EMSilentModeParamType.REMIND_TYPE;
        } else if (iParamType == 1) {
            ret = EMSilentModeParam.EMSilentModeParamType.SILENT_MODE_DURATION;
        } else if (iParamType == 2) {
            ret = EMSilentModeParam.EMSilentModeParamType.SILENT_MODE_INTERVAL;
        }
        return ret;
    }

    static int pushRemindTypeToInt(EMPushManager.EMPushRemindType type) {
        int ret = 0;
        if (type == EMPushManager.EMPushRemindType.ALL) {
            ret = 0;
        } else if (type == EMPushManager.EMPushRemindType.MENTION_ONLY) {
            ret = 1;
        } else if (type == EMPushManager.EMPushRemindType.NONE) {
            ret = 2;
        }
        return ret;
    }

    static EMPushManager.EMPushRemindType pushRemindFromInt(int iType) {
        EMPushManager.EMPushRemindType type = EMPushManager.EMPushRemindType.ALL;
        if (iType == 0) {
            type = EMPushManager.EMPushRemindType.ALL;
        } else if (iType == 1) {
            type = EMPushManager.EMPushRemindType.MENTION_ONLY;
        } else if (iType == 2) {
            type = EMPushManager.EMPushRemindType.NONE;
        }
        return type;
    }
}

class ExtSdkSilentModeTimeHelper {
    static EMSilentModeTime fromJson(JSONObject obj) throws JSONException {
        int hour = obj.getInt("hour");
        int minute = obj.getInt("minute");
        EMSilentModeTime modeTime = new EMSilentModeTime(hour, minute);
        return modeTime;
    }

    static Map<String, Object> toJson(EMSilentModeTime modeTime) {
        Map<String, Object> data = new HashMap<>();
        data.put("hour", modeTime.getHour());
        data.put("minute", modeTime.getMinute());
        return data;
    }
}

class ExtSdkSilentModeResultHelper {
    static Map<String, Object> toJson(EMSilentModeResult modeResult) {
        Map<String, Object> data = new HashMap<>();
        if (modeResult.getExpireTimestamp() != 0) {
            data.put("expireTimestamp", modeResult.getExpireTimestamp());
        }
        if (modeResult.getConversationId() != null) {
            data.put("conversationId", modeResult.getConversationId());
        }
        if (modeResult.getConversationType() != null) {
            data.put("conversationType", InternalConvertHelper.conversationTypeToInt(modeResult.getConversationType()));
        }
        if (modeResult.getSilentModeStartTime() != null) {
            data.put("startTime", ExtSdkSilentModeTimeHelper.toJson(modeResult.getSilentModeStartTime()));
        }
        if (modeResult.getSilentModeEndTime() != null) {
            data.put("endTime", ExtSdkSilentModeTimeHelper.toJson(modeResult.getSilentModeEndTime()));
        }
        if (modeResult.getRemindType() != null) {
            data.put("remindType", ExtSdkSilentModeParamHelper.pushRemindTypeToInt(modeResult.getRemindType()));
        }

        return data;
    }
}

class ExtSdkFetchMessageOptionHelper {
    static EMFetchMessageOption fromJson(JSONObject json) throws JSONException {
        EMFetchMessageOption options = new EMFetchMessageOption();
        EMConversation.EMSearchDirection direction = json.getInt("direction") == 0 ? EMConversation.EMSearchDirection.UP : EMConversation.EMSearchDirection.DOWN;
        options.setDirection(direction);
        if (json.has("needSave")) { options.setIsSave(json.getBoolean("needSave")); }
        if (json.has("startTs")) { options.setStartTime(json.getLong("startTs")); }
        if (json.has("endTs")) { options.setEndTime(json.getLong("endTs")); }
        if (json.has("senders") && json.getJSONArray("senders").length() > 0) {
            List<String> fromIds = new ArrayList<>();
            JSONArray senders = json.getJSONArray("senders");
            for (int i = 0; i < senders.length(); i++) {
                fromIds.add(senders.getString(i));
            }
            options.setFromIds(fromIds);
        }
        if (json.has("msgTypes") && json.getJSONArray("msgTypes").length() > 0) {
            List<EMMessage.Type> list = new ArrayList<>();
            JSONArray array = json.getJSONArray("msgTypes");
            for (int i = 0; i < array.length(); i++) {
                list.add(ExtSdkEMMessageTypeHelper.toType(array.getString(i)));
            }
            options.setMsgTypes(list);
        }
        return options;
    }
}

class ExtSdkContactHelper {

    static Map<String, Object> toJson(EMContact contact) {
        Map<String, Object> data = new HashMap<>();
        data.put("userId", contact.getUsername());
        String remark = contact.getRemark();
        if (remark != null) {
            data.put("remark", remark);
        }
        EMUserInfo userInfo = contact.getUserInfo();
        if (userInfo != null) {
            data.put("userInfo", ExtSdkUserInfoHelper.toJson(userInfo));
        }
        data.put("addTimestamp", contact.getAddTimestamp());
        return data;
    }
}

// 2024-04-16 4.5.0
class ExtSdkMessagePinInfoHelper {
    static Map<String, Object> toJson(EMMessagePinInfo info) {
        Map<String, Object> data = new HashMap<>();
        data.put("pinTime", info.pinTime());
        data.put("operatorId", info.operatorId());
        return data;
    }
}

class ExtSdkRecalledMessageInfoHelper {
    static Map<String, Object> toJson(EMRecallMessageInfo info) {
        Map<String, Object> data = new HashMap<>();
        data.put("recalledMessageId", info.getRecallMessageId());
        data.put("recalledBy", info.getRecallBy());
        if (info.getExt() != null) {
            data.put("recalledExt", info.getExt());
        }
        if (info.getRecallMessage() != null) {
            data.put("recalledMessage", ExtSdkMessageHelper.toJson(info.getRecallMessage()));
        }
        if (info.getConversationId() != null) {
            data.put("recalledConvId", info.getConversationId());
        }
        return data;
    }
}

class ExtSdkStreamChunkHelper {
  static Map<String, Object> toJson(EMStreamChunk info) {
    Map<String, Object> data = new HashMap<>();
    data.put("status", InternalConvertHelper.streamChunkToInt(info.getStatus()));
    data.put("errorCode", info.getErrorCode());
    data.put("finishReason", info.getFinishReason());
    data.put("text", info.getText());
    data.put("customType", info.getCustomType());
    return data;
  }
}

class ExtSdkEMMessageTypeHelper {
    static EMMessage.Type toType(String typeStr) {
        EMMessage.Type type = EMMessage.Type.TXT;
        switch (typeStr) {
        case "txt":
            type = EMMessage.Type.TXT;
            break;
        case "loc":
            type = EMMessage.Type.LOCATION;
            break;
        case "cmd":
            type = EMMessage.Type.CMD;
            break;
        case "custom":
            type = EMMessage.Type.CUSTOM;
            break;
        case "file":
            type = EMMessage.Type.FILE;
            break;
        case "img":
            type = EMMessage.Type.IMAGE;
            break;
        case "video":
            type = EMMessage.Type.VIDEO;
            break;
        case "voice":
            type = EMMessage.Type.VOICE;
            break;
        case "combine":
            type = EMMessage.Type.COMBINE;
            break;
        }
        return type;
    }
}

class ExtSdkEMSearchDirectionHelper {
    static EMConversation.EMSearchDirection toDirection(String direction) {
        return direction.equals("up") ? EMConversation.EMSearchDirection.UP : EMConversation.EMSearchDirection.DOWN;
    }
}
