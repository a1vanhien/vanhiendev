/**
 * The DOM guard script.
 *
 * WHY THIS EXISTS
 * ---------------
 * Microsoft Edge (and Chrome) ship a *built-in* translator that detects the
 * page language and, when it decides to translate, rewrites the text nodes
 * of the document **behind React's back**. React 19 keeps a pointer to the
 * DOM node that should come *before* the node it wants to insert; when the
 * translator replaces that node, the pointer dangles and the next render
 * throws:
 *
 *     NotFoundError: Failed to execute 'insertBefore' on 'Node':
 *     The node before which the new node is to be inserted is not a child of
 *     this node.
 *
 * The crash takes down the whole React tree — in the admin dashboard it
 * surfaced through the error boundary as "Something went wrong".
 *
 * The script below makes the insertion **fault-tolerant**: if the reference
 * node has disappeared (because something else mutated the DOM), the new node
 * is appended instead of throwing. The render still lands; the order may be
 * off by a node in the rare case a third party rewrote the markup.
 *
 * It is deliberately defensive: the patch is installed once, it only catches
 * the specific `NotFoundError`, and every other error is re-thrown unchanged.
 */
export const domGuardScript = `
(function () {
  if (window.__domGuardInstalled) return;
  window.__domGuardInstalled = true;

  var proto = window.Node && window.Node.prototype;
  if (!proto || !proto.insertBefore) return;

  var originalInsertBefore = proto.insertBefore;

  proto.insertBefore = function (newNode, referenceNode) {
    try {
      return originalInsertBefore.call(this, newNode, referenceNode);
    } catch (error) {
      // The reference node is gone (third-party DOM mutation, e.g. the
      // browser's built-in translator). Append instead of crashing.
      if (error && error.name === 'NotFoundError') {
        return originalInsertBefore.call(this, newNode, null);
      }
      throw error;
    }
  };
})();
`;
