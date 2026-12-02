/**
 * Tests for `Native.checkErrorFromResult`: the native bridge reports failures
 * by resolving `{error: {code, description}}`; the JS side maps that payload
 * into a ChatError. The dispatch-level contract codes OPERATION_UNSUPPORTED
 * (111, unknown or unimplemented native route) and INVALID_PARAM (110,
 * arguments that cannot be parsed) must surface with their codes intact.
 */

import { Native } from '../../__internal__/Native';
import { ChatError } from '../../common/ChatError';

/**
 * Exposes the protected static error-mapping helper for direct assertions.
 */
class TestNative extends Native {
  public static check(result: unknown): void {
    Native.checkErrorFromResult(result);
  }
}

function catchError(fn: () => void): ChatError {
  try {
    fn();
  } catch (e) {
    expect(e).toBeInstanceOf(ChatError);
    return e as ChatError;
  }
  throw new Error('expected checkErrorFromResult to throw');
}

describe('Native.checkErrorFromResult', () => {
  test('payloads without an error field do not throw', () => {
    expect(() => TestNative.check(undefined)).not.toThrow();
    expect(() => TestNative.check(null)).not.toThrow();
    expect(() => TestNative.check({})).not.toThrow();
    expect(() => TestNative.check({ someKey: 'value' })).not.toThrow();
  });

  test('OPERATION_UNSUPPORTED (111) payload maps to ChatError with code and description', () => {
    const err = catchError(() =>
      TestNative.check({
        error: {
          code: 111,
          description: 'The method foo is not supported on Android',
        },
      })
    );

    expect(err.code).toBe(111);
    expect(err.description).toBe('The method foo is not supported on Android');
    expect(err.message).toBe('The method foo is not supported on Android');
  });

  test('INVALID_PARAM (110) payload maps to ChatError with code 110', () => {
    const err = catchError(() =>
      TestNative.check({
        error: { code: 110, description: 'Invalid parameters for bar' },
      })
    );

    expect(err.code).toBe(110);
    expect(err.description).toBe('Invalid parameters for bar');
  });
});
