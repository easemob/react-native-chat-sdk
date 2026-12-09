import type {
  ChatRoomEventListener,
  ChatRoomManager,
} from 'react-native-chat-sdk';

type AttributesUpdated = Parameters<
  NonNullable<ChatRoomEventListener['onAttributesUpdated']>
>[0];

/** Subscribe before triggering a write and always remove the listener. */
export async function waitForRoomAttributesUpdated(
  manager: ChatRoomManager,
  roomId: string,
  trigger: () => unknown,
  timeoutMs = 15000
): Promise<AttributesUpdated> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let resolveEvent!: (event: AttributesUpdated) => void;
  const received = new Promise<AttributesUpdated>((resolve) => {
    resolveEvent = resolve;
  });
  const listener: ChatRoomEventListener = {
    onAttributesUpdated: (event) => {
      if (event.roomId === roomId) {
        resolveEvent(event);
      }
    },
  };
  manager.addRoomListener(listener);
  try {
    return await Promise.race([
      Promise.all([received, Promise.resolve().then(trigger)]).then(
        ([event]) => event
      ),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error('onAttributesUpdated timed out')),
          timeoutMs
        );
      }),
    ]);
  } finally {
    clearTimeout(timer);
    manager.removeRoomListener(listener);
  }
}
