/**
 * Unit tests for Reaction V2 (5.3.0): model decoding, ChatManager bridge
 * calls, event dispatch, and ChatOptions pass-through.
 */

import { eventEmitter } from '../../__specs__';
import { ChatManager } from '../../ChatManager';
import type { ChatMessageEventListener } from '../../ChatEvents';
import { ChatOptions } from '../../common/ChatOptions';
import { ChatError } from '../../common/ChatError';
import {
  ChatAddReactionOptionV2,
  ChatFetchReactionLatestUsersResultV2,
  ChatFetchReactionResultV2,
  ChatMessageReactionChangeV2,
  ChatMessageReactionDetailV2,
  ChatMessageReactionOperationV2,
  ChatMessageReactionSummaryV2,
  ChatMessageReactionV2,
  ChatOwnReactionStateV2,
  ChatReactionInputV2,
  ChatReactionOperationTypeV2,
  ChatReactionUpdateV2,
  FetchReactionDetailV2Params,
} from '../../common/ChatReactionV2';
import {
  MTaddReactionV2,
  MTgetLocalOwnReactionsV2,
  MTgetLocalReactionSummaryV2,
  MTgetOwnReactionStateV2,
  MTgetReactionDetailV2,
  MTgetReactionLatestUsersV2,
  MTgetReactionListV2,
  MTonReactionChangedV2,
  MTremoveReactionV2,
  MTupdateReactionV2,
} from '../../__internal__/Consts';
import {
  getCallMethodMock,
  getLastCall,
  mockCallMethodOnce,
} from '../helpers/nativeMock';
import { emitNativeEvent } from '../helpers/emitter';
import type { NativeEventEmitter } from 'react-native';

const NATIVE_DETAIL = {
  messageId: 'm1',
  userId: 'u1',
  reaction: 'like',
  score: 2,
  ext: 'hello',
  createdAt: 1000,
  updatedAt: 2000,
};

const NATIVE_CHANGE = {
  messageId: 'm1',
  conversationType: 1,
  conversationId: 'g1',
  summary: {
    messageId: 'm1',
    reactions: [
      {
        reaction: 'like',
        count: 3,
        scoreSum: 5,
        firstReactionAt: 100,
        lastReactionAt: 300,
        latestUsers: ['u1', 'u2'],
      },
    ],
  },
  ownReactions: ['like'],
  changedReactions: ['like'],
  operations: [{ operation: 2, detail: NATIVE_DETAIL }],
};

