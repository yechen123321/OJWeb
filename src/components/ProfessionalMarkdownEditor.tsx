import React, { useRef, useState } from "react";
import { Button, Tooltip } from "antd";
import {
  BoldOutlined,
  ItalicOutlined,
  StrikethroughOutlined,
  CodeOutlined,
  LinkOutlined,
  PictureOutlined,
  OrderedListOutlined,
  UnorderedListOutlined,
  TableOutlined,
  FileTextOutlined,
  MinusOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
} from "@ant-design/icons";
import Editor, { loader } from "@monaco-editor/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github.css";

loader.config({ monaco: undefined });

interface Props {
  value: string;
  onChange: (v: string) => void;
  onSubmit?: () => void;
  submitText?: string;
  height?: string | number;
}

const ProfessionalMarkdownEditor: React.FC<Props> = ({
  value,
  onChange,
  onSubmit,
  submitText = "发布",
  height = 500,
}) => {
  const editorRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<"edit" | "preview" | "split">("split");
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // 获取弹出层容器
  const getPopupContainer = () => {
    return containerRef.current || document.body;
  };

  const onMount = (editor: any) => {
    editorRef.current = editor;
  };

  // 获取当前选中的文本
  const getSelection = () => {
    if (!editorRef.current) return { text: "", start: 0, end: 0 };
    const selection = editorRef.current.getSelection();
    const model = editorRef.current.getModel();
    const start = model.getOffsetAt(selection.getStartPosition());
    const end = model.getOffsetAt(selection.getEndPosition());
    const text = model.getValueInRange(selection);
    return { text, start, end, selection };
  };

  // 替换选中文本
  const replaceSelection = (before: string, after: string = "", placeholder: string = "") => {
    if (!editorRef.current) return;
    const { text, selection } = getSelection();
    const model = editorRef.current.getModel();
    const selectedText = text || placeholder;
    const newText = before + selectedText + after;
    const edit = {
      range: selection,
      text: newText,
    };
    editorRef.current.executeEdits("markdown-toolbar", [edit]);
    // 设置光标位置
    const position = editorRef.current.getPosition();
    if (position) {
      const newOffset = model.getOffsetAt(position) + before.length + selectedText.length;
      const newPosition = model.getPositionAt(newOffset);
      editorRef.current.setPosition(newPosition);
    }
    editorRef.current.focus();
  };

  // 工具栏操作
  const insertBold = () => {
    replaceSelection("**", "**", "粗体文本");
  };

  const insertItalic = () => {
    replaceSelection("*", "*", "斜体文本");
  };

  const insertStrikethrough = () => {
    replaceSelection("~~", "~~", "删除线文本");
  };

  const insertCode = () => {
    replaceSelection("`", "`", "代码");
  };

  const insertCodeBlock = () => {
    if (!editorRef.current) {
      onChange((value || "") + "\n\n```\n// 代码块\n```\n");
      return;
    }
    const model = editorRef.current.getModel();
    const position = editorRef.current.getPosition();
    if (!position) {
      onChange((value || "") + "\n\n```\n// 代码块\n```\n");
      return;
    }
    const offset = model.getOffsetAt(position);
    const before = value.substring(0, offset);
    const after = value.substring(offset);
    const newValue = before + "\n```\n// 代码块\n```\n" + after;
    onChange(newValue);
    // 设置光标位置到代码块内部
    setTimeout(() => {
      if (editorRef.current) {
        const newOffset = offset + 5; // ```\n 是 4 个字符，再加 1 到下一行
        const newPosition = model.getPositionAt(newOffset);
        editorRef.current.setPosition(newPosition);
        editorRef.current.focus();
      }
    }, 0);
  };

  const insertLink = () => {
    replaceSelection("[", "](url)", "链接文本");
  };

  const insertImage = () => {
    replaceSelection("![", "](url)", "图片描述");
  };

  const insertUnorderedList = () => {
    const { text } = getSelection();
    if (!text) {
      replaceSelection("- ", "", "列表项");
    } else {
      const lines = text.split("\n");
      const formatted = lines.map((line) => (line.trim() ? "- " + line.trim() : line)).join("\n");
      replaceSelection(formatted);
    }
  };

  const insertOrderedList = () => {
    const { text } = getSelection();
    if (!text) {
      replaceSelection("1. ", "", "列表项");
    } else {
      const lines = text.split("\n").filter((line) => line.trim());
      const formatted = lines.map((line, idx) => `${idx + 1}. ${line.trim()}`).join("\n");
      replaceSelection(formatted);
    }
  };

  const insertTable = () => {
    const table = `| 列1 | 列2 | 列3 |
|-----|-----|-----|
| 数据1 | 数据2 | 数据3 |
| 数据4 | 数据5 | 数据6 |`;
    const { selection } = getSelection();
    if (!editorRef.current) return;
    const edit = {
      range: selection,
      text: table,
    };
    editorRef.current.executeEdits("markdown-toolbar", [edit]);
    editorRef.current.focus();
  };

  const insertBlockquote = () => {
    const { text } = getSelection();
    if (!text) {
      replaceSelection("> ", "", "引用文本");
    } else {
      const lines = text.split("\n");
      const formatted = lines.map((line) => (line.trim() ? "> " + line.trim() : line)).join("\n");
      replaceSelection(formatted);
    }
  };

  const insertHorizontalRule = () => {
    replaceSelection("\n---\n", "");
  };

  const toolbarButtons = [
    { icon: <BoldOutlined />, onClick: insertBold, tooltip: "粗体 (Ctrl+B)" },
    { icon: <ItalicOutlined />, onClick: insertItalic, tooltip: "斜体 (Ctrl+I)" },
    { icon: <StrikethroughOutlined />, onClick: insertStrikethrough, tooltip: "删除线" },
    { icon: <CodeOutlined />, onClick: insertCode, tooltip: "行内代码" },
    { icon: <CodeOutlined style={{ fontSize: "16px", fontWeight: "bold" }} />, onClick: insertCodeBlock, tooltip: "代码块" },
    { divider: true },
    { icon: <LinkOutlined />, onClick: insertLink, tooltip: "链接" },
    { icon: <PictureOutlined />, onClick: insertImage, tooltip: "图片" },
    { divider: true },
    { icon: <UnorderedListOutlined />, onClick: insertUnorderedList, tooltip: "无序列表" },
    { icon: <OrderedListOutlined />, onClick: insertOrderedList, tooltip: "有序列表" },
    { icon: <TableOutlined />, onClick: insertTable, tooltip: "表格" },
    { icon: <FileTextOutlined />, onClick: insertBlockquote, tooltip: "引用" },
    { icon: <MinusOutlined />, onClick: insertHorizontalRule, tooltip: "分隔线" },
  ];

  return (
    <div
      className={`flex flex-col border border-gray-200 rounded-lg overflow-hidden ${
        isFullscreen ? "fixed inset-0 z-50 bg-white" : ""
      }`}
    >
      {/* 工具栏 */}
      <div className="flex items-center gap-1 p-2 border-b border-gray-200 bg-gray-50 flex-wrap">
        {toolbarButtons.map((btn, idx) => {
          if (btn.divider) {
            return <div key={idx} className="w-px h-5 bg-gray-300 mx-1" />;
          }
          return (
            <Tooltip
              key={idx}
              title={btn.tooltip}
              getPopupContainer={getPopupContainer}
              autoAdjustOverflow
            >
              <Button
                type="text"
                size="small"
                icon={btn.icon}
                onClick={btn.onClick}
                className="hover:bg-gray-200"
              />
            </Tooltip>
          );
        })}
        <div className="flex-1" />
        {/* 视图切换 */}
        <div className="flex gap-1">
          <Tooltip title="编辑" getPopupContainer={getPopupContainer} autoAdjustOverflow>
            <Button
              type={viewMode === "edit" ? "primary" : "text"}
              size="small"
              onClick={() => setViewMode("edit")}
            >
              编辑
            </Button>
          </Tooltip>
          <Tooltip title="分屏" getPopupContainer={getPopupContainer} autoAdjustOverflow>
            <Button
              type={viewMode === "split" ? "primary" : "text"}
              size="small"
              onClick={() => setViewMode("split")}
            >
              分屏
            </Button>
          </Tooltip>
          <Tooltip title="预览" getPopupContainer={getPopupContainer} autoAdjustOverflow>
            <Button
              type={viewMode === "preview" ? "primary" : "text"}
              size="small"
              onClick={() => setViewMode("preview")}
            >
              预览
            </Button>
          </Tooltip>
          <Tooltip
            title={isFullscreen ? "退出全屏" : "全屏"}
            getPopupContainer={getPopupContainer}
            autoAdjustOverflow
          >
            <Button
              type="text"
              size="small"
              icon={isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
              onClick={() => setIsFullscreen(!isFullscreen)}
            />
          </Tooltip>
        </div>
      </div>

      {/* 编辑器区域 */}
      <div
        className="flex flex-1"
        style={isFullscreen ? { height: "calc(100vh - 120px)" } : { height }}
      >
        {/* 编辑区域 */}
        {(viewMode === "edit" || viewMode === "split") && (
          <div
            className={viewMode === "split" ? "w-1/2 border-r border-gray-200" : "w-full"}
            style={{ height: "100%" }}
          >
            <Editor
              height="100%"
              language="markdown"
              value={value}
              onChange={(v) => onChange(v || "")}
              onMount={onMount}
              theme="vs"
              options={{
                fontSize: 14,
                minimap: { enabled: false },
                wordWrap: "on",
                lineNumbers: "off",
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 12, bottom: 12 },
                suggestOnTriggerCharacters: false,
                quickSuggestions: false,
                occurrencesHighlight: false,
                selectionHighlight: false,
              }}
            />
          </div>
        )}

        {/* 预览区域 */}
        {(viewMode === "preview" || viewMode === "split") && (
          <div
            className={`${viewMode === "split" ? "w-1/2" : "w-full"} overflow-auto`}
            style={{ height: "100%", padding: "16px" }}
          >
            <div className="prose prose-sm max-w-none select-text">
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                {value || "_暂无内容_"}
              </ReactMarkdown>
            </div>
          </div>
        )}
      </div>

      {/* 发布按钮 */}
      {onSubmit && (
        <div className="p-3 border-t border-gray-200 bg-gray-50 text-right">
          <Button type="primary" onClick={onSubmit}>
            {submitText}
          </Button>
        </div>
      )}
    </div>
  );
};

export default ProfessionalMarkdownEditor;

