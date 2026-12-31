import ts from "typescript";
import { readFileSync } from "node:fs";

// Only localize static UI copy. Never translate terminal output, filenames,
// user prompts, commands, setting values, or text read from session logs.
const translations = JSON.parse(
  readFileSync(new URL("../src/lib/vi.json", import.meta.url), "utf8"),
);
const known = (key) => Object.hasOwn(translations, key);
const attribute =
  /^(label|aria-label|placeholder|desc|description|title|tooltip|emptyText|message|hint|alt|caption|text|subtitle|heading|esc)$/;
const property =
  /^(label|desc|description|title|tooltip|hint|placeholder|message|caption|heading|subtitle)$/;
export function localizedRenderer() {
  return {
    name: "agentdock-localized-copy",
    enforce: "pre",
    transform(code, id) {
      const file = id.replaceAll("\\", "/");
      if (
        !/\/src\/.*\.tsx?$/.test(file) ||
        /\/(?:gallery|node_modules)\/|\.test\.|\/lib\/desktop\.ts$/.test(file)
      )
        return null;
      const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true);
      const changes = [];
      function visit(node) {
        if (ts.isJsxText(node)) {
          const key = node.text.trim().replace(/\s+/g, " ");
          if (known(key)) {
            const start = node.getFullStart() + node.text.indexOf(node.text.trim());
            changes.push([
              start,
              start + node.text.trim().length,
              "{__adText(" + JSON.stringify(key) + ")}",
            ]);
          }
        }
        if (ts.isStringLiteral(node) && known(node.text)) {
          const expr = "__adText(" + JSON.stringify(node.text) + ")";
          let parent = node.parent;
          while (ts.isConditionalExpression(parent) && parent.condition !== node)
            parent = parent.parent;
          if (ts.isJsxExpression(parent)) parent = parent.parent;
          if (
            (ts.isJsxAttribute(parent) && attribute.test(parent.name.getText())) ||
            ts.isJsxElement(parent) ||
            ts.isJsxFragment(parent)
          ) {
            changes.push([
              node.getStart(),
              node.end,
              ts.isJsxAttribute(node.parent) ? "{" + expr + "}" : expr,
            ]);
          } else if (
            ts.isPropertyAssignment(parent) &&
            property.test(parent.name.getText()) &&
            parent.initializer === node
          ) {
            // Settings registries live across language changes. Read the signal at render time.
            changes.push([
              parent.getStart(),
              parent.end,
              "get " + parent.name.getText() + "(){return " + expr + "}",
            ]);
          }
        }
        ts.forEachChild(node, visit);
      }
      visit(source);
      if (!changes.length) return null;
      for (const [start, end, replacement] of changes.reverse())
        code = code.slice(0, start) + replacement + code.slice(end);
      return { code: 'import {tr as __adText} from "@/lib/desktop";\n' + code, map: null };
    },
  };
}
