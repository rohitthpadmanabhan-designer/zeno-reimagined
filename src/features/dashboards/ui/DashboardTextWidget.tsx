import Markdown from "react-markdown";
import remarkBreaks from "remark-breaks";

/**
 * The rendered body of a `widget_type: "text"` dashboard card — the markdown
 * note from `config.text`, per the Figma "text widget" frame (14px/1.5 body,
 * 16px medium headings, spaced bullets). The white surface and borders come
 * from the enclosing card; this is just the padded prose. remark-breaks
 * matches the chat's markdown handling, since notes are typically
 * agent-authored.
 */
export default function DashboardTextWidget({
  text,
  print = false,
}: {
  text: string;
  /** The export rendering: flush with the section, like every other widget. */
  print?: boolean;
}) {
  return (
    <div
      className={`text-[14px] leading-[1.5] text-[#131619] [&_h1]:text-[16px] [&_h1]:font-medium [&_h2]:text-[16px] [&_h2]:font-medium [&_h3]:text-[16px] [&_h3]:font-medium [&_h4]:text-[16px] [&_h4]:font-medium [&_strong]:text-[16px] [&_strong]:font-medium [&_li_strong]:text-[14px] [&>*:not(:last-child)]:mb-[12px] [&_ul]:pl-[20px] [&_ol]:pl-[20px] [&_li:not(:last-child)]:mb-[12px] [&_a]:underline [&_a]:text-primary ${
        print ? "px-0 py-[12px]" : "px-[20px] py-[20px]"
      }`}
    >
      <Markdown remarkPlugins={[remarkBreaks]}>{text}</Markdown>
    </div>
  );
}
