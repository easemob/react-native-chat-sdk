// Run from the Chinese worktree, even when the script comes from another line.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const ts = require(require.resolve('typescript', { paths: [process.cwd()] }));

const ref = process.argv[2];
if (!ref || ref.startsWith('-')) {
  console.error('Usage: node check-cn-source.js <English commit or tag>');
  process.exit(1);
}
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
const sha = git('rev-parse', '--verify', `${ref}^{commit}`).trim();
const sourceFiles = (output) =>
  output.split('\0').filter((f) => /\.tsx?$/.test(f));
const expected = sourceFiles(
  git('ls-tree', '-rz', '--name-only', sha, '--', 'src')
);
const actual = sourceFiles(
  git(
    'ls-files',
    '-z',
    '--cached',
    '--others',
    '--exclude-standard',
    '--',
    'src'
  )
).filter((file) => fs.existsSync(file));
if (
  !expected.includes('src/index.ts') ||
  expected.sort().join('\0') !== actual.sort().join('\0')
) {
  throw new Error(
    'TypeScript file set differs from the English SDK. Check git status --short -- src'
  );
}

// Compare tree structure as well as token spelling (including literal contents).
// Key comments by declaration position in the tree, not by source line.
function parse(file, text) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  if (source.parseDiagnostics.length) throw new Error(`Parse error: ${file}`);
  const code = [];
  const docs = new Map();
  function visit(node) {
    const children = node
      .getChildren(source)
      .filter((child) => !ts.isJSDoc(child));
    code.push(node.kind);
    if (node.jsDoc?.length) {
      docs.set(code.length, {
        line: source.getLineAndCharacterOfPosition(node.getStart()).line + 1,
        text: node.jsDoc.map((doc) => doc.getText()).join('\n'),
      });
    }
    if (children.length) children.forEach(visit);
    else if (node.kind !== ts.SyntaxKind.SyntaxList) code.push(node.getText());
    code.push(-1);
  }
  visit(source);
  return { code: JSON.stringify(code), docs, source };
}

// Limit translation hints to modules re-exported by the SDK entry point.
const entry = parse('src/index.ts', fs.readFileSync('src/index.ts', 'utf8'));
const modules = new Set(['src/index']);
for (const statement of entry.source.statements) {
  if (ts.isExportDeclaration(statement) && statement.moduleSpecifier) {
    modules.add(path.posix.join('src', statement.moduleSpecifier.text));
  }
}
let checked = 0;
let review = 0;
for (const file of expected) {
  const en = parse(file, git('show', `${sha}:${file}`));
  const cn = parse(file, fs.readFileSync(file, 'utf8'));
  if (en.code !== cn.code) throw new Error(`Non-comment code differs: ${file}`);
  if (!modules.has(file.replace(/\.tsx?$/, ''))) continue;
  for (const [key, doc] of en.docs) {
    checked++;
    const translation = cn.docs.get(key);
    if (!translation || !/\p{Script=Han}/u.test(translation.text)) {
      review++;
      console.warn(
        translation
          ? `${file}:${translation.line} no Chinese text`
          : `${file}:${doc.line} (English) missing JSDoc`
      );
    }
  }
}
console.log(
  `${expected.length} TS files match ${sha}; ${checked} documented declarations, ${review} to review`
);
