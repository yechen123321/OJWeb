import React, { useState } from "react";
import { Tabs, Input, Button, Dropdown, Space } from "antd";
import { FullscreenOutlined, FullscreenExitOutlined, DownOutlined } from "@ant-design/icons";
import type { MenuProps } from "antd";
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

// 预设模板
const templates = {
  solution: `## 思路
简要说明解题思路。

## 方法一：方法名称
时间复杂度：O(n)
空间复杂度：O(1)

\`\`\`typescript
// 代码实现
function solution() {
  // 你的代码
}
\`\`\`

## 复杂度分析
- 时间复杂度：O(n)
- 空间复杂度：O(1)

## 相关题目
- 题目1
- 题目2`,

  codeTemplate: `\`\`\`typescript
// TypeScript 代码模板
function solution(input: any): any {
  // 实现代码
  return result;
}
\`\`\``,

  codeTemplateJS: `\`\`\`javascript
// JavaScript 代码模板
function solution(input) {
  // 实现代码
  return result;
}
\`\`\``,

  codeTemplatePython: `\`\`\`python
# Python 代码模板
def solution(input):
    # 实现代码
    return result
\`\`\``,

  codeTemplateCpp: `\`\`\`cpp
// C++ 代码模板
class Solution {
public:
    int solution(vector<int>& nums) {
        // 实现代码
        return result;
    }
};
\`\`\``,

  tableTemplate: `| 列1 | 列2 | 列3 |
|-----|-----|-----|
| 数据1 | 数据2 | 数据3 |
| 数据4 | 数据5 | 数据6 |`,

  listTemplate: `## 要点总结
1. 要点一
2. 要点二
3. 要点三

## 注意事项
- 注意点一
- 注意点二
- 注意点三`,

  codeWithExplain: `\`\`\`typescript
function solution() {
  // 步骤1：说明
  const step1 = ...;
  
  // 步骤2：说明
  const step2 = ...;
  
  return result;
}
\`\`\`

**代码解释：**
- 步骤1的作用...
- 步骤2的作用...`,
};

const MarkdownEditor: React.FC<Props> = ({ value, onChange, onSubmit, submitText }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeTab, setActiveTab] = useState("edit");

  const insertTemplate = (templateKey: keyof typeof templates) => {
    const template = templates[templateKey];
    onChange(value + (value && !value.endsWith("\n") ? "\n\n" : "\n") + template);
    setActiveTab("edit");
  };

  const templateMenuItems: MenuProps["items"] = [
    {
      key: "solution",
      label: "题解模板",
      onClick: () => insertTemplate("solution"),
    },
    {
      type: "divider",
    },
    {
      key: "ts",
      label: "TypeScript 代码",
      onClick: () => insertTemplate("codeTemplate"),
    },
    {
      key: "js",
      label: "JavaScript 代码",
      onClick: () => insertTemplate("codeTemplateJS"),
    },
    {
      key: "python",
      label: "Python 代码",
      onClick: () => insertTemplate("codeTemplatePython"),
    },
    {
      key: "cpp",
      label: "C++ 代码",
      onClick: () => insertTemplate("codeTemplateCpp"),
    },
    {
      type: "divider",
    },
    {
      key: "code-explain",
      label: "代码+解释",
      onClick: () => insertTemplate("codeWithExplain"),
    },
    {
      key: "table",
      label: "表格模板",
      onClick: () => insertTemplate("tableTemplate"),
    },
    {
      key: "list",
      label: "列表模板",
      onClick: () => insertTemplate("listTemplate"),
    },
  ];

  const items = [
    {
      key: "edit",
      label: "编辑",
      children: (
        <Input.TextArea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="支持 Markdown 和 GFM（如表格、任务列表等）"
          autoSize={isFullscreen ? { minRows: 20, maxRows: 40 } : { minRows: 6, maxRows: 18 }}
          className="font-mono"
          style={isFullscreen ? { fontSize: "14px" } : undefined}
        />
      ),
    },
    {
      key: "preview",
      label: "预览",
      children: (
        <div className="prose max-w-none select-text" style={isFullscreen ? { minHeight: "500px" } : undefined}>
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
            {value || "_暂无内容_"}
          </ReactMarkdown>
        </div>
      ),
    },
  ];

  const editorContent = (
    <div className={isFullscreen ? "fixed inset-0 z-50 bg-white p-4 flex flex-col" : ""}>
      {isFullscreen && (
        <div className="mb-2 pb-2 border-b border-gray-200 flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">全屏编辑器</span>
          <Button
            type="text"
            icon={<FullscreenExitOutlined />}
            onClick={() => setIsFullscreen(false)}
          >
            退出全屏
          </Button>
        </div>
      )}
      <div className={isFullscreen ? "flex-1 overflow-hidden" : ""}>
        <div className="flex items-center justify-between mb-2">
          <Dropdown menu={{ items: templateMenuItems }} trigger={["click"]}>
            <Button size="small" type="default">
              <Space>
                插入模板
                <DownOutlined />
              </Space>
            </Button>
          </Dropdown>
          <Button
            type="text"
            size="small"
            icon={isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? "缩小" : "放大"}
          />
        </div>
        <div className={isFullscreen ? "h-full overflow-auto" : ""}>
          <Tabs activeKey={activeTab} onChange={setActiveTab} items={items} />
        </div>
      </div>
      {onSubmit && (
        <div className="mt-3 text-right">
          <Button type="primary" onClick={onSubmit}>
            {submitText || "发布回复"}
          </Button>
        </div>
      )}
    </div>
  );

  return editorContent;
};

export default MarkdownEditor;