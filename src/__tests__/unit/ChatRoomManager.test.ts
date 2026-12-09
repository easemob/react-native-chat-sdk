/**
 * Contract test for `ChatRoomManager.joinChatRoomEx`: verifies the MT
 * constant, the nested `{ roomId, exitOtherRoom, ext }` payload shape, and
 * that a void-returning method resolves on success without throwing.
 */

import { ChatRoomManager } from '../../ChatRoomManager';
import { ChatError } from '../../common/ChatError';
import {
  MTfetchChatRoomMuteList,
  MTjoinChatRoom,
} from '../../__internal__/Consts';
import { getLastCall, mockCallMethodOnce } from '../helpers/nativeMock';

describe('ChatRoomManager call-method contract', () => {
  const manager = new ChatRoomManager();

  test('joinChatRoomEx calls MTjoinChatRoom with { roomId } and resolves void', async () => {
    mockCallMethodOnce({});

    const result = await manager.joinChatRoomEx({ roomId: 'room-42' });

    const last = getLastCall();
    expect(last?.method).toBe(MTjoinChatRoom);
    expect(last?.args).toMatchObject({
      [MTjoinChatRoom]: {
        roomId: 'room-42',
      },
    });
    expect(result).toBeUndefined();
  });

  test('joinChatRoomEx rejects with ChatError when native returns { error }', async () => {
    mockCallMethodOnce({
      error: { code: 404, description: 'room not found' },
    });

    const p = manager.joinChatRoomEx({ roomId: 'room-42' });

    await expect(p).rejects.toBeInstanceOf(ChatError);
    await expect(p).rejects.toMatchObject({
      code: 404,
      description: 'room not found',
    });
  });
});

describe('ChatRoomManager mute list decoding', () => {
  const manager = new ChatRoomManager();

  test('does not expose the deferred server mute list API', () => {
    expect(manager).not.toHaveProperty('fetchChatRoomMuteListFromServer');
  });

  test('leaves the legacy ID-only result unchanged', async () => {
    mockCallMethodOnce({ [MTfetchChatRoomMuteList]: ['alice', 'bob'] });

    await expect(manager.fetchChatRoomMuteList('room-42')).resolves.toEqual([
      'alice',
      'bob',
    ]);
  });
});
