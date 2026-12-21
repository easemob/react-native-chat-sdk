import type { ChatMessageChatType } from './ChatMessage';

/**
 * The state of the current user's reaction on a message (Reaction V2).
 */
export enum ChatOwnReactionStateV2 {
  /**
   * Unknown, for example the history message has not been fetched yet or the
   * message is not stored locally. Treat it as not added.
   */
  Unknown = 0,
  /**
   * The current user has added the reaction.
   */
  Added = 1,
  /**
   * The current user has not added the reaction.
   */
  NotAdded = 2,
}

/**
 * Operation type of a Reaction V2 change.
 */
export enum ChatReactionOperationTypeV2 {
  Add = 0,
  Update = 1,
  Remove = 2,
}

/**
 * Input for adding a reaction (Reaction V2).
 */
export class ChatReactionInputV2 {
  /**
   * The reaction identifier.
   */
  reaction: string;
  /**
   * The score. Defaults to `1`.
   */
  score: number;
  /**
   * The custom content. Not sent when `undefined`.
   */
  ext?: string;

  constructor(params: { reaction: string; score?: number; ext?: string }) {
    this.reaction = params.reaction;
    this.score = params.score ?? 1;
    this.ext = params.ext;
  }
}

/**
 * Input for updating an existing reaction of the current user (Reaction V2).
 */
export class ChatReactionUpdateV2 {
  /**
   * The reaction identifier.
   */
  reaction: string;
  /**
   * The new score. Not sent when `undefined`; `0` is sent.
   */
  score?: number;
  /**
   * The new custom content. Not sent when `undefined`; `""` is sent.
   */
  ext?: string;

  constructor(params: { reaction: string; score?: number; ext?: string }) {
    this.reaction = params.reaction;
    this.score = params.score;
    this.ext = params.ext;
  }
}

/**
 * Options for adding a reaction (Reaction V2).
 */
export class ChatAddReactionOptionV2 {
  /**
   * Whether to replace the other reactions added by the current user on the
   * message. Defaults to `false`.
   */
  enforceUnique: boolean;
  /**
   * Whether to trigger an offline push. Defaults to `false`.
   */
  offlinePush: boolean;

  constructor(params?: { enforceUnique?: boolean; offlinePush?: boolean }) {
    this.enforceUnique = params?.enforceUnique ?? false;
    this.offlinePush = params?.offlinePush ?? false;
  }
}

/**
 * The record of one user's reaction on a message (Reaction V2).
 */
export class ChatMessageReactionDetailV2 {
  /**
   * The message ID.
   */
  messageId: string;
  /**
   * The user ID who added the reaction.
   */
  userId: string;
  /**
   * The reaction identifier.
   */
  reaction: string;
  /**
   * The score.
   */
  score: number;
  /**
   * The custom content. Empty string when there is none.
   */
  ext: string;
  /**
   * The time when the reaction was added.
   */
  createdAt: number;
  /**
   * The time when the score or the ext was last updated.
   */
  updatedAt: number;

  constructor(params: {
    messageId: string;
    userId: string;
    reaction: string;
    score: number;
    ext: string;
    createdAt: number;
    updatedAt: number;
  }) {
    this.messageId = params.messageId;
    this.userId = params.userId;
    this.reaction = params.reaction;
    this.score = params.score;
    this.ext = params.ext;
    this.createdAt = params.createdAt;
    this.updatedAt = params.updatedAt;
  }

  public static fromNative(params: any): ChatMessageReactionDetailV2 {
    return new ChatMessageReactionDetailV2({
      messageId: params?.messageId ?? '',
      userId: params?.userId ?? '',
      reaction: params?.reaction ?? '',
      score: params?.score ?? 0,
      ext: params?.ext ?? '',
      createdAt: params?.createdAt ?? 0,
      updatedAt: params?.updatedAt ?? 0,
    });
  }
}

/**
 * The aggregation of one reaction on a message (Reaction V2).
 */
export class ChatMessageReactionV2 {
  /**
   * The reaction identifier.
   */
  reaction: string;
  /**
   * The number of users who added the reaction.
   */
  count: number;
  /**
   * The sum of scores of all users.
   */
  scoreSum: number;
  /**
   * The time when this reaction was first added.
   */
  firstReactionAt: number;
  /**
   * The time when this reaction was last added.
   */
  lastReactionAt: number;
  /**
   * The latest user IDs who added the reaction, at most 10, newest first.
   * `undefined` means the local cache does not know.
   */
  latestUsers?: Array<string>;

  constructor(params: {
    reaction: string;
    count: number;
    scoreSum: number;
    firstReactionAt: number;
    lastReactionAt: number;
    latestUsers?: Array<string>;
  }) {
    this.reaction = params.reaction;
    this.count = params.count;
    this.scoreSum = params.scoreSum;
    this.firstReactionAt = params.firstReactionAt;
    this.lastReactionAt = params.lastReactionAt;
    this.latestUsers = params.latestUsers;
  }

