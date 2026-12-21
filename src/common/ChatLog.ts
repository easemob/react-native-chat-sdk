import type { InspectOptions } from 'util';

export type PrintFunctionType = (
  type: string,
  message?: any,
  ...optionalParams: any[]
) => void;

/**
 * SDK 日志类，封装了 `console` 的日志输出、计数和计时等功能。
 * 以下 `console` 示例和 `@since` 版本号来自 Node.js，并非 SDK 的版本号。实际输出取决于运行环境。
 */
export class ChatLog {
  /**
   * 如果 `value` 为假值（[falsy](https://developer.mozilla.org/en-US/docs/Glossary/Falsy)）或未传入，`console.assert()` 会输出一条消息，不影响后续代码的执行。
   * 输出始终以 `"Assertion failed"` 开头。如果传入了 `message`，则使用 `util.format()` 对其进行格式化。
   *
   * 如果 `value` 为真值（[truthy](https://developer.mozilla.org/en-US/docs/Glossary/Truthy)），则不执行任何操作。
   *
   * ```js
   * console.assert(true, 'does nothing');
   *
   * console.assert(false, 'Whoops %s work', 'didn\'t');
   * // Assertion failed: Whoops didn't work
   *
   * console.assert();
   * // Assertion failed
   * ```
   * @since v0.1.101
   * @param value 要检查的断言条件。
   * @param message 断言失败时的错误消息。除 `value` 外的所有参数都用于生成该消息。
   */
  assert(value: any, message?: string, ...optionalParams: any[]): void {
    if (this._enableLog) {
      console.assert(value, message, ...optionalParams);
    }
  }
  /**
   * 当标准输出 `stdout` 连接到终端（TTY）时，`console.clear()` 会尝试清屏，否则不执行任何操作。
   *
   * `console.clear()` 的具体行为因操作系统和终端类型而异。在大多数 Linux 系统上，其效果类似于 Shell 命令 `clear`。
   * 在 Windows 上，它只清除运行 Node.js 的终端当前可见区域内的输出。
   * @since v8.3.0
   */
  clear(): void {
    if (this._enableLog) {
      console.clear();
    }
  }
  /**
   * 为每个 `label` 维护一个独立的计数器，并向 `stdout` 输出使用该标签调用 `console.count()` 的累计次数。
   *
   * ```js
   * > console.count()
   * default: 1
   * undefined
   * > console.count('default')
   * default: 2
   * undefined
   * > console.count('abc')
   * abc: 1
   * undefined
   * > console.count('xyz')
   * xyz: 1
   * undefined
   * > console.count('abc')
   * abc: 2
   * undefined
   * > console.count()
   * default: 3
   * undefined
   * >
   * ```
   * @since v8.3.0
   * @param label 计数器的显示标签。
   */
  count(label?: string): void {
    if (this._enableLog) {
      console.count(label);
    }
  }
  /**
   * 将 `label` 对应的计数器清零。
   *
   * ```js
   * > console.count('abc');
   * abc: 1
   * undefined
   * > console.countReset('abc');
   * undefined
   * > console.count('abc');
   * abc: 1
   * undefined
   * >
   * ```
   * @since v8.3.0
   * @param label 计数器的显示标签。
   */
  countReset(label?: string): void {
    if (this._enableLog) {
      console.countReset(label);
    }
  }
  /**
   * `console.debug()` 是 {@link log} 的别名。
   * @since v8.0.0
   */
  debug(message?: any, ...optionalParams: any[]): void {
    this._printf('debug', console.debug, message, ...optionalParams);
  }
  /**
   * 使用 `util.inspect()` 将 `obj` 转换为字符串并输出到 `stdout`。
   * 此方法不会调用 `obj` 上自定义的 `inspect()` 函数。
   * @since v0.1.101
   */
  dir(obj: any, options?: InspectOptions): void {
    if (this._enableLog) {
      console.dir(obj, options);
    }
  }
  /**
   * 将收到的参数传给 `console.log()`，不对输出进行 XML 格式化。
   * @since v8.0.0
   */
  dirxml(...data: any[]): void {
    if (this._enableLog) {
      console.dirxml(...data);
    }
  }
  /**
   * 向标准错误流 `stderr` 输出消息并换行。可传入多个参数，第一个参数为主消息，其余参数用于替换占位符，
   * 用法类似于 [`printf(3)`](http://man7.org/linux/man-pages/man3/printf.3.html)。所有参数都会传给 `util.format()`。
   *
   * ```js
   * const code = 5;
   * console.error('error #%d', code);
   * // Prints: error #5, to stderr
   * console.error('error', code);
   * // Prints: error 5, to stderr
   * ```
   *
   * 如果第一个字符串中没有格式占位符（如 `%d`），则对每个参数调用 `util.inspect()`，再拼接得到的字符串。
   * 详见 `util.format()`。
   * @since v0.1.100
   */
  error(message?: any, ...optionalParams: any[]): void {
    this._printf('error', console.error, message, ...optionalParams);
  }
  /**
   * 将后续各行的缩进增加 `groupIndentation` 个空格。
   *
   * 如果传入一个或多个 `label`，则先按原缩进输出这些标签。
   * @since v8.5.0
   */
  group(...label: any[]): void {
    if (this._enableLog) {
      console.group(...label);
    }
  }
  /**
   * {@link group} 的别名。
   * @since v8.5.0
   */
  groupCollapsed(...label: any[]): void {
    if (this._enableLog) {
      console.groupCollapsed(...label);
    }
  }
  /**
   * 将后续各行的缩进减少 `groupIndentation` 个空格。
   * @since v8.5.0
   */
  groupEnd(): void {
    if (this._enableLog) {
      console.groupEnd();
    }
  }
  /**
   * `console.info()` 是 {@link log} 的别名。
   * @since v0.1.100
   */
  info(message?: any, ...optionalParams: any[]): void {
    this._printf('info', console.info, message, ...optionalParams);
  }
  /**
   * 向标准输出流 `stdout` 输出消息并换行。可传入多个参数，第一个参数为主消息，其余参数用于替换占位符，
   * 用法类似于 [`printf(3)`](http://man7.org/linux/man-pages/man3/printf.3.html)。所有参数都会传给 `util.format()`。
   *
   * ```js
   * const count = 5;
   * console.log('count: %d', count);
   * // Prints: count: 5, to stdout
   * console.log('count:', count);
   * // Prints: count: 5, to stdout
   * ```
   *
   * 详见 `util.format()`。
   * @since v0.1.100
   */
  log(message?: any, ...optionalParams: any[]): void {
    this._printf('log', console.log, message, ...optionalParams);
  }
  /**
   * 尝试将 `tabularData` 以表格形式输出。每条数据占一行，列由数据的属性或 `properties` 指定。
   * 如果无法将数据解析为表格，则直接输出传入的参数。
   *
   * ```js
   * // These can't be parsed as tabular data
   * console.table(Symbol());
   * // Symbol()
   *
   * console.table(undefined);
   * // undefined
   *
   * console.table([{ a: 1, b: 'Y' }, { a: 'Z', b: 2 }]);
   * // ┌─────────┬─────┬─────┐
   * // │ (index) │  a  │  b  │
   * // ├─────────┼─────┼─────┤
   * // │    0    │  1  │ 'Y' │
   * // │    1    │ 'Z' │  2  │
   * // └─────────┴─────┴─────┘
   *
   * console.table([{ a: 1, b: 'Y' }, { a: 'Z', b: 2 }], ['a']);
   * // ┌─────────┬─────┐
   * // │ (index) │  a  │
   * // ├─────────┼─────┤
   * // │    0    │  1  │
   * // │    1    │ 'Z' │
   * // └─────────┴─────┘
   * ```
   * @since v10.0.0
   * @param properties 要在表格中显示的属性名列表。
   */
  table(tabularData: any, properties?: ReadonlyArray<string>): void {
    if (this._enableLog) {
      console.table(tabularData, properties);
    }
  }
  /**
   * 启动计时器以测量操作耗时。每个计时器由唯一的 `label` 标识。
   * 使用相同的 `label` 调用 {@link timeEnd} 即可停止计时，并以合适的时间单位将耗时输出到 `stdout`。
   * 例如，耗时为 3869 毫秒时，`console.timeEnd()` 显示 `3.869s`。
   * @since v0.1.104
   */
  time(label?: string): void {
    if (this._enableLog) {
      console.time(label);
    }
  }
  /**
   * 停止通过 {@link time} 启动的计时器，并将耗时输出到 `stdout`：
   *
   * ```js
   * console.time('100-elements');
   * for (let i = 0; i < 100; i++) {}
   * console.timeEnd('100-elements');
   * // prints 100-elements: 225.438ms
   * ```
   * @since v0.1.104
   */
  timeEnd(label?: string): void {
    if (this._enableLog) {
      console.timeEnd(label);
    }
  }
  /**
   * 向 `stdout` 输出自调用 {@link time} 启动计时器以来的耗时，以及通过 `data` 传入的其他数据：
   *
   * ```js
   * console.time('process');
   * const value = expensiveProcess1(); // Returns 42
   * console.timeLog('process', value);
   * // Prints "process: 365.227ms 42".
   * doExpensiveProcess2(value);
   * console.timeEnd('process');
   * ```
   * @since v10.7.0
   */
  timeLog(label?: string, ...data: any[]): void {
    if (this._enableLog) {
      console.timeLog(label, ...data);
    }
  }
  /**
   * 向 `stderr` 依次输出字符串 `'Trace: '`、经 `util.format()` 格式化的消息和当前代码位置的调用栈。
   *
   * ```js
   * console.trace('Show me');
   * // Prints: (stack trace will vary based on where trace is called)
   * //  Trace: Show me
   * //    at repl:2:9
   * //    at REPLServer.defaultEval (repl.js:248:27)
   * //    at bound (domain.js:287:14)
   * //    at REPLServer.runBound [as eval] (domain.js:300:12)
   * //    at REPLServer.<anonymous> (repl.js:412:12)
   * //    at emitOne (events.js:82:20)
   * //    at REPLServer.emit (events.js:169:7)
   * //    at REPLServer.Interface._onLine (readline.js:210:10)
   * //    at REPLServer.Interface._line (readline.js:549:8)
   * //    at REPLServer.Interface._ttyWrite (readline.js:826:14)
   * ```
   * @since v0.1.104
   */
  trace(message?: any, ...optionalParams: any[]): void {
    this._printf('trace', console.trace, message, ...optionalParams);
  }
  /**
   * `console.warn()` 是 {@link error} 的别名。
   * @since v0.1.100
   */
  warn(message?: any, ...optionalParams: any[]): void {
    this._printf('warn', console.warn, message, ...optionalParams);
  }
  // --- Inspector mode only ---
  /**
   * 启动 JavaScript CPU 性能分析，可指定标签。仅在调试器中显示结果。
   */
  profile(label?: string): void {
    if (this._enableLog) {
      console.profile(label);
    }
  }
  /**
   * 如果已启动 JavaScript CPU 性能分析，则停止当前分析并将报告输出到调试器的 Profiles 面板。
   * 仅在调试器中显示结果。
   */
  profileEnd(label?: string): void {
    if (this._enableLog) {
      console.profileEnd(label);
    }
  }
  /**
   * 在调试器的 Timeline 面板中添加一个标签为 `label` 的事件。该事件仅在调试器中显示。
   */
  timeStamp(label?: string): void {
    if (this._enableLog) {
      console.timeStamp(label);
    }
  }

