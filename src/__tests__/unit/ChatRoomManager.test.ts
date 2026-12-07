/**
 * Contract test for `ChatRoomManager.joinChatRoomEx`: verifies the MT
 * constant, the nested `{ roomId, exitOtherRoom, ext }` payload shape, and
 * that a void-returning method resolves on success without throwing.
 */

import { ChatRoomManager } from '../../ChatRoomManager';
import { ChatError } from '../../common/ChatError';
import {
  MTfetchChatRoomMuteList,
  MTfetchChatRoomMuteListFromServer,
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

  test('preserves native mute times and forwards pagination', async () => {
    const muteTime = 1_800_000_000_000;
    mockCallMethodOnce({
      [MTfetchChatRoomMuteListFromServer]: { alice: muteTime, bob: -1 },
    });

    await expect(
      manager.fetchChatRoomMuteListFromServer('room-42', 2, 25)
    ).resolves.toEqual(
      new Map([
        ['alice', muteTime],
        ['bob', -1],
      ])
    );
    expect(getLastCall()).toEqual({
      method: MTfetchChatRoomMuteListFromServer,
      args: {
        [MTfetchChatRoomMuteListFromServer]: {
          roomId: 'room-42',
          pageNum: 2,
          pageSize: 25,
        },
      },
    });
  });

  test('uses Flutter pagination defaults and resolves an empty map', async () => {
    mockCallMethodOnce({ [MTfetchChatRoomMuteListFromServer]: null });

    await expect(
      manager.fetchChatRoomMuteListFromServer('room-42')
    ).resolves.toEqual(new Map());
    expect(getLastCall()?.args).toEqual({
      [MTfetchChatRoomMuteListFromServer]: {
        roomId: 'room-42',
        pageNum: 1,
        pageSize: 200,
      },
    });
  });

  test('propagates a native operation-unsupported error as ChatError', async () => {
    mockCallMethodOnce({ error: { code: 111, description: 'not supported' } });

    const result = manager.fetchChatRoomMuteListFromServer('room-42');

    await expect(result).rejects.toBeInstanceOf(ChatError);
    await expect(result).rejects.toMatchObject({ code: 111 });
  });

  test('leaves the legacy ID-only result unchanged', async () => {
    mockCallMethodOnce({ [MTfetchChatRoomMuteList]: ['alice', 'bob'] });

    await expect(manager.fetchChatRoomMuteList('room-42')).resolves.toEqual([
      'alice',
      'bob',
    ]);
  });
});
