import { execFileSync } from 'child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { resolve } from 'path';

// Jest mocks native events. Check the actual image converters too: an omitted
// key otherwise looks like a valid non-GIF image to the JS decoder.
const modules = resolve(__dirname, '../../../modules');
const java = readFileSync(
  resolve(modules, 'java/com/chatsdk/dispatch/ExtSdkHelper.java'),
  'utf8'
);
const objc = readFileSync(
  resolve(modules, 'objc/dispatch/ExtSdkToJson.m'),
  'utf8'
);
const imageCategory = objc.match(
  /@interface EMImageMessageBody \(Json\)[\s\S]*?@implementation EMImageMessageBody \(Json\)[\s\S]*?@end/
)![0];
const [iosInput, iosOutput] = imageCategory.split(
  '- (NSDictionary *)toJsonObject {'
);

const testOnMac = process.platform === 'darwin' ? test : test.skip;

describe('GIF image bridge contract', () => {
  testOnMac(
    'iOS leaves incomplete GIF dimensions for L1 and preserves JPEG options',
    () => {
      const dir = mkdtempSync(resolve(tmpdir(), 'image-gif-'));
      try {
        writeFileSync(resolve(dir, 'ImageJson.inc'), imageCategory);
        const binary = resolve(dir, 'imageGif');
        execFileSync('xcrun', [
          '--sdk',
          'macosx',
          'clang',
          '-fobjc-arc',
          '-framework',
          'Foundation',
          '-framework',
          'CoreGraphics',
          '-I',
          dir,
          resolve(__dirname, '../helpers/imageGif.m'),
          '-o',
          binary,
        ]);
        execFileSync(binary);
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    }
  );

  test('Android reads the input flag and exports the native GIF state', () => {
    const input = java.match(
      /imageBodyFromJson\(JSONObject json\)[\s\S]*?return body;/
    )?.[0];
    const output = java.match(
      /imageBodyToJson\(EMImageMessageBody body\)[\s\S]*?return data;/
    )?.[0];
    expect(input).toContain('body.setGif(json.getBoolean("isGif"))');
    expect(output).toMatch(/data\.put\("isGif",\s*body\.isGif\(\)\)/);
  });

  test('iOS handles GIF input separately from ordinary image compression', () => {
    const gifBranch = iosInput?.match(
      /\[aJson\[@"isGif"\] boolValue\]\)\s*\{([^}]+)\}/
    )?.[1];
    expect(gifBranch).toContain('initWithGifFilePath:');
    expect(gifBranch).toMatch(/compressionRatio\s*=\s*1\.0;/);
    expect(gifBranch).not.toContain('sendOriginalImage');
    expect(iosInput).toContain('initWithLocalPath:');
  });

  test('iOS exports the native GIF state, not the original-image flag', () => {
    expect(iosOutput).toMatch(/ret\[@"isGif"\]\s*=\s*@\(self\.isGif\)/);
  });
});
