/**
 * The chat error class, which contains the error code and error description.
 */
export class ChatError extends Error {
  /**
   * The error code.
   *
   * See the error code of the iOS or Android platform:
   * - iOS: {@link https://docs.agora.io/en/agora-chat/reference/error-codes?platform=ios}
   * - Android: {@link https://docs.agora.io/en/agora-chat/reference/error-codes?platform=android}
   */
  code: number;
  /**
   * The app has not enabled the Reaction service.
   */
  static readonly REACTION_NOT_ENABLED = 1303;
  /**
   * The Reaction `ext` exceeds 1,024 bytes.
   */
  static readonly REACTION_EXT_TOO_LARGE = 1307;
  /**
   * The Reaction record to update does not exist.
   */
  static readonly REACTION_UPDATE_TARGET_NOT_FOUND = 1309;
  /**
   * The current user is not allowed to add or update a Reaction on the message.
   */
  static readonly REACTION_MESSAGE_NOT_ALLOWED = 1311;
  /**
   * The error description.
   */
  description: string;

  constructor(params: { code: number; description: string }) {
    super(params.description);
    if (Object.setPrototypeOf) {
      Object.setPrototypeOf(this, new.target.prototype);
    }
    this.name = 'ChatError';
    this.code = params.code;
    this.description = params.description;
  }
}

/**
 * The chat exception class, which contains the code and description.
 */
export class ChatException extends ChatError {
  constructor(params: { code: number; description: string }) {
    super(params);
    this.name = 'ChatException';
  }
}
