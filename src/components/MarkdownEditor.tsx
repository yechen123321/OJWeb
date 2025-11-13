import React from "react";
import { Tabs, Input, Button } from "antd";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github.css";

interface Props {
  value: string;
  onChange: (v: string) => void;
  onSubmit?: () => void;
  submitText?: string;
}

const MarkdownEditor: React.FC<Props> = ({ value, onChange, onSubmit, submitText }) => {
  const items = [
    {
      key: "edit",
      label: "编辑",
      children: (
        <Input.TextArea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="支持 Markdown 和 GFM（如表格、任务列表等）"
          autoSize={{ minRows: 6, maxRows: 18 }}
          className="font-mono"
        />
      ),
    },
    {
      key: "preview",
      label: "预览",
      children: (
        <div className="prose max-w-none select-text">
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
            {value || "_暂无内容_"}
          </ReactMarkdown>
        </div>
      ),
    },
  ];

  return (
    <div>
      <Tabs defaultActiveKey="edit" items={items} />
      {onSubmit && (
        <div className="mt-3 text-right">
          <Button type="primary" onClick={onSubmit}>
            {submitText || "发布回复"}
          </Button>
        </div>
      )}
    </div>
  );
};

export default MarkdownEditor;