import type { NativeEventEmitter } from 'react-native';

import { MTchatRoomChange } from '../../__internal__/Consts';
import { eventEmitter } from '../../__specs__';
import { ChatRoomManager } from '../../ChatRoomManager';
import { emitNativeEvent } from '../helpers/emitter';

const updateEvent = {
  type: 'onAttributesUpdated',
  roomId: 'room-42',
  from: 'operator',
};

describe('ChatRoomManager attribute update events', () => {
  let manager: ChatRoomManager;
  let onAttributesUpdated: jest.Mock;

  beforeEach(() => {
    manager = new ChatRoomManager();
    manager.setNativeListener(eventEmitter as unknown as NativeEventEmitter);
    onAttributesUpdated = jest.fn();
    manager.addRoomListener({ onAttributesUpdated });
  });

  test('converts only the nested attributes to a string map', () => {
    emitNativeEvent(MTchatRoomChange, {
      ...updateEvent,
      attributes: { topic: 'Welcome', count: '0', note: '' },
    });

    expect(onAttributesUpdated).toHaveBeenCalledTimes(1);
    expect(onAttributesUpdated).toHaveBeenCalledWith({
      roomId: 'room-42',
      from: 'operator',
      attributes: new Map([
        ['topic', 'Welcome'],
        ['count', '0'],
        ['note', ''],
      ]),
    });
  });

  test.each([undefined, null])(
    'dispatches an empty map when native attributes are %s',
    (attributes) => {
      emitNativeEvent(MTchatRoomChange, { ...updateEvent, attributes });

      expect(onAttributesUpdated).toHaveBeenCalledWith({
        roomId: 'room-42',
        from: 'operator',
        attributes: new Map(),
      });
    }
  );
});
