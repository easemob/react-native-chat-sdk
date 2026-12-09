import { ChatClient } from 'react-native-chat-sdk';
import { addLog } from '../../log/log_store';
import type { ApiEntry } from '../api_entry';
import { waitForRoomAttributesUpdated } from '../../tools/room_attributes';

function requireRoomId(value: unknown): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error('Configure a disposable room ID before running this case');
  }
  return value;
}

export const roomApis: ApiEntry[] = [
  {
    name: 'ChatRoomManager.fetchPublicChatRoomsFromServer',
    group: 'ChatRoomManager',
    description: '从服务器分页获取公开聊天室列表。',
    paramsTemplate: JSON.stringify({ pageNum: 1, pageSize: 20 }, null, 2),
    invoke: async (params) => {
      return ChatClient.getInstance().roomManager.fetchPublicChatRoomsFromServer(
        Number(params.pageNum),
        Number(params.pageSize)
      );
    },
  },
  {
    name: 'ChatRoomManager.joinChatRoomEx',
    group: 'ChatRoomManager',
    description: 'Join the specified chat room without leaving other rooms.',
    paramsTemplate: JSON.stringify({ roomId: 'ID' }, null, 2),
    invoke: async (params) =>
      ChatClient.getInstance().roomManager.joinChatRoomEx({
        roomId: requireRoomId(params.roomId),
        exitOtherRoom: false,
      }),
  },
  {
    name: 'ChatRoomManager.leaveChatRoom',
    group: 'ChatRoomManager',
    description: 'Leave the specified chat room.',
    paramsTemplate: JSON.stringify({ roomId: 'ID' }, null, 2),
    invoke: async (params) =>
      ChatClient.getInstance().roomManager.leaveChatRoom(
        requireRoomId(params.roomId)
      ),
  },
  {
    name: 'ChatRoomManager.waitForAttributesUpdated',
    group: 'ChatRoomManager',
    description: 'Wait for a real attribute update in a disposable room.',
    paramsTemplate: JSON.stringify({ roomId: 'ID' }, null, 2),
    invoke: async (params) => {
      const client = ChatClient.getInstance();
      const roomId = requireRoomId(params.roomId);
      const event = await waitForRoomAttributesUpdated(
        client.roomManager,
        roomId,
        () => addLog('room.attributes.listener.ready', { roomId }),
        60000
      );
      return {
        ...event,
        attributes: Object.fromEntries(event.attributes),
        attributeCount: event.attributes.size,
        hasOperator: typeof event.from === 'string' && event.from.length > 0,
      };
    },
  },
  {
    name: 'ChatRoomManager.muteChatRoomMembers',
    group: 'ChatRoomManager',
    description:
      'Mute members in the specified room for durationMs milliseconds.',
    paramsTemplate: JSON.stringify(
      { roomId: 'ID', members: ['USER_ID'], durationMs: 600000 },
      null,
      2
    ),
    invoke: async (params) =>
      ChatClient.getInstance().roomManager.muteChatRoomMembers(
        requireRoomId(params.roomId),
        params.members,
        Number(params.durationMs)
      ),
  },
  {
    name: 'ChatRoomManager.fetchChatRoomMuteListFromServer',
    group: 'ChatRoomManager',
    description: 'Fetch muted members and their expiration timestamps.',
    paramsTemplate: JSON.stringify(
      { roomId: 'ID', pageNum: 1, pageSize: 25 },
      null,
      2
    ),
    invoke: async (params) => {
      const muteList =
        await ChatClient.getInstance().roomManager.fetchChatRoomMuteListFromServer(
          requireRoomId(params.roomId),
          params.pageNum == null ? undefined : Number(params.pageNum),
          params.pageSize == null ? undefined : Number(params.pageSize)
        );
      const expiration = muteList.get(params.memberId);
      return {
        entries: [...muteList],
        hasFutureExpiration:
          typeof expiration === 'number' &&
          Number.isSafeInteger(expiration) &&
          expiration > Date.now(),
      };
    },
  },
  {
    name: 'ChatRoomManager.unMuteChatRoomMembers',
    group: 'ChatRoomManager',
    description: 'Unmute members in the specified room.',
    paramsTemplate: JSON.stringify(
      { roomId: 'ID', members: ['USER_ID'] },
      null,
      2
    ),
    invoke: async (params) =>
      ChatClient.getInstance().roomManager.unMuteChatRoomMembers(
        requireRoomId(params.roomId),
        params.members
      ),
  },
];