  public static fromNative(params: any): ChatMessageReactionV2 {
    return new ChatMessageReactionV2({
      reaction: params?.reaction ?? '',
      count: params?.count ?? 0,
      scoreSum: params?.scoreSum ?? 0,
      firstReactionAt: params?.firstReactionAt ?? 0,
      lastReactionAt: params?.lastReactionAt ?? 0,
      latestUsers:
        params?.latestUsers !== undefined && params?.latestUsers !== null
          ? (params.latestUsers as Array<string>)
          : undefined,
    });
  }
}

/**
 * The reaction summary of a message (Reaction V2).
 */
export class ChatMessageReactionSummaryV2 {
  /**
   * The message ID.
   */
  messageId: string;
  /**
   * The reactions whose count is greater than 0, ordered by the first reaction
   * time from earliest to latest. Empty when the message has no reaction.
   */
  reactions: Array<ChatMessageReactionV2>;

  constructor(params: {
    messageId: string;
    reactions: Array<ChatMessageReactionV2>;
  }) {
    this.messageId = params.messageId;
    this.reactions = params.reactions;
  }

  /**
   * Gets one reaction of the summary.
   *
   * @param reaction The reaction identifier.
   * @returns The reaction, or `undefined` if it does not exist.
   */
  public reaction(reaction: string): ChatMessageReactionV2 | undefined {
    return this.reactions.find((item) => item.reaction === reaction);
  }

  public static fromNative(params: any): ChatMessageReactionSummaryV2 {
    const list: Array<ChatMessageReactionV2> = [];
    if (Array.isArray(params?.reactions)) {
      params.reactions.forEach((item: any) => {
        list.push(ChatMessageReactionV2.fromNative(item));
      });
    }
    return new ChatMessageReactionSummaryV2({
      messageId: params?.messageId ?? '',
      reactions: list,
    });
  }
}

/**
 * One reaction operation in a Reaction V2 change.
 */
export class ChatMessageReactionOperationV2 {
  /**
   * The operation type.
   */
  operation: ChatReactionOperationTypeV2;
  /**
   * The record that was operated on. For `Remove` it is the record before
   * removal.
   */
  detail: ChatMessageReactionDetailV2;

  constructor(params: {
    operation: ChatReactionOperationTypeV2;
    detail: ChatMessageReactionDetailV2;
  }) {
    this.operation = params.operation;
    this.detail = params.detail;
  }

  public static fromNative(params: any): ChatMessageReactionOperationV2 {
    let operation: ChatReactionOperationTypeV2 =
      ChatReactionOperationTypeV2.Add;
    if (params?.operation === 1) {
      operation = ChatReactionOperationTypeV2.Update;
    } else if (params?.operation === 2) {
      operation = ChatReactionOperationTypeV2.Remove;
    }
    return new ChatMessageReactionOperationV2({
      operation: operation,
      detail: ChatMessageReactionDetailV2.fromNative(params?.detail),
    });
  }
}

/**
 * The latest merged state of one message in a Reaction V2 change event.
 */
export class ChatMessageReactionChangeV2 {
  /**
   * The message ID.
   */
  messageId: string;
  /**
   * The conversation type.
   */
  conversationType: ChatMessageChatType;
  /**
   * The conversation ID.
   */
  conversationId: string;
  /**
   * The latest summary of the message.
   */
  summary: ChatMessageReactionSummaryV2;
  /**
   * The latest reactions added by the current user. `undefined` means the
   * current user's state is unknown.
   */
  ownReactions?: Array<string>;
  /**
   * The reactions whose count or score sum changed compared with the previous
   * event.
   */
  changedReactions: Array<string>;
  /**
   * The operations that caused this change. Only from server notifications.
   */
  operations?: Array<ChatMessageReactionOperationV2>;

  constructor(params: {
    messageId: string;
    conversationType: ChatMessageChatType;
    conversationId: string;
    summary: ChatMessageReactionSummaryV2;
    ownReactions?: Array<string>;
    changedReactions: Array<string>;
    operations?: Array<ChatMessageReactionOperationV2>;
  }) {
    this.messageId = params.messageId;
    this.conversationType = params.conversationType;
    this.conversationId = params.conversationId;
    this.summary = params.summary;
    this.ownReactions = params.ownReactions;
    this.changedReactions = params.changedReactions;
    this.operations = params.operations;
  }

