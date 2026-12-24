//
//  ExtSdkMethodType.m
//  im_flutter_sdk
//
//  Created by asterisk on 2022/3/11.
//

#import "ExtSdkMethodTypeObjc.h"

@implementation ExtSdkMethodTypeObjc

+ (int)getEnumValue:(nonnull NSString *)key {
    static NSDictionary *methodMap;
    static dispatch_once_t predicate;
    dispatch_once(&predicate, ^{
      methodMap = @{

          /// EMClientWrapper
          ExtSdkMethodKeyInit : @(ExtSdkMethodKeyInitValue),
          ExtSdkMethodKeyLogin : @(ExtSdkMethodKeyLoginValue),
          ExtSdkMethodKeyLogout : @(ExtSdkMethodKeyLogoutValue),
          ExtSdkMethodKeyChangeAppKey : @(ExtSdkMethodKeyChangeAppKeyValue),
          ExtSdkMethodKeyChangeAppId : @(ExtSdkMethodKeyChangeAppIdValue),
          ExtSdkMethodKeyCompressLogs : @(ExtSdkMethodKeyCompressLogsValue),
          ExtSdkMethodKeyKickDevice : @(ExtSdkMethodKeyKickDeviceValue),
          ExtSdkMethodKeyKickAllDevices : @(ExtSdkMethodKeyKickAllDevicesValue),
          ExtSdkMethodKeyGetLoggedInDevicesFromServer : @(ExtSdkMethodKeyGetLoggedInDevicesFromServerValue),
          ExtSdkMethodKeyGetToken : @(ExtSdkMethodKeyGetTokenValue),
          ExtSdkMethodKeyGetCurrentUser : @(ExtSdkMethodKeyGetCurrentUserValue),
          ExtSdkMethodKeyIsConnected : @(ExtSdkMethodKeyIsConnectedValue),
          ExtSdkMethodKeyGetConnectionState : @(ExtSdkMethodKeyGetConnectionStateValue),
          ExtSdkMethodKeyRenewToken : @(ExtSdkMethodKeyRenewTokenValue),
          ExtSdkMethodKeyBindDeviceToken : @(ExtSdkMethodKeyBindDeviceTokenValue),
          ExtSdkMethodKeyBindPushKitToken : @(ExtSdkMethodKeyBindPushKitTokenValue),
          ExtSdkMethodKeyUnbindPushKitToken : @(ExtSdkMethodKeyUnbindPushKitTokenValue),

          /// EMClientDelegate
          ExtSdkMethodKeyOnConnected : @(ExtSdkMethodKeyOnConnectedValue),
          ExtSdkMethodKeyOnDisconnected : @(ExtSdkMethodKeyOnDisconnectedValue),
          ExtSdkMethodKeyOnMultiDeviceEvent : @(ExtSdkMethodKeyOnMultiDeviceEventValue),
          ExtSdkMethodKeySendDataToFlutter : @(ExtSdkMethodKeySendDataToFlutterValue),
          ExtSdkMethodKeyOnTokenWillExpire : @(ExtSdkMethodKeyOnTokenWillExpireValue),
          ExtSdkMethodKeyOnTokenDidExpire : @(ExtSdkMethodKeyOnTokenDidExpireValue),

          /// EMContactManagerWrapper
          ExtSdkMethodKeyAddContact : @(ExtSdkMethodKeyAddContactValue),
          ExtSdkMethodKeyDeleteContact : @(ExtSdkMethodKeyDeleteContactValue),
          ExtSdkMethodKeyGetAllContactsFromDB : @(ExtSdkMethodKeyGetAllContactsFromDBValue),
          ExtSdkMethodKeyAddUserToBlockList : @(ExtSdkMethodKeyAddUserToBlockListValue),
          ExtSdkMethodKeyRemoveUserFromBlockList : @(ExtSdkMethodKeyRemoveUserFromBlockListValue),
          ExtSdkMethodKeyGetBlockListFromServer : @(ExtSdkMethodKeyGetBlockListFromServerValue),
          ExtSdkMethodKeyGetBlockListFromDB : @(ExtSdkMethodKeyGetBlockListFromDBValue),
          ExtSdkMethodKeyAcceptInvitation : @(ExtSdkMethodKeyAcceptInvitationValue),
          ExtSdkMethodKeyDeclineInvitation : @(ExtSdkMethodKeyDeclineInvitationValue),
          ExtSdkMethodKeyGetSelfIdsOnOtherPlatform : @(ExtSdkMethodKeyGetSelfIdsOnOtherPlatformValue),

          /// EMContactDelegate
          ExtSdkMethodKeyOnContactChanged : @(ExtSdkMethodKeyOnContactChangedValue),

          /// EMChatManagerWrapper
          ExtSdkMethodKeySendMessage : @(ExtSdkMethodKeySendMessageValue),
          ExtSdkMethodKeyResendMessage : @(ExtSdkMethodKeyResendMessageValue),
          ExtSdkMethodKeyRecallMessage : @(ExtSdkMethodKeyRecallMessageValue),
          ExtSdkMethodKeyGetConversation : @(ExtSdkMethodKeyGetConversationValue),
          ExtSdkMethodKeyGetUnreadMessageCount : @(ExtSdkMethodKeyGetUnreadMessageCountValue),
          ExtSdkMethodKeyUpdateChatMessage : @(ExtSdkMethodKeyUpdateChatMessageValue),
          ExtSdkMethodKeyDownloadAttachment : @(ExtSdkMethodKeyDownloadAttachmentValue),
          ExtSdkMethodKeyDownloadThumbnail : @(ExtSdkMethodKeyDownloadThumbnailValue),
          ExtSdkMethodKeyDownloadAttachmentInCombine : @(ExtSdkMethodKeyDownloadAttachmentInCombineValue),
          ExtSdkMethodKeyDownloadThumbnailInCombine : @(ExtSdkMethodKeyDownloadThumbnailInCombineValue),
          ExtSdkMethodKeyImportMessages : @(ExtSdkMethodKeyImportMessagesValue),
          ExtSdkMethodKeyLoadAllConversations : @(ExtSdkMethodKeyLoadAllConversationsValue),
          ExtSdkMethodKeyGetConversationsFromDB : @(ExtSdkMethodKeyGetConversationsFromDBValue),

          ExtSdkMethodKeyDeleteConversation : @(ExtSdkMethodKeyDeleteConversationValue),
          ExtSdkMethodKeyDeleteConversations : @(ExtSdkMethodKeyDeleteConversationsValue),
          // ExtSdkMethodKeySetVoiceMessageListened: @(ExtSdkMethodKeySetVoiceMessageListenedValue), // deprecated
          // ExtSdkMethodKeyUpdateParticipant: @(ExtSdkMethodKeyUpdateParticipantValue), // deprecated
          ExtSdkMethodKeySearchChatMsgFromDB : @(ExtSdkMethodKeySearchChatMsgFromDBValue),
          ExtSdkMethodKeyGetMessage : @(ExtSdkMethodKeyGetMessageValue),
          ExtSdkMethodKeydeleteRemoteConversation : @(ExtSdkMethodKeydeleteRemoteConversationValue),
          ExtSdkMethodKeyDeleteMessagesBeforeTimestamp : @(ExtSdkMethodKeyDeleteMessagesBeforeTimestampValue),

          ExtSdkMethodKeyTranslateMessage : @(ExtSdkMethodKeyTranslateMessageValue),
          ExtSdkMethodKeyFetchSupportedLanguages : @(ExtSdkMethodKeyFetchSupportedLanguagesValue),

          ExtSdkMethodKeyChatAddReaction : @(ExtSdkMethodKeyChatAddReactionValue),
          ExtSdkMethodKeyChatRemoveReaction : @(ExtSdkMethodKeyChatRemoveReactionValue),
          ExtSdkMethodKeyChatFetchReactionList : @(ExtSdkMethodKeyChatFetchReactionListValue),
          ExtSdkMethodKeyChatFetchReactionDetail : @(ExtSdkMethodKeyChatFetchReactionDetailValue),

          /// 5.3.0 Reaction V2
          ExtSdkMethodKeyChatAddReactionV2 : @(ExtSdkMethodKeyChatAddReactionV2Value),
          ExtSdkMethodKeyChatUpdateReactionV2 : @(ExtSdkMethodKeyChatUpdateReactionV2Value),
          ExtSdkMethodKeyChatRemoveReactionV2 : @(ExtSdkMethodKeyChatRemoveReactionV2Value),
          ExtSdkMethodKeyChatGetReactionListV2 : @(ExtSdkMethodKeyChatGetReactionListV2Value),
          ExtSdkMethodKeyChatGetReactionLatestUsersV2 : @(ExtSdkMethodKeyChatGetReactionLatestUsersV2Value),
          ExtSdkMethodKeyChatGetReactionDetailV2 : @(ExtSdkMethodKeyChatGetReactionDetailV2Value),
          ExtSdkMethodKeyChatGetLocalReactionSummaryV2 : @(ExtSdkMethodKeyChatGetLocalReactionSummaryV2Value),
          ExtSdkMethodKeyChatGetLocalOwnReactionsV2 : @(ExtSdkMethodKeyChatGetLocalOwnReactionsV2Value),
          ExtSdkMethodKeyChatGetOwnReactionStateV2 : @(ExtSdkMethodKeyChatGetOwnReactionStateV2Value),

          ExtSdkMethodKeyRemoveMessagesFromServerWithMsgIds : @(ExtSdkMethodKeyRemoveMessagesFromServerWithMsgIdsValue),
          ExtSdkMethodKeyRemoveMessagesFromServerWithTs : @(ExtSdkMethodKeyRemoveMessagesFromServerWithTsValue),

          /// EMChatManagerDelegate
          ExtSdkMethodKeyOnMessagesReceived : @(ExtSdkMethodKeyOnMessagesReceivedValue),
          ExtSdkMethodKeyOnCmdMessagesReceived : @(ExtSdkMethodKeyOnCmdMessagesReceivedValue),
          ExtSdkMethodKeyOnMessagesDelivered : @(ExtSdkMethodKeyOnMessagesDeliveredValue),

          ExtSdkMethodKeyOnConversationUpdate : @(ExtSdkMethodKeyOnConversationUpdateValue),

          ExtSdkMethodKeyChatOnMessageReactionDidChange : @(ExtSdkMethodKeyChatOnMessageReactionDidChangeValue),
          ExtSdkMethodKeyChatOnReactionChangedV2 : @(ExtSdkMethodKeyChatOnReactionChangedV2Value),

          /// EMMessageListener
          ExtSdkMethodKeyOnMessageProgressUpdate : @(ExtSdkMethodKeyOnMessageProgressUpdateValue),
          ExtSdkMethodKeyOnMessageSuccess : @(ExtSdkMethodKeyOnMessageSuccessValue),
          ExtSdkMethodKeyOnMessageError : @(ExtSdkMethodKeyOnMessageErrorValue),

          /// EMConversationWrapper

          ExtSdkMethodKeyGetUnreadMsgCount : @(ExtSdkMethodKeyGetUnreadMsgCountValue),
          ExtSdkMethodKeySyncConversationExt : @(ExtSdkMethodKeySyncConversationExtValue),
          ExtSdkMethodKeyRemoveMsg : @(ExtSdkMethodKeyRemoveMsgValue),
          ExtSdkMethodKeyGetLatestMsg : @(ExtSdkMethodKeyGetLatestMsgValue),
          ExtSdkMethodKeyGetLatestMsgFromOthers : @(ExtSdkMethodKeyGetLatestMsgFromOthersValue),
          ExtSdkMethodKeyClearAllMsg : @(ExtSdkMethodKeyClearAllMsgValue),
          ExtSdkMethodKeyInsertMsg : @(ExtSdkMethodKeyInsertMsgValue),
          ExtSdkMethodKeyUpdateConversationMsg : @(ExtSdkMethodKeyUpdateConversationMsgValue),

          ExtSdkMethodKeyLoadMsgWithStartId : @(ExtSdkMethodKeyLoadMsgWithStartIdValue),
          ExtSdkMethodKeyLoadMsgWithKeywords : @(ExtSdkMethodKeyLoadMsgWithKeywordsValue),
          ExtSdkMethodKeyLoadMsgWithMsgType : @(ExtSdkMethodKeyLoadMsgWithMsgTypeValue),
          ExtSdkMethodKeyLoadMsgWithTime : @(ExtSdkMethodKeyLoadMsgWithTimeValue),

          ExtSdkMethodKeyChatGetReactionList : @(ExtSdkMethodKeyChatGetReactionListValue),

          /// EMChatroomManagerWrapper

          ExtSdkMethodKeyJoinChatRoom : @(ExtSdkMethodKeyJoinChatRoomValue),
          ExtSdkMethodKeyLeaveChatRoom : @(ExtSdkMethodKeyLeaveChatRoomValue),
          ExtSdkMethodKeyGetChatroomsFromServer : @(ExtSdkMethodKeyGetChatroomsFromServerValue),
          ExtSdkMethodKeyFetchChatRoomFromServer : @(ExtSdkMethodKeyFetchChatRoomFromServerValue),
          ExtSdkMethodKeyGetChatRoom : @(ExtSdkMethodKeyGetChatRoomValue),
          ExtSdkMethodKeyChatRoomUpdateSubject : @(ExtSdkMethodKeyChatRoomUpdateSubjectValue),
          ExtSdkMethodKeyChatRoomUpdateDescription : @(ExtSdkMethodKeyChatRoomUpdateDescriptionValue),
          ExtSdkMethodKeyGetChatroomMemberListFromServer : @(ExtSdkMethodKeyGetChatroomMemberListFromServerValue),
          ExtSdkMethodKeyChatRoomMuteMembers : @(ExtSdkMethodKeyChatRoomMuteMembersValue),
          ExtSdkMethodKeyChatRoomUnmuteMembers : @(ExtSdkMethodKeyChatRoomUnmuteMembersValue),
          ExtSdkMethodKeyChangeChatRoomOwner : @(ExtSdkMethodKeyChangeChatRoomOwnerValue),
          ExtSdkMethodKeyChatRoomAddAdmin : @(ExtSdkMethodKeyChatRoomAddAdminValue),
          ExtSdkMethodKeyChatRoomRemoveAdmin : @(ExtSdkMethodKeyChatRoomRemoveAdminValue),
          ExtSdkMethodKeyGetChatroomMuteListFromServer : @(ExtSdkMethodKeyGetChatroomMuteListFromServerValue),
          ExtSdkMethodKeyFetchChatRoomMuteListFromServer :
              @(ExtSdkMethodKeyFetchChatRoomMuteListFromServerValue),
          ExtSdkMethodKeyChatRoomRemoveMembers : @(ExtSdkMethodKeyChatRoomRemoveMembersValue),
          ExtSdkMethodKeyChatRoomBlockMembers : @(ExtSdkMethodKeyChatRoomBlockMembersValue),
          ExtSdkMethodKeyChatRoomUnblockMembers : @(ExtSdkMethodKeyChatRoomUnblockMembersValue),
          ExtSdkMethodKeyFetchChatroomBlockListFromServer : @(ExtSdkMethodKeyFetchChatroomBlockListFromServerValue),
          ExtSdkMethodKeyUpdateChatRoomAnnouncement : @(ExtSdkMethodKeyUpdateChatRoomAnnouncementValue),
          ExtSdkMethodKeyFetchChatroomAnnouncement : @(ExtSdkMethodKeyFetchChatroomAnnouncementValue),

          ExtSdkMethodKeyAddMembersToChatRoomWhiteList : @(ExtSdkMethodKeyAddMembersToChatRoomWhiteListValue),
          ExtSdkMethodKeyRemoveMembersFromChatRoomWhiteList : @(ExtSdkMethodKeyRemoveMembersFromChatRoomWhiteListValue),
          ExtSdkMethodKeyFetchChatRoomWhiteListFromServer : @(ExtSdkMethodKeyFetchChatRoomWhiteListFromServerValue),
          ExtSdkMethodKeyIsMemberInChatRoomWhiteListFromServer :
              @(ExtSdkMethodKeyIsMemberInChatRoomWhiteListFromServerValue),

          ExtSdkMethodKeyMuteAllChatRoomMembers : @(ExtSdkMethodKeyMuteAllChatRoomMembersValue),
          ExtSdkMethodKeyUnMuteAllChatRoomMembers : @(ExtSdkMethodKeyUnMuteAllChatRoomMembersValue),

          ExtSdkMethodKeyfetchChatRoomAttributes : @(ExtSdkMethodKeyfetchChatRoomAttributesValue),
          ExtSdkMethodKeysetChatRoomAttributes : @(ExtSdkMethodKeysetChatRoomAttributesValue),
          ExtSdkMethodKeyremoveChatRoomAttributes : @(ExtSdkMethodKeyremoveChatRoomAttributesValue),

          ExtSdkMethodKeyChatroomChanged : @(ExtSdkMethodKeyChatroomChangedValue),

          /// EMGroupManagerWrapper

          ExtSdkMethodKeyGetGroupWithId : @(ExtSdkMethodKeyGetGroupWithIdValue),
          ExtSdkMethodKeyGetJoinedGroups : @(ExtSdkMethodKeyGetJoinedGroupsValue),
          ExtSdkMethodKeyCreateGroup : @(ExtSdkMethodKeyCreateGroupValue),
          ExtSdkMethodKeyGetGroupSpecificationFromServer : @(ExtSdkMethodKeyGetGroupSpecificationFromServerValue),
          ExtSdkMethodKeyGetGroupMemberListFromServer : @(ExtSdkMethodKeyGetGroupMemberListFromServerValue),
          ExtSdkMethodKeyGetGroupBlockListFromServer : @(ExtSdkMethodKeyGetGroupBlockListFromServerValue),
          ExtSdkMethodKeyGetGroupMuteListFromServer : @(ExtSdkMethodKeyGetGroupMuteListFromServerValue),
          ExtSdkMethodKeyGetGroupWhiteListFromServer : @(ExtSdkMethodKeyGetGroupWhiteListFromServerValue),
          ExtSdkMethodKeyIsMemberInWhiteListFromServer : @(ExtSdkMethodKeyIsMemberInWhiteListFromServerValue),
          ExtSdkMethodKeyGetGroupFileListFromServer : @(ExtSdkMethodKeyGetGroupFileListFromServerValue),
          ExtSdkMethodKeyGetGroupAnnouncementFromServer : @(ExtSdkMethodKeyGetGroupAnnouncementFromServerValue),
          ExtSdkMethodKeyAddMembers : @(ExtSdkMethodKeyAddMembersValue),
          ExtSdkMethodKeyInviterUser : @(ExtSdkMethodKeyInviterUserValue),
          ExtSdkMethodKeyRemoveMembers : @(ExtSdkMethodKeyRemoveMembersValue),
          ExtSdkMethodKeyBlockMembers : @(ExtSdkMethodKeyBlockMembersValue),
          ExtSdkMethodKeyUnblockMembers : @(ExtSdkMethodKeyUnblockMembersValue),
          ExtSdkMethodKeyUpdateGroupSubject : @(ExtSdkMethodKeyUpdateGroupSubjectValue),
          ExtSdkMethodKeyUpdateDescription : @(ExtSdkMethodKeyUpdateDescriptionValue),
          ExtSdkMethodKeyLeaveGroup : @(ExtSdkMethodKeyLeaveGroupValue),
          ExtSdkMethodKeyDestroyGroup : @(ExtSdkMethodKeyDestroyGroupValue),
          ExtSdkMethodKeyBlockGroup : @(ExtSdkMethodKeyBlockGroupValue),
          ExtSdkMethodKeyUnblockGroup : @(ExtSdkMethodKeyUnblockGroupValue),
          ExtSdkMethodKeyUpdateGroupOwner : @(ExtSdkMethodKeyUpdateGroupOwnerValue),
          ExtSdkMethodKeyAddAdmin : @(ExtSdkMethodKeyAddAdminValue),
          ExtSdkMethodKeyRemoveAdmin : @(ExtSdkMethodKeyRemoveAdminValue),
          ExtSdkMethodKeyMuteMembers : @(ExtSdkMethodKeyMuteMembersValue),
          ExtSdkMethodKeyUnMuteMembers : @(ExtSdkMethodKeyUnMuteMembersValue),
          ExtSdkMethodKeyMuteAllMembers : @(ExtSdkMethodKeyMuteAllMembersValue),
          ExtSdkMethodKeyUnMuteAllMembers : @(ExtSdkMethodKeyUnMuteAllMembersValue),
          ExtSdkMethodKeyAddWhiteList : @(ExtSdkMethodKeyAddWhiteListValue),
          ExtSdkMethodKeyRemoveWhiteList : @(ExtSdkMethodKeyRemoveWhiteListValue),
          ExtSdkMethodKeyUploadGroupSharedFile : @(ExtSdkMethodKeyUploadGroupSharedFileValue),
          ExtSdkMethodKeyDownloadGroupSharedFile : @(ExtSdkMethodKeyDownloadGroupSharedFileValue),
          ExtSdkMethodKeyRemoveGroupSharedFile : @(ExtSdkMethodKeyRemoveGroupSharedFileValue),
          ExtSdkMethodKeyUpdateGroupAnnouncement : @(ExtSdkMethodKeyUpdateGroupAnnouncementValue),
          ExtSdkMethodKeyUpdateGroupExt : @(ExtSdkMethodKeyUpdateGroupExtValue),
          ExtSdkMethodKeyJoinPublicGroup : @(ExtSdkMethodKeyJoinPublicGroupValue),
          ExtSdkMethodKeyRequestToJoinPublicGroup : @(ExtSdkMethodKeyRequestToJoinPublicGroupValue),
          ExtSdkMethodKeyAcceptJoinApplication : @(ExtSdkMethodKeyAcceptJoinApplicationValue),
          ExtSdkMethodKeyDeclineJoinApplication : @(ExtSdkMethodKeyDeclineJoinApplicationValue),
          ExtSdkMethodKeyAcceptInvitationFromGroup : @(ExtSdkMethodKeyAcceptInvitationFromGroupValue),
          ExtSdkMethodKeyDeclineInvitationFromGroup : @(ExtSdkMethodKeyDeclineInvitationFromGroupValue),
          ExtSdkMethodKeyUpdateGroupNamecard : @(ExtSdkMethodKeyUpdateGroupNamecardValue),
          ExtSdkMethodKeyGetGroupNamecard : @(ExtSdkMethodKeyGetGroupNamecardValue),

          ExtSdkMethodKeyOnGroupChanged : @(ExtSdkMethodKeyOnGroupChangedValue),

          /// EMPushManagerWrapper
          ExtSdkMethodKeyGetImPushConfigFromServer : @(ExtSdkMethodKeyGetImPushConfigFromServerValue),
          ExtSdkMethodKeyUpdatePushNickname : @(ExtSdkMethodKeyUpdatePushNicknameValue),

          ExtSdkMethodKeyUpdateImPushStyle : @(ExtSdkMethodKeyUpdateImPushStyleValue),

          ExtSdkMethodKeySetConversationSilentMode : @(ExtSdkMethodKeySetConversationSilentModeValue),
          ExtSdkMethodKeyRemoveConversationSilentMode : @(ExtSdkMethodKeyRemoveConversationSilentModeValue),
          ExtSdkMethodKeyFetchConversationSilentMode : @(ExtSdkMethodKeyFetchConversationSilentModeValue),
          ExtSdkMethodKeySetSilentModeForAll : @(ExtSdkMethodKeySetSilentModeForAllValue),
          ExtSdkMethodKeyFetchSilentModeForAll : @(ExtSdkMethodKeyFetchSilentModeForAllValue),
          ExtSdkMethodKeyFetchSilentModeForConversations : @(ExtSdkMethodKeyFetchSilentModeForConversationsValue),
          ExtSdkMethodKeySetPreferredNotificationLanguage : @(ExtSdkMethodKeySetPreferredNotificationLanguageValue),
          ExtSdkMethodKeyFetchPreferredNotificationLanguage : @(ExtSdkMethodKeyFetchPreferredNotificationLanguageValue),

          /// EMUserInfoManagerWrapper
          ExtSdkMethodKeyUpdateOwnUserInfo : @(ExtSdkMethodKeyUpdateOwnUserInfoValue),
          ExtSdkMethodKeyFetchUserInfoById : @(ExtSdkMethodKeyFetchUserInfoByIdValue),
          ExtSdkMethodKeyGetLocalUserInfoByIds : @(ExtSdkMethodKeyGetLocalUserInfoByIdsValue),
          ExtSdkMethodKeySubscribeUsersInfo : @(ExtSdkMethodKeySubscribeUsersInfoValue),
          ExtSdkMethodKeyUnsubscribeUsersInfo : @(ExtSdkMethodKeyUnsubscribeUsersInfoValue),
          ExtSdkMethodKeyFetchSubscribedUsers : @(ExtSdkMethodKeyFetchSubscribedUsersValue),

          ExtSdkMethodKeyOnUserInfoChanged : @(ExtSdkMethodKeyOnUserInfoChangedValue),

          /// EMPresenceManagerWrapper
          ExtSdkMethodKeyPublishPresenceWithDescription : @(ExtSdkMethodKeyPublishPresenceWithDescriptionValue),
          ExtSdkMethodKeyPresenceSubscribe : @(ExtSdkMethodKeyPresenceSubscribeValue),
          ExtSdkMethodKeyPresenceUnsubscribe : @(ExtSdkMethodKeyPresenceUnsubscribeValue),
          ExtSdkMethodKeyFetchSubscribedMembersWithPageNum : @(ExtSdkMethodKeyFetchSubscribedMembersWithPageNumValue),
          ExtSdkMethodKeyFetchPresenceStatus : @(ExtSdkMethodKeyFetchPresenceStatusValue),

          ExtSdkMethodKeyOnPresenceStatusChanged : @(ExtSdkMethodKeyOnPresenceStatusChangedValue),

          ExtSdkMethodKeyChatFetchChatThreadDetail : @(ExtSdkMethodKeyChatFetchChatThreadDetailValue),
          ExtSdkMethodKeyChatFetchJoinedChatThreads : @(ExtSdkMethodKeyChatFetchJoinedChatThreadsValue),
          ExtSdkMethodKeyChatFetchChatThreadsWithParentId : @(ExtSdkMethodKeyChatFetchChatThreadsWithParentIdValue),
          ExtSdkMethodKeyChatFetchJoinedChatThreadsWithParentId :
              @(ExtSdkMethodKeyChatFetchJoinedChatThreadsWithParentIdValue),
          ExtSdkMethodKeyChatFetchChatThreadMember : @(ExtSdkMethodKeyChatFetchChatThreadMemberValue),
          ExtSdkMethodKeyChatFetchLastMessageWithChatThreads :
              @(ExtSdkMethodKeyChatFetchLastMessageWithChatThreadsValue),
          ExtSdkMethodKeyChatRemoveMemberFromChatThread : @(ExtSdkMethodKeyChatRemoveMemberFromChatThreadValue),
          ExtSdkMethodKeyChatUpdateChatThreadSubject : @(ExtSdkMethodKeyChatUpdateChatThreadSubjectValue),
          ExtSdkMethodKeyChatCreateChatThread : @(ExtSdkMethodKeyChatCreateChatThreadValue),
          ExtSdkMethodKeyChatJoinChatThread : @(ExtSdkMethodKeyChatJoinChatThreadValue),
          ExtSdkMethodKeyChatLeaveChatThread : @(ExtSdkMethodKeyChatLeaveChatThreadValue),
          ExtSdkMethodKeyChatDestroyChatThread : @(ExtSdkMethodKeyChatDestroyChatThreadValue),
          ExtSdkMethodKeyChatGetMessageThread : @(ExtSdkMethodKeyChatGetMessageThreadValue),
          ExtSdkMethodKeyChatGetThreadConversation : @(ExtSdkMethodKeyChatGetThreadConversationValue),

          /// EMThreadManagerDelegate
          ExtSdkMethodKeyChatOnChatThreadCreated : @(ExtSdkMethodKeyChatOnChatThreadCreatedValue),
          ExtSdkMethodKeyChatOnChatThreadUpdated : @(ExtSdkMethodKeyChatOnChatThreadUpdatedValue),
          ExtSdkMethodKeyChatOnChatThreadDestroyed : @(ExtSdkMethodKeyChatOnChatThreadDestroyedValue),
          ExtSdkMethodKeyChatOnChatThreadUserRemoved : @(ExtSdkMethodKeyChatOnChatThreadUserRemovedValue),

          ExtSdkMethodKeyfetchHistoryMessagesByOptions : @(ExtSdkMethodKeyfetchHistoryMessagesByOptionsValue),
          ExtSdkMethodKeydeleteMessagesWithTs : @(ExtSdkMethodKeydeleteMessagesWithTsValue),
          ExtSdkMethodKeysetMemberAttributesFromGroup : @(ExtSdkMethodKeysetMemberAttributesFromGroupValue),
          ExtSdkMethodKeyfetchMemberAttributesFromGroup : @(ExtSdkMethodKeyfetchMemberAttributesFromGroupValue),
          ExtSdkMethodKeyfetchMembersAttributesFromGroup : @(ExtSdkMethodKeyfetchMembersAttributesFromGroupValue),

          ExtSdkMethodKeyPinConversation : @(ExtSdkMethodKeyPinConversationValue),
          ExtSdkMethodKeyDownloadAndParseCombineMessage : @(ExtSdkMethodKeyDownloadAndParseCombineMessageValue),
          ExtSdkMethodKeyVoiceMessageToText : @(ExtSdkMethodKeyVoiceMessageToTextValue),
          ExtSdkMethodKeyVoiceFileToText : @(ExtSdkMethodKeyVoiceFileToTextValue),
          ExtSdkMethodKeyDownloadBigImage : @(ExtSdkMethodKeyDownloadBigImageValue),
          ExtSdkMethodKeyOnMessageContentChanged : @(ExtSdkMethodKeyOnMessageContentChangedValue),
          ExtSdkMethodKeySetPushTemplate : @(ExtSdkMethodKeySetPushTemplateValue),
          ExtSdkMethodKeyGetPushTemplate : @(ExtSdkMethodKeyGetPushTemplateValue),

          ExtSdkMethodKeyOnMultiDeviceEventContact : @(ExtSdkMethodKeyOnMultiDeviceEventContactValue),
          ExtSdkMethodKeyOnMultiDeviceEventGroup : @(ExtSdkMethodKeyOnMultiDeviceEventGroupValue),
          ExtSdkMethodKeyOnMultiDeviceEventThread : @(ExtSdkMethodKeyOnMultiDeviceEventThreadValue),
          ExtSdkMethodKeyOnMultiDeviceEventRemoveMessage : @(ExtSdkMethodKeyOnMultiDeviceEventRemoveMessageValue),
          ExtSdkMethodKeyOnMultiDeviceEventConversation : @(ExtSdkMethodKeyOnMultiDeviceEventConversationValue),
          ExtSdkMethodKeyOnOfflineMessageSyncStart : @(ExtSdkMethodKeyOnOfflineMessageSyncStartValue),
          ExtSdkMethodKeyOnOfflineMessageSyncFinish : @(ExtSdkMethodKeyOnOfflineMessageSyncFinishValue),

          ExtSdkMethodKeyGetMsgCount : @(ExtSdkMethodKeyGetMsgCountValue),

          ExtSdkMethodKeygetAllContacts : @(ExtSdkMethodKeygetAllContactsValue),
          ExtSdkMethodKeysetContactRemark : @(ExtSdkMethodKeysetContactRemarkValue),
          ExtSdkMethodKeygetContact : @(ExtSdkMethodKeygetContactValue),
          ExtSdkMethodKeyfetchJoinedGroupCount : @(ExtSdkMethodKeyfetchJoinedGroupCountValue),

          ExtSdkMethodKeygetPinInfo : @(ExtSdkMethodKeygetPinInfoValue),
          ExtSdkMethodKeypinnedMessages : @(ExtSdkMethodKeypinnedMessagesValue),
          ExtSdkMethodKeyonMessagePinChanged : @(ExtSdkMethodKeyonMessagePinChangedValue),
          ExtSdkMethodKeyaddRemoteAndLocalConversationsMark : @(ExtSdkMethodKeyaddRemoteAndLocalConversationsMarkValue),
          ExtSdkMethodKeydeleteRemoteAndLocalConversationsMark :
              @(ExtSdkMethodKeydeleteRemoteAndLocalConversationsMarkValue),
          ExtSdkMethodKeydeleteAllMessageAndConversation : @(ExtSdkMethodKeydeleteAllMessageAndConversationValue),
          ExtSdkMethodKeyfetchPinnedMessages : @(ExtSdkMethodKeyfetchPinnedMessagesValue),
          ExtSdkMethodKeypinMessage : @(ExtSdkMethodKeypinMessageValue),
          ExtSdkMethodKeyunpinMessage : @(ExtSdkMethodKeyunpinMessageValue),

          ExtSdkMethodKeyOnMessagesRecalledInfo : @(ExtSdkMethodKeyOnMessagesRecalledInfoValue),

          ExtSdkMethodKeysearchMessages : @(ExtSdkMethodKeysearchMessagesValue),
          ExtSdkMethodKeysearchMessagesInConversation : @(ExtSdkMethodKeysearchMessagesInConversationValue),
          ExtSdkMethodKeyremoveMessagesWithTimestamp : @(ExtSdkMethodKeyremoveMessagesWithTimestampValue),
          ExtSdkMethodKeygetMessageCountWithTimestamp : @(ExtSdkMethodKeygetMessageCountWithTimestampValue),

          ExtSdkMethodKeygetMessageCount : @(ExtSdkMethodKeygetMessageCountValue),

          ExtSdkMethodKeyfetchMemberInfoListFromServer : @(ExtSdkMethodKeyfetchMemberInfoListFromServerValue),
          ExtSdkMethodKeyupdateGroupAvatar : @(ExtSdkMethodKeyupdateGroupAvatarValue),
          ExtSdkMethodKeygetMessagesWithIds : @(ExtSdkMethodKeygetMessagesWithIdsValue),
          ExtSdkMethodKeygetConvsMsgsWithKeyword : @(ExtSdkMethodKeygetConvsMsgsWithKeywordValue),
          ExtSdkMethodKeymodifyMsgBody : @(ExtSdkMethodKeymodifyMsgBodyValue),

          ExtSdkMethodKeyIsMemberInChatRoomMuteListFromServer : @(ExtSdkMethodKeyIsMemberInChatRoomMuteListFromServerValue),

          ExtSdkMethodKeygetRTCTokenInfoWithChannelName : @(ExtSdkMethodKeygetRTCTokenInfoWithChannelNameValue),
          ExtSdkMethodKeygetUserIdsWithRTCUids : @(ExtSdkMethodKeygetUserIdsWithRTCUidsValue),

          ExtSdkMethodKeySearchMessagesFromServer : @(ExtSdkMethodKeySearchMessagesFromServerValue),

          ExtSdkMethodKeyOnStreamMessagesReceived : @(ExtSdkMethodKeyOnStreamMessagesReceivedValue),

          /// 2026-09-15 5.0.0
          ExtSdkMethodKeysendMessageReadReceipts : @(ExtSdkMethodKeysendMessageReadReceiptsValue),
          ExtSdkMethodKeyclearConversationUnreadMessageCount :
              @(ExtSdkMethodKeyclearConversationUnreadMessageCountValue),
          ExtSdkMethodKeyclearAllConversationUnreadMessageCount :
              @(ExtSdkMethodKeyclearAllConversationUnreadMessageCountValue),
          ExtSdkMethodKeygetGroupMessageReadReceipts : @(ExtSdkMethodKeygetGroupMessageReadReceiptsValue),
          ExtSdkMethodKeyfetchGroupMessageReadReceipts : @(ExtSdkMethodKeyfetchGroupMessageReadReceiptsValue),
          ExtSdkMethodKeyupdateGroupConfigs : @(ExtSdkMethodKeyupdateGroupConfigsValue),
          ExtSdkMethodKeyOnDataSyncStart : @(ExtSdkMethodKeyOnDataSyncStartValue),
          ExtSdkMethodKeyOnDataSyncFinish : @(ExtSdkMethodKeyOnDataSyncFinishValue),
          ExtSdkMethodKeyOnDatabaseOpened : @(ExtSdkMethodKeyOnDatabaseOpenedValue),
          ExtSdkMethodKeyOnMessageReadReceipts : @(ExtSdkMethodKeyOnMessageReadReceiptsValue),
      };
    });
    if (nil != key) {
        NSNumber *value = [methodMap valueForKey:key];
        if (nil != value) {
            return [value intValue];
        }
    }
    // Unknown method names fall through to the dispatch default branch, which
    // answers EMErrorOperationUnsupported (111) instead of crashing the app.
    return -1;
}
//
//- (int)getValue {
//    return 0;
//}
//
//- (void)test {
//    switch ([ExtSdkMethodType getEnumValue:(ExtSdkMethodKeyGetJoinedGroups)]) {
//        case 1:
//
//            break;
//        case 2:
//
//            break;
//        case ExtSdkMethodKeyGetJoinedGroupsValue:
//
//            break;
//        default:
//            break;
//    }
//}

@end
