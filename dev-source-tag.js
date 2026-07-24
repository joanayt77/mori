const path = require("path");

module.exports = function designSourceTagPlugin({ types: t }) {
  return {
    name: "design-source-tag",
    visitor: {
      JSXOpeningElement(nodePath, state) {
        const name = nodePath.node.name;
        if (!t.isJSXIdentifier(name)) return; // skip <Foo.Bar> / namespaced tags
        if (!/^[a-z]/.test(name.name)) return; // host elements only, not components
        const alreadyTagged = nodePath.node.attributes.some(
          (attr) => t.isJSXAttribute(attr) && attr.name && attr.name.name === "data-source",
        );
        if (alreadyTagged) return;
        const filename = state.filename;
        if (!filename) return;
        const relative = path.relative(state.cwd || process.cwd(), filename);
        const line = nodePath.node.loc ? nodePath.node.loc.start.line : 0;
        nodePath.node.attributes.push(
          t.jSXAttribute(t.jSXIdentifier("data-source"), t.stringLiteral(`${relative}:${line}`)),
        );
      },
    },
  };
};