  private _enableLog = true;

  set enableLog(is: boolean) {
    this._enableLog = is;
  }

  get enableLog(): boolean {
    return this._enableLog;
  }

  private _enableTimestamp = true;

  set enableTimestamp(is: boolean) {
    this._enableTimestamp = is;
  }

  get enableTimestamp(): boolean {
    return this._enableTimestamp;
  }

  private _tag = '[chat]';

  set tag(tag: string) {
    this._tag = tag;
  }

  get tag(): string {
    return this._tag;
  }

  private _h: PrintFunctionType | undefined;

  set handler(h: PrintFunctionType) {
    this._h = h;
  }

  private _ft(): string {
    const date = new Date();
    const y = date.getFullYear();
    const m =
      (date.getMonth() + 1).toString().length < 2
        ? `0${date.getMonth() + 1}`
        : date.getMonth() + 1;
    const d =
      date.getDate().toString().length < 2
        ? `0${date.getDate()}`
        : date.getDate();
    const h =
      date.getHours().toString().length < 2
        ? `0${date.getHours()}`
        : date.getHours();
    const mm =
      date.getMinutes().toString().length < 2
        ? `0${date.getMinutes()}`
        : date.getMinutes();
    const s =
      date.getSeconds().toString().length < 2
        ? `0${date.getSeconds()}`
        : date.getSeconds();
    const z =
      date.getMilliseconds().toString().length < 3
        ? date.getMilliseconds().toString().length < 2
          ? `00${date.getMilliseconds()}`
          : `0${date.getMilliseconds()}`
        : date.getMilliseconds();
    return `${y}${m}${d}-${h}${mm}${s}.${z}`;
  }

  private _printf(
    type: string,
    f: PrintFunctionType,
    message?: any,
    ...optionalParams: any[]
  ): void {
    if (this._enableLog) {
      if (this.tag.length > 0) {
        if (this.enableTimestamp === true) {
          f(this.tag, this._ft(), message, ...optionalParams);
        } else {
          f(this.tag, message, ...optionalParams);
        }
      } else {
        if (this.enableTimestamp === true) {
          f(this._ft(), message, ...optionalParams);
        } else {
          f(message, ...optionalParams);
        }
      }
      if (this._h) {
        this._h(type, message, ...optionalParams);
      }
    }
  }
}
