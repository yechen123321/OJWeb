import React, { useState, useMemo } from "react";
import { List, Avatar, Tag, Button, Segmented, Card, message, Typography, Input, Select } from "antd";
import { UserOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import ProfessionalMarkdownEditor from "./ProfessionalMarkdownEditor";

interface SolutionItem {
  id: number;
  title: string;
  author: string;
  authorAvatar?: string;
  createdAt: string;
  tags: string[];
  content: string;
}

// Mock 数据
const mockSolutions: SolutionItem[] = [
  {
    id: 1,
    title: "双指针解法，时间复杂度 O(n)",
    author: "Alice",
    createdAt: "2025-01-15 10:30",
    tags: ["双指针", "哈希表"],
    content: `## 思路
使用双指针或者哈希表都可以解决这个问题。

### 方法一：双指针
\`\`\`typescript
function twoSum(nums: number[], target: number): number[] {
  // 实现代码
}
\`\`\``,
  },
  {
    id: 2,
    title: "哈希表解法，空间换时间",
    author: "Bob",
    createdAt: "2025-01-14 15:20",
    tags: ["哈希表"],
    content: `## 思路
使用哈希表可以降低时间复杂度...`,
  },
  {
    id: 3,
    title: "我的题解：简洁版本",
    author: "你",
    createdAt: "2025-01-13 09:15",
    tags: ["简洁"],
    content: `这是我的题解...`,
  },
];

interface Props {
  problemId?: number;
}

const SolutionList: React.FC<Props> = ({ problemId }) => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<"all" | "mine">("all");
  const [showEditor, setShowEditor] = useState(false);
  const [editorContent, setEditorContent] = useState("");
  const [editorTitle, setEditorTitle] = useState("");
  const [editorTags, setEditorTags] = useState<string[]>([]);
  const [solutions, setSolutions] = useState<SolutionItem[]>(mockSolutions);

  const handleSolutionClick = (solution: SolutionItem, e?: React.MouseEvent) => {
    // 阻止事件冒泡，避免触发其他点击事件
    e?.stopPropagation();
    if (problemId) {
      navigate(`/problems/${problemId}/solutions/${solution.id}`, {
        state: { solution, problemId },
      });
    }
  };

  // 过滤显示我的发布或全部
  const displayedSolutions = useMemo(() => {
    if (viewMode === "mine") {
      return solutions.filter((s) => s.author === "你");
    }
    return solutions;
  }, [viewMode, solutions]);

  const handlePublish = () => {
    if (!editorTitle.trim()) {
      message.warning("请输入题解标题");
      return;
    }
    if (!editorContent.trim()) {
      message.warning("请输入题解内容");
      return;
    }
    const newSolution: SolutionItem = {
      id: Date.now(),
      title: editorTitle.trim(),
      author: "你",
      createdAt: new Date().toLocaleString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }),
      tags: editorTags,
      content: editorContent,
    };
    setSolutions((prev) => [newSolution, ...prev]);
    setEditorTitle("");
    setEditorContent("");
    setEditorTags([]);
    setShowEditor(false);
    message.success("发布成功");
  };

  return (
    <div className="h-full flex flex-col">
      {/* 顶部控制栏 */}
      <div className="flex items-center justify-between mb-3">
        <Segmented
          size="small"
          value={viewMode}
          onChange={(v) => setViewMode(v as "all" | "mine")}
          options={[
            { label: "全部", value: "all" },
            { label: "我的发布", value: "mine" },
          ]}
        />
        <Button
          type="primary"
          size="small"
          onClick={() => setShowEditor(!showEditor)}
        >
          {showEditor ? "取消发布" : "发布题解"}
        </Button>
      </div>

      {/* 编辑器区域 */}
      {showEditor && (
        <Card className="mb-3" size="small">
          <div className="space-y-3">
            <div>
              <Typography.Text className="text-xs text-gray-600">标题</Typography.Text>
              <input
                type="text"
                value={editorTitle}
                onChange={(e) => setEditorTitle(e.target.value)}
                placeholder="请输入题解标题"
                className="w-full mt-1 px-2 py-1 border border-gray-300 rounded text-sm"
                maxLength={80}
              />
            </div>
            <div>
              <Typography.Text className="text-xs text-gray-600">标签</Typography.Text>
              <Select
                mode="tags"
                value={editorTags}
                onChange={(tags) => setEditorTags(tags)}
                placeholder="输入标签后按回车添加"
                className="w-full mt-1"
                size="small"
              />
            </div>
            <ProfessionalMarkdownEditor
              value={editorContent}
              onChange={setEditorContent}
              onSubmit={handlePublish}
              submitText="发布"
              height={400}
            />
          </div>
        </Card>
      )}

      {/* 题解列表 */}
      <div className="flex-1 overflow-auto">
        <List
          dataSource={displayedSolutions}
          split={false}
          renderItem={(item) => (
            <Card
              key={item.id}
              size="small"
              className="mb-2 hover:shadow-md transition-shadow cursor-pointer"
              bodyStyle={{ padding: "12px" }}
              onClick={() => handleSolutionClick(item)}
            >
              <div className="flex gap-3">
                {/* 左侧头像 */}
                <Avatar
                  icon={<UserOutlined />}
                  src={item.authorAvatar}
                  size={40}
                />
                {/* 右侧内容 */}
                <div className="flex-1 flex flex-col gap-1">
                  {/* 上半部分：标题 */}
                  <div className="text-sm font-medium text-gray-900 leading-5">
                    {item.title}
                  </div>
                  {/* 下半部分：发布时间和标签 */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-gray-500">{item.createdAt}</span>
                    {item.tags.length > 0 && (
                      <>
                        <span className="text-xs text-gray-400">·</span>
                        <div className="flex gap-1 flex-wrap">
                          {item.tags.map((tag, idx) => (
                            <Tag key={idx} className="m-0 text-xs">
                              {tag}
                            </Tag>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          )}
        />
      </div>
    </div>
  );
};

export default SolutionList;

