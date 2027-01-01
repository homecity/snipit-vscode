'use strict';

function pasteNotice(burnAfterRead, openedInNewTab) {
  if (burnAfterRead === true) {
    return {
      level: 'warning',
      message: openedInNewTab
        ? 'Snippet opened. This link was burn-after-read and will not open again.'
        : 'Snippet inserted. This link was burn-after-read and will not open again.'
    };
  }

  return {
    level: 'info',
    message: openedInNewTab ? '✓ Snippet opened in new tab' : '✓ Snippet inserted'
  };
}

module.exports = { pasteNotice };