describe('Reaction V2 models', () => {
  test('ChatReactionInputV2 defaults score to 1 and keeps ext undefined', () => {
    const input = new ChatReactionInputV2({ reaction: 'like' });
    expect(input.reaction).toBe('like');
    expect(input.score).toBe(1);
    expect(input.ext).toBeUndefined();
  });

  test('ChatReactionUpdateV2 distinguishes unset from 0 and empty string', () => {
    const unset = new ChatReactionUpdateV2({ reaction: 'like' });
    expect(unset.score).toBeUndefined();
    expect(unset.ext).toBeUndefined();
    const zero = new ChatReactionUpdateV2({
      reaction: 'like',
      score: 0,
      ext: '',
    });
    expect(zero.score).toBe(0);
    expect(zero.ext).toBe('');
  });

  test('ChatAddReactionOptionV2 defaults are false', () => {
    const option = new ChatAddReactionOptionV2();
    expect(option.enforceUnique).toBe(false);
    expect(option.offlinePush).toBe(false);
  });

  test('detail fromNative decodes all fields', () => {
    const detail = ChatMessageReactionDetailV2.fromNative(NATIVE_DETAIL);
    expect(detail).toBeInstanceOf(ChatMessageReactionDetailV2);
    expect(detail.messageId).toBe('m1');
    expect(detail.userId).toBe('u1');
    expect(detail.reaction).toBe('like');
    expect(detail.score).toBe(2);
    expect(detail.ext).toBe('hello');
    expect(detail.createdAt).toBe(1000);
    expect(detail.updatedAt).toBe(2000);
  });

  test('reaction fromNative preserves latestUsers undefined vs array', () => {
    const withUsers = ChatMessageReactionV2.fromNative({
      reaction: 'like',
      count: 2,
      scoreSum: 3,
      firstReactionAt: 10,
      lastReactionAt: 20,
      latestUsers: ['u1'],
    });
    expect(withUsers.latestUsers).toEqual(['u1']);
    const withoutUsers = ChatMessageReactionV2.fromNative({
      reaction: 'like',
      count: 2,
      scoreSum: 3,
      firstReactionAt: 10,
      lastReactionAt: 20,
    });
    expect(withoutUsers.latestUsers).toBeUndefined();
  });

  test('summary fromNative builds reactions and reaction() lookup', () => {
    const summary = ChatMessageReactionSummaryV2.fromNative({
      messageId: 'm1',
      reactions: [
        {
          reaction: 'like',
          count: 1,
          scoreSum: 1,
          firstReactionAt: 1,
          lastReactionAt: 1,
        },
      ],
    });
    expect(summary.messageId).toBe('m1');
    expect(summary.reactions).toHaveLength(1);
    expect(summary.reaction('like')?.reaction).toBe('like');
    expect(summary.reaction('hate')).toBeUndefined();
  });

  test('operation fromNative maps enum values', () => {
    expect(
      ChatMessageReactionOperationV2.fromNative({
        operation: 0,
        detail: NATIVE_DETAIL,
      }).operation
    ).toBe(ChatReactionOperationTypeV2.Add);
    expect(
      ChatMessageReactionOperationV2.fromNative({
        operation: 1,
        detail: NATIVE_DETAIL,
      }).operation
    ).toBe(ChatReactionOperationTypeV2.Update);
    expect(
      ChatMessageReactionOperationV2.fromNative({
        operation: 2,
        detail: NATIVE_DETAIL,
      }).operation
    ).toBe(ChatReactionOperationTypeV2.Remove);
  });

  test('change fromNative preserves nullable ownReactions and operations', () => {
    const change = ChatMessageReactionChangeV2.fromNative(NATIVE_CHANGE);
    expect(change.messageId).toBe('m1');
    expect(change.conversationType).toBe(1);
    expect(change.conversationId).toBe('g1');
    expect(change.summary).toBeInstanceOf(ChatMessageReactionSummaryV2);
    expect(change.ownReactions).toEqual(['like']);
    expect(change.changedReactions).toEqual(['like']);
    expect(change.operations).toHaveLength(1);
    expect(change.operations![0]!.operation).toBe(
      ChatReactionOperationTypeV2.Remove
    );

    const sparse = ChatMessageReactionChangeV2.fromNative({
      messageId: 'm2',
      conversationType: 0,
      conversationId: 'p1',
      summary: { messageId: 'm2', reactions: [] },
    });
    expect(sparse.ownReactions).toBeUndefined();
    expect(sparse.operations).toBeUndefined();
    expect(sparse.changedReactions).toEqual([]);
  });

  test('fetch results fromNative keep error fields', () => {
    const failed = ChatFetchReactionResultV2.fromNative({
      errorCode: 1303,
      errorDescription: 'reaction not enabled',
    });
    expect(failed.summary).toBeUndefined();
    expect(failed.ownReactions).toBeUndefined();
    expect(failed.errorCode).toBe(1303);
    expect(failed.errorDescription).toBe('reaction not enabled');

    const latest = ChatFetchReactionLatestUsersResultV2.fromNative({
      latestUsers: { like: ['u1'] },
      errorCode: 0,
    });
    expect(latest.latestUsers?.get('like')).toEqual(['u1']);
    expect(latest.errorDescription).toBeUndefined();
  });

  test('FetchReactionDetailV2Params defaults pageSize to 20', () => {
    const params = new FetchReactionDetailV2Params({ messageId: 'm1' });
    expect(params.pageSize).toBe(20);
    expect(params.reaction).toBeUndefined();
    expect(params.cursor).toBeUndefined();
  });
});

