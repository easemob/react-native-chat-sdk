/**
 * RTC Token 信息类，用于保存用户的声网 UID、RTC Token 字符串及其过期时间戳。
 */
export class ChatRTCTokenInfo {
  rtcToken: string;
  expireTimeStamp: number;
  uid: number;

  /**
   * 创建 RTC Token 信息实例。
   *
   * @param params RTC Token 信息：
   * - `rtcToken`：RTC Token 字符串。
   * - `expireTimeStamp`：RTC Token 的过期时间戳。
   * - `uid`：用户在声网 RTC 中的 UID。
   */
  constructor(params: {
    rtcToken: string;
    expireTimeStamp: number;
    uid: number;
  }) {
    this.rtcToken = params.rtcToken;
    this.expireTimeStamp = params.expireTimeStamp;
    this.uid = params.uid;
  }
}
