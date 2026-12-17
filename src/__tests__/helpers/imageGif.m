// macOS host test: run the production image category with stand-ins for the
// iOS-only SDK. Record size writes, since L1 reads the file only at CGSizeZero.
#import <Foundation/Foundation.h>
#import <CoreGraphics/CoreGraphics.h>

@interface EMMessageBody : NSObject
@end
@implementation EMMessageBody
- (NSDictionary *)toJsonObject { return @{}; }
@end

@interface EMImageMessageBody : EMMessageBody
@property NSString *secretKey, *remotePath, *localPath, *displayName, *thumbnailLocalPath, *thumbnailRemotePath;
@property NSString *thumbnailSecretKey, *bigImageLocalPath, *bigImageRemotePath;
@property int thumbnailDownloadStatus, downloadStatus, bigImageDownloadStatus;
@property BOOL isGif, isOriginalImage, sizeWritten;
@property (nonatomic) CGSize size;
@property long long fileLength;
@property double compressionRatio;
@end
@implementation EMImageMessageBody
- (instancetype)initWithLocalPath:(NSString *)path displayName:(NSString *)name {
    return [super init];
}
- (instancetype)initWithGifFilePath:(NSString *)path displayName:(NSString *)name {
    if ((self = [self initWithLocalPath:path displayName:name])) {
        self.isGif = YES;
        self.isOriginalImage = YES;
    }
    return self;
}
- (void)setSize:(CGSize)size {
    _size = size;
    self.sizeWritten = YES;
}
@end

@interface LocalFileHandler : NSObject
@end
@implementation LocalFileHandler
+ (NSString *)reset:(NSString *)path { return path; }
@end
@interface ExtSdkConvertHelper : NSObject
@end
@implementation ExtSdkConvertHelper
+ (int)downloadStatusFromInt:(int)value { return value; }
+ (int)downloadStatusToInt:(int)value { return value; }
@end

#include "ImageJson.inc"

static void check(NSDictionary *input, BOOL gif, double ratio, BOOL sizeWritten, CGSize size) {
    EMImageMessageBody *body = (id)[EMImageMessageBody fromJsonObject:input];
    NSDictionary *output = [body toJsonObject];
    if (body.isGif != gif || ![output[@"isGif"] isEqual:@(gif)] || body.compressionRatio != ratio ||
        body.sizeWritten != sizeWritten || !CGSizeEqualToSize(body.size, size)) {
        NSLog(@"Unexpected image conversion: input=%@ output=%@ ratio=%g sizeWritten=%d", input, output,
              body.compressionRatio, body.sizeWritten);
        exit(1);
    }
}

int main(void) {
    @autoreleasepool {
        NSDictionary *gif = @{@"isGif": @YES, @"sendOriginalImage": @NO, @"localPath": @"image.gif"};
        check(gif, YES, 1.0, NO, CGSizeZero);
        for (NSDictionary *dimensions in @[
            @{@"width": @640}, @{@"height": @480}, @{@"width": @0, @"height": @0},
            @{@"width": @640, @"height": @0}, @{@"width": @0, @"height": @480},
            @{@"width": @(-1), @"height": @480}, @{@"width": @640, @"height": @(INFINITY)},
            @{@"width": NSNull.null, @"height": @480}
        ]) {
            NSMutableDictionary *input = [gif mutableCopy];
            [input addEntriesFromDictionary:dimensions];
            check(input, YES, 1.0, NO, CGSizeZero);
        }
        NSMutableDictionary *valid = [gif mutableCopy];
        [valid addEntriesFromDictionary:@{@"width": @640, @"height": @480}];
        check(valid, YES, 1.0, YES, CGSizeMake(640, 480));
        check(@{@"localPath": @"image.jpg", @"sendOriginalImage": @NO, @"width": @640, @"height": @0},
              NO, 0.6, YES, CGSizeMake(640, 0));
        check(@{@"localPath": @"image.jpg", @"isGif": @NO, @"sendOriginalImage": @YES, @"width": @640, @"height": @480},
              NO, 1.0, YES, CGSizeMake(640, 480));
    }
    return 0;
}
