import type { ReactNode } from "react";
import sanitizeHtml from "sanitize-html";

export function RichTextDescription(props: {
  untrustedHTML: string;
}): ReactNode {
  const { untrustedHTML } = props;
  // Google Calendar returns:
  // <a>
  // <b>
  // <i>
  // <ul>
  // <ul>/<ol>/<li>
  // <br> instead of <p>, unfortunately
  const sanitizedHTML = sanitizeHtml(untrustedHTML);
  return <div dangerouslySetInnerHTML={{ __html: sanitizedHTML }} />;
}
