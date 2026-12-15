import { ChatOptions } from '../../common/ChatOptions';

describe('dedicated domain routing', () => {
  test.each(['https://api-example.test/', 'invalid input', ''])(
    'keeps %j unchanged through construction and initialization copies',
    (dedicatedDomain) => {
      const params = { appKey: 'a#b', appId: 'app', dedicatedDomain };
      for (const options of [
        new ChatOptions(params),
        ChatOptions.withAppId(ChatOptions.withAppId(params)),
        ChatOptions.withAppKey(ChatOptions.withAppKey(params)),
      ]) {
        expect(JSON.parse(JSON.stringify(options)).dedicatedDomain).toBe(
          dedicatedDomain
        );
      }
    }
  );

  test('does not add a domain for legacy clients', () => {
    const options = ChatOptions.withAppKey({ appKey: 'a#b' });
    expect(JSON.parse(JSON.stringify(options))).not.toHaveProperty(
      'dedicatedDomain'
    );
  });
});