  public static fromNative(params: any): ChatMessageReactionChangeV2 {
    const ownReactions: Array<string> | undefined =
      params?.ownReactions !== undefined && params?.ownReactions !== null
        ? (params.ownReactions as Array<string>)
        : undefined;
    const changedReactions: Array<string> = Array.isArray(
      params?.changedReactions
    )
      ? (params.changedReactions as Array<string>)
      : [];
    let operations: Array<ChatMessageReactionOperationV2> | undefined;
    if (Array.isArray(params?.operations)) {
      operations = [];
      params.operations.forEach((item: any) => {
        operations!.push(ChatMessageReactionOperationV2.fromNative(item));
      });
    }
    return new ChatMessageReactionChangeV2({
      messageId: params?.messageId ?? '',
      conversationType: (params?.conversationType ?? 0) as ChatMessageChatType,
      conversationId: params?.conversationId ?? '',
      summary: ChatMessageReactionSummaryV2.fromNative(params?.summary),
      ownReactions: ownReactions,
      changedReactions: changedReactions,
      operations: operations,
    });
  }
}

/**
 * The result of one message in a batch summary fetch (Reaction V2).
 */
export class ChatFetchReactionResultV2 {
  /**
   * The summary. `undefined` when the message failed.
   */
  summary?: ChatMessageReactionSummaryV2;
  /**
   * The reactions added by the current user. `undefined` when the message
   * failed.
   */
  ownReactions?: Array<string>;
  /**
   * The error code of the message. `0` when the message succeeded.
   */
  errorCode: number;
  /**
   * The error description of the message. `undefined` when the message
   * succeeded.
   */
  errorDescription?: string;

  constructor(params: {
    summary?: ChatMessageReactionSummaryV2;
    ownReactions?: Array<string>;
    errorCode: number;
    errorDescription?: string;
  }) {
    this.summary = params.summary;
    this.ownReactions = params.ownReactions;
    this.errorCode = params.errorCode;
    this.errorDescription = params.errorDescription;
  }

  public static fromNative(params: any): ChatFetchReactionResultV2 {
    return new ChatFetchReactionResultV2({
      summary:
        params?.summary !== undefined && params?.summary !== null
          ? ChatMessageReactionSummaryV2.fromNative(params.summary)
          : undefined,
      ownReactions:
        params?.ownReactions !== undefined && params?.ownReactions !== null
          ? (params.ownReactions as Array<string>)
          : undefined,
      errorCode: params?.errorCode ?? 0,
      errorDescription:
        params?.errorDescription !== undefined &&
        params?.errorDescription !== null
          ? (params.errorDescription as string)
          : undefined,
    });
  }
}

/**
 * The result of one message in a batch latest-users fetch (Reaction V2).
 */
export class ChatFetchReactionLatestUsersResultV2 {
  /**
   * The latest user IDs keyed by reaction. `undefined` when the message failed.
   */
  latestUsers?: Map<string, Array<string>>;
  /**
   * The error code of the message. `0` when the message succeeded.
   */
  errorCode: number;
  /**
   * The error description of the message. `undefined` when the message
   * succeeded.
   */
  errorDescription?: string;

  constructor(params: {
    latestUsers?: Map<string, Array<string>>;
    errorCode: number;
    errorDescription?: string;
  }) {
    this.latestUsers = params.latestUsers;
    this.errorCode = params.errorCode;
    this.errorDescription = params.errorDescription;
  }

  public static fromNative(params: any): ChatFetchReactionLatestUsersResultV2 {
    let latestUsers: Map<string, Array<string>> | undefined;
    if (
      params?.latestUsers !== undefined &&
      params?.latestUsers !== null &&
      typeof params.latestUsers === 'object'
    ) {
      latestUsers = new Map<string, Array<string>>();
      Object.entries(params.latestUsers).forEach((v: [string, any]) => {
        latestUsers!.set(
          v[0],
          Array.isArray(v[1]) ? (v[1] as Array<string>) : []
        );
      });
    }
    return new ChatFetchReactionLatestUsersResultV2({
      latestUsers: latestUsers,
      errorCode: params?.errorCode ?? 0,
      errorDescription:
        params?.errorDescription !== undefined &&
        params?.errorDescription !== null
          ? (params.errorDescription as string)
          : undefined,
    });
  }
}

/**
 * Parameters for fetching reaction details (Reaction V2).
 */
export class FetchReactionDetailV2Params {
  /**
   * The message ID.
   */
  messageId: string = '';
  /**
   * The reaction identifier. Pass `undefined` or `""` to get all reactions.
   */
  reaction?: string;
  /**
   * The cursor. Do not pass it for the first page.
   */
  cursor?: string;
  /**
   * The page size. The range is [1, 50]. Defaults to `20`.
   */
  pageSize: number = 20;

  constructor(params?: {
    messageId?: string;
    reaction?: string;
    cursor?: string;
    pageSize?: number;
  }) {
    this.messageId = params?.messageId ?? '';
    this.reaction = params?.reaction;
    this.cursor = params?.cursor;
    this.pageSize = params?.pageSize ?? 20;
  }
}