describe('ChatManager Reaction V2 bridge calls', () => {
  const manager = new ChatManager();

  test('rejects unpaired surrogates before bridge serialization', async () => {
    const native = getCallMethodMock();
    const calls = native.mock.calls.length;
    for (const reaction of ['\ud83d', '\udc4d', 'a\ud83db']) {
      await expect(
        manager.addReactionV2('m', { reaction, score: 1 })
      ).rejects.toMatchObject({ code: 110 });
      await expect(
        manager.updateReactionV2('m', { reaction, score: 0 })
      ).rejects.toMatchObject({ code: 110 });
      await expect(
        manager.removeReactionV2('m', reaction)
      ).rejects.toMatchObject({ code: 110 });
      await expect(
        manager.fetchReactionDetailV2({
          messageId: 'm',
          reaction,
          pageSize: 20,
        })
      ).rejects.toMatchObject({ code: 110 });
      await expect(
        manager.getOwnReactionStateV2('m', reaction)
      ).rejects.toMatchObject({ code: 110 });
    }
    expect(native).toHaveBeenCalledTimes(calls);
    mockCallMethodOnce({ [MTaddReactionV2]: null });
    await manager.addReactionV2('m', { reaction: '👍?👍', score: 0 });
    expect(getLastCall()?.args).toEqual({
      [MTaddReactionV2]: {
        messageId: 'm',
        input: { reaction: '👍?👍', score: 0 },
      },
    });
  });

  test('rejects non-int32 scores and page sizes before native conversion', async () => {
    const native = getCallMethodMock();
    const calls = native.mock.calls.length;
    for (const value of [
      -2147483649,
      2147483648,
      4294967297,
      1.5,
      NaN,
      Infinity,
    ]) {
      await expect(
        manager.addReactionV2('m', { reaction: 'x', score: value })
      ).rejects.toMatchObject({ code: 110 });
      await expect(
        manager.updateReactionV2('m', { reaction: 'x', score: value })
      ).rejects.toMatchObject({ code: 110 });
      await expect(
        manager.fetchReactionDetailV2({ messageId: 'm', pageSize: value })
      ).rejects.toMatchObject({ code: 110 });
    }
    expect(native).toHaveBeenCalledTimes(calls);
  });

  test('addReactionV2 sends messageId/input/option', async () => {
    mockCallMethodOnce({ [MTaddReactionV2]: null });
    await manager.addReactionV2(
      'm1',
      new ChatReactionInputV2({ reaction: 'like', score: 2, ext: 'x' }),
      new ChatAddReactionOptionV2({ enforceUnique: true, offlinePush: true })
    );
    const last = getLastCall();
    expect(last?.method).toBe(MTaddReactionV2);
    expect(last?.args).toEqual({
      [MTaddReactionV2]: {
        messageId: 'm1',
        input: { reaction: 'like', score: 2, ext: 'x' },
        option: { enforceUnique: true, offlinePush: true },
      },
    });
  });

  test('addReactionV2 omits option and unset ext', async () => {
    mockCallMethodOnce({ [MTaddReactionV2]: null });
    await manager.addReactionV2(
      'm1',
      new ChatReactionInputV2({ reaction: 'like' })
    );
    expect(getLastCall()?.args).toEqual({
      [MTaddReactionV2]: {
        messageId: 'm1',
        input: { reaction: 'like', score: 1 },
      },
    });
  });

  test('updateReactionV2 omits unset fields but sends 0 and empty string', async () => {
    mockCallMethodOnce({ [MTupdateReactionV2]: NATIVE_DETAIL });
    const detail = await manager.updateReactionV2(
      'm1',
      new ChatReactionUpdateV2({ reaction: 'like', score: 0, ext: '' })
    );
    expect(getLastCall()?.args).toEqual({
      [MTupdateReactionV2]: {
        messageId: 'm1',
        update: { reaction: 'like', score: 0, ext: '' },
      },
    });
    expect(detail).toBeInstanceOf(ChatMessageReactionDetailV2);

    mockCallMethodOnce({ [MTupdateReactionV2]: NATIVE_DETAIL });
    await manager.updateReactionV2(
      'm1',
      new ChatReactionUpdateV2({ reaction: 'like' })
    );
    expect(getLastCall()?.args).toEqual({
      [MTupdateReactionV2]: {
        messageId: 'm1',
        update: { reaction: 'like' },
      },
    });
  });

  test('removeReactionV2 returns detail or undefined', async () => {
    mockCallMethodOnce({ [MTremoveReactionV2]: NATIVE_DETAIL });
    const detail = await manager.removeReactionV2('m1', 'like');
    expect(getLastCall()?.args).toEqual({
      [MTremoveReactionV2]: { messageId: 'm1', reaction: 'like' },
    });
    expect(detail).toBeInstanceOf(ChatMessageReactionDetailV2);

    mockCallMethodOnce({ [MTremoveReactionV2]: null });
    const missing = await manager.removeReactionV2('m1', 'like');
    expect(missing).toBeUndefined();
  });

  test('fetchReactionListV2 returns Map keyed by messageId', async () => {
    mockCallMethodOnce({
      [MTgetReactionListV2]: {
        m1: {
          summary: { messageId: 'm1', reactions: [] },
          ownReactions: [],
          errorCode: 0,
        },
      },
    });
    const result = await manager.fetchReactionListV2(['m1']);
    expect(getLastCall()?.args).toEqual({
      [MTgetReactionListV2]: { messageIds: ['m1'] },
    });
    expect(result).toBeInstanceOf(Map);
    expect(result.get('m1')).toBeInstanceOf(ChatFetchReactionResultV2);
    expect(result.get('m1')?.summary).toBeInstanceOf(
      ChatMessageReactionSummaryV2
    );
  });

  test('fetchReactionLatestUsersV2 returns Map keyed by messageId', async () => {
    mockCallMethodOnce({
      [MTgetReactionLatestUsersV2]: {
        m1: { latestUsers: { like: ['u1'] }, errorCode: 0 },
      },
    });
    const result = await manager.fetchReactionLatestUsersV2(['m1']);
    expect(getLastCall()?.args).toEqual({
      [MTgetReactionLatestUsersV2]: { messageIds: ['m1'] },
    });
    expect(result.get('m1')?.latestUsers?.get('like')).toEqual(['u1']);
  });

  test('fetchReactionDetailV2 sends params and decodes cursor result', async () => {
    mockCallMethodOnce({
      [MTgetReactionDetailV2]: { cursor: 'next', list: [NATIVE_DETAIL] },
    });
    const result = await manager.fetchReactionDetailV2(
      new FetchReactionDetailV2Params({
        messageId: 'm1',
        reaction: 'like',
        cursor: 'c0',
        pageSize: 10,
      })
    );
    expect(getLastCall()?.args).toEqual({
      [MTgetReactionDetailV2]: {
        messageId: 'm1',
        reaction: 'like',
        cursor: 'c0',
        pageSize: 10,
      },
    });
    expect(result.cursor).toBe('next');
    expect(result.list).toHaveLength(1);
    expect(result.list![0]).toBeInstanceOf(ChatMessageReactionDetailV2);
  });

  test('local getters decode values and undefined', async () => {
    mockCallMethodOnce({
      [MTgetLocalReactionSummaryV2]: { messageId: 'm1', reactions: [] },
    });
    const summary = await manager.getLocalReactionSummaryV2('m1');
    expect(summary).toBeInstanceOf(ChatMessageReactionSummaryV2);

    mockCallMethodOnce({ [MTgetLocalReactionSummaryV2]: null });
    expect(await manager.getLocalReactionSummaryV2('m1')).toBeUndefined();

    mockCallMethodOnce({ [MTgetLocalOwnReactionsV2]: ['like'] });
    expect(await manager.getLocalOwnReactionsV2('m1')).toEqual(['like']);

    mockCallMethodOnce({ [MTgetLocalOwnReactionsV2]: null });
    expect(await manager.getLocalOwnReactionsV2('m1')).toBeUndefined();
  });

  test('getOwnReactionStateV2 maps 0/1/2 and unknown values', async () => {
    mockCallMethodOnce({ [MTgetOwnReactionStateV2]: 1 });
    expect(await manager.getOwnReactionStateV2('m1', 'like')).toBe(
      ChatOwnReactionStateV2.Added
    );
    mockCallMethodOnce({ [MTgetOwnReactionStateV2]: 2 });
    expect(await manager.getOwnReactionStateV2('m1', 'like')).toBe(
      ChatOwnReactionStateV2.NotAdded
    );
    mockCallMethodOnce({ [MTgetOwnReactionStateV2]: 99 });
    expect(await manager.getOwnReactionStateV2('m1', 'like')).toBe(
      ChatOwnReactionStateV2.Unknown
    );
  });

  test('native error rejects with ChatError including new codes', async () => {
    mockCallMethodOnce({
      error: { code: 1309, description: 'update target not found' },
    });
    await expect(
      manager.updateReactionV2(
        'm1',
        new ChatReactionUpdateV2({ reaction: 'like', score: 1 })
      )
    ).rejects.toMatchObject({
      code: 1309,
      description: 'update target not found',
    });
  });
});

