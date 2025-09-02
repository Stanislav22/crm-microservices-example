import * as sanitizeHtml from 'sanitize-html';

export function sanitizeHtmlInput(value: string): string {
  return sanitizeHtml(value, {
    allowedTags: [
      'b',
      'i',
      'em',
      'strong',
      'u',
      'del',
      's',
      'p',
      'ol',
      'ul',
      'li',
      'a',
      'br',
      'span',
      'img',
      'div',
    ],
    nonBooleanAttributes: ['style'],
    allowedAttributes: {
      p: ['style'],
      a: ['href', 'target', 'rel', 'contenteditable', 'data-user-id'],
      span: ['style'],
      img: ['src', 'alt', 'width', 'height', 'class', 'id', 'style'],
    },
    allowedStyles: {
      '*': {
        color: [/^#(0x)?[0-9a-f]+$/i, /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/],
        'text-align': [/^left$/, /^right$/, /^center$/],
      },
    },
  });
}
