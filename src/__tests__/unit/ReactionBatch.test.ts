import { ChatManager } from '../../ChatManager';
import { ChatError } from '../../common/ChatError';
import { ChatMessageReaction } from '../../common/ChatMessageReaction';
import { MTfetchReactionDetailBatch } from '../../__internal__/Consts';
import { getCallMethodMock, mockCallMethodOnce } from '../helpers/nativeMock';

describe('fetchReactionDetailBatch', () => {
  const manager = new ChatManager();

  test.each([0, -1, 51, 1.25, NaN, Infinity, null, '1', true])(
    'rejects invalid limit %p locally',
    async (limit) => {
      await expect(
        manager.fetchReactionDetailBatch('m', limit as number)
      ).rejects.toMatchObject({ code: 110 });
      expect(getCallMethodMock()).not.toHaveBeenCalled();
    }
  );

  test.each(['', '  \t', null, undefined, 123])(
    'rejects invalid message ID %p locally',
    async (id) => {
      await expect(
        manager.fetchReactionDetailBatch(id as string)
      ).rejects.toMatchObject({ code: 110 });
      expect(getCallMethodMock()).not.toHaveBeenCalled();
    }
  );

  test('defaults to 50 in one call and preserves totals, flags and newest-first ordering', async () => {
    const reactions = [
      { reaction: '👍', count: 80, isAddedBySelf: true, userList: ['z', 'a'] },
      { reaction: 'ok', count: 1, isAddedBySelf: false, userList: ['b'] },
    ];
    mockCallMethodOnce({ [MTfetchReactionDetailBatch]: reactions });
    const list = await manager.fetchReactionDetailBatch('m');
    expect(getCallMethodMock()).toHaveBeenCalledTimes(1);
    expect(getCallMethodMock()).toHaveBeenCalledWith(
      MTfetchReactionDetailBatch,
      {
        [MTfetchReactionDetailBatch]: { msgId: 'm', limit: 50 },
      }
    );
    expect(list).toEqual(reactions);
    for (const reaction of list)
      expect(reaction).toBeInstanceOf(ChatMessageReaction);
  });

  test.each([1, 50])(
    'accepts boundary %i and an empty success',
    async (limit) => {
      mockCallMethodOnce({ [MTfetchReactionDetailBatch]: [] });
      await expect(
        manager.fetchReactionDetailBatch('m', limit)
      ).resolves.toEqual([]);
      expect(getCallMethodMock()).toHaveBeenCalledWith(
        MTfetchReactionDetailBatch,
        {
          [MTfetchReactionDetailBatch]: { msgId: 'm', limit },
        }
      );
    }
  );

  test.each([403, 404, 1300])(
    'never hides native error %i behind an empty list',
    async (code) => {
      const error = { code, description: 'native error' };
      mockCallMethodOnce({ error, [MTfetchReactionDetailBatch]: [] });
      await expect(manager.fetchReactionDetailBatch('m')).rejects.toMatchObject(
        error
      );
    }
  );

  test('missing data is not an empty success', async () => {
    mockCallMethodOnce({});
    await expect(manager.fetchReactionDetailBatch('m')).rejects.toBeInstanceOf(
      ChatError
    );
  });
});