describe('ChatManager Reaction V2 event dispatch', () => {
  let manager: ChatManager;

  beforeEach(() => {
    manager = new ChatManager();
    manager.setNativeListener(eventEmitter as unknown as NativeEventEmitter);
  });

  afterEach(() => {
    manager.removeAllMessageListener();
  });

  test('reactionChangedV2 decodes and fans out changes', () => {
    const listener: ChatMessageEventListener = {
      onReactionChangedV2: jest.fn(),
    };
    manager.addMessageListener(listener);

    emitNativeEvent(MTonReactionChangedV2, [NATIVE_CHANGE]);

    expect(listener.onReactionChangedV2).toHaveBeenCalledTimes(1);
    const list = (listener.onReactionChangedV2 as jest.Mock).mock
      .calls[0]![0] as ChatMessageReactionChangeV2[];
    expect(list).toHaveLength(1);
    expect(list[0]).toBeInstanceOf(ChatMessageReactionChangeV2);
    expect(list[0]!.messageId).toBe('m1');
    expect(list[0]!.conversationId).toBe('g1');
  });
});

describe('ChatOptions Reaction V2 option', () => {
  test('autoFetchReactionLatestUsers defaults to false', () => {
    const options = ChatOptions.withAppKey({ appKey: 'k' });
    expect(options.autoFetchReactionLatestUsers).toBe(false);
  });

  test('autoFetchReactionLatestUsers can be set', () => {
    const options = ChatOptions.withAppKey({
      appKey: 'k',
      autoFetchReactionLatestUsers: true,
    });
    expect(options.autoFetchReactionLatestUsers).toBe(true);
  });
});

describe('ChatError Reaction V2 error codes', () => {
  test('constants match the contract', () => {
    expect(ChatError.REACTION_NOT_ENABLED).toBe(1303);
    expect(ChatError.REACTION_EXT_TOO_LARGE).toBe(1307);
    expect(ChatError.REACTION_UPDATE_TARGET_NOT_FOUND).toBe(1309);
    expect(ChatError.REACTION_MESSAGE_NOT_ALLOWED).toBe(1311);
  });
});
