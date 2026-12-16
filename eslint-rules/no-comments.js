const LINE_BREAK = /[\r\n\u2028\u2029]/;
const NO_SPACE_AFTER = "([{";
const NO_SPACE_BEFORE = ")]},;";

function findEmptyJsxContainer(sourceCode, comment) {
  let node = sourceCode.getNodeByRangeIndex(comment.range[0]);
  while (node && node.type !== "JSXExpressionContainer") node = node.parent;
  if (node && node.expression.type === "JSXEmptyExpression") return node;
  return undefined;
}

function removalRange(text, [start, end]) {
  const lineStart = text.lastIndexOf("\n", start - 1) + 1;
  const newline = text.indexOf("\n", end);
  const lineEnd = newline === -1 ? text.length : newline;
  const before = text.slice(lineStart, start);
  const after = text.slice(end, lineEnd);

  if (before.trim() === "" && after.trim() === "") {
    let removeEnd = newline === -1 ? lineEnd : newline + 1;
    if (lineStart === 0) removeEnd += text.slice(removeEnd).match(/^\s*/)[0].length;
    return { range: [lineStart, removeEnd], text: "" };
  }
  if (after.trim() === "") {
    return { range: [lineStart + before.trimEnd().length, end], text: "" };
  }
  const from = lineStart + before.trimEnd().length;
  if (LINE_BREAK.test(text.slice(start, end))) return { range: [from, end], text: "\n" };
  const prev = text[from - 1] ?? "";
  const next = text[end] ?? "";
  const needsSpace =
    prev.trim() !== "" &&
    next.trim() !== "" &&
    !NO_SPACE_AFTER.includes(prev) &&
    !NO_SPACE_BEFORE.includes(next);
  return { range: [from, end], text: needsSpace ? " " : "" };
}

export default {
  meta: {
    type: "suggestion",
    docs: { description: "禁止在代码中添加注释" },
    fixable: "code",
    schema: [],
    messages: { noComments: "禁止添加注释" },
  },
  create(context) {
    const { sourceCode } = context;
    return {
      Program() {
        for (const comment of sourceCode.getAllComments()) {
          if (comment.type === "Shebang") continue;
          const container = findEmptyJsxContainer(sourceCode, comment);
          const removal = removalRange(sourceCode.text, (container ?? comment).range);
          context.report({
            loc: comment.loc,
            messageId: "noComments",
            fix: (fixer) => fixer.replaceTextRange(removal.range, removal.text),
          });
        }
      },
    };
  },
};
