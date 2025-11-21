import React, { useMemo, useState } from "react";
import ProblemSolveHeader from "../components/ProblemSolveHeader";
import { Card, Typography, Tag, Avatar, Button, Input, message } from "antd";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github.css";
import { UserOutlined, ArrowLeftOutlined, LikeOutlined, DislikeOutlined } from "@ant-design/icons";
import MarkdownEditor from "../components/MarkdownEditor";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

interface SolutionItem {
  id: number;
  title: string;
  author: string;
  authorAvatar?: string;
  createdAt: string;
  tags: string[];
  content: string;
}

interface CommentItem {
  id: number;
  author: string;
  createdAt: string;
  content: string;
  avatar?: string;
  votes?: number;
  parentId?: number | null;
  children?: CommentItem[];
  // 当子评论回复另一个子评论时，标注被回复者用户名
  repliedToUsername?: string;
}

const SolutionDetail: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id, solutionId } = useParams<{ id: string; solutionId: string }>();

  const solution = useMemo(() => {
    const stateSolution = location.state as { solution?: SolutionItem } | undefined;
    return stateSolution?.solution;
  }, [location.state]);

  // 动态设置页面标题
  useDocumentTitle(solution ? `${solution.title} - 题解详情` : "题解详情");

  // 评论数据
  const [comments, setComments] = useState<CommentItem[]>([
    {
      id: 1,
      author: "Alice",
      createdAt: "2025-01-15 11:00",
      content: "很好的题解，思路清晰！",
      avatar: "https://i.pravatar.cc/80?img=12",
      votes: 5,
      parentId: null,
      children: [
        {
          id: 3,
          author: "Bob",
          createdAt: "2025-01-15 11:30",
          content: "同感，代码也很简洁。",
          avatar: "https://i.pravatar.cc/80?img=22",
          votes: 2,
          parentId: 1,
        },
        {
          id: 4,
          author: "Charlie",
          createdAt: "2025-01-15 12:00",
          content: "回复 @Bob: 确实，这个解法很优雅。",
          avatar: "https://i.pravatar.cc/80?img=32",
          votes: 1,
          parentId: 1,
          repliedToUsername: "Bob",
        },
      ],
    },
    {
      id: 2,
      author: "David",
      createdAt: "2025-01-15 12:30",
      content: "时间复杂度分析很到位。",
      votes: 3,
      parentId: null,
      children: [],
    },
  ]);

  const [commentText, setCommentText] = useState<string>("");
  const [inlineReply, setInlineReply] = useState<Record<number, string>>({});

  // 提交主评论
  const handleSubmitComment = () => {
    const text = commentText.trim();
    if (!text) {
      message.warning("请输入评论内容");
      return;
    }
    const allIds: number[] = [];
    const walk = (arr: CommentItem[]) =>
      arr.forEach((r) => {
        allIds.push(r.id);
        if (r.children) walk(r.children);
      });
    walk(comments);

    const newComment: CommentItem = {
      id: Math.max(0, ...allIds) + 1,
      author: "你",
      createdAt: new Date().toLocaleString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }),
      content: text,
      votes: 0,
      parentId: null,
      children: [],
    };
    setComments((prev) => [newComment, ...prev]);
    setCommentText("");
    message.success("评论已发布");
  };

  // 提交子评论
  const submitChildReply = (targetId: number) => {
    const text = (inlineReply[targetId] || "").trim();
    if (!text) {
      message.warning("请输入回复内容");
      return;
    }
    // 找到目标是主评论还是其子评论
    let topId: number | null = null;
    let repliedTo: string | undefined = undefined;
    const top = comments.find((r) => r.id === targetId);
    if (top) {
      // 目标是主评论
      topId = top.id;
    } else {
      // 目标可能是子评论，需找到其所属主评论
      for (const r of comments) {
        const child = r.children?.find((c) => c.id === targetId);
        if (child) {
          topId = r.id;
          repliedTo = child.author; // 标注被回复者用户名
          break;
        }
      }
    }

    if (!topId) {
      message.error("未找到要回复的评论");
      return;
    }

    const allIds: number[] = [];
    const walk = (arr: CommentItem[]) =>
      arr.forEach((r) => {
        allIds.push(r.id);
        if (r.children) walk(r.children);
      });
    walk(comments);

    const newChild: CommentItem = {
      id: Math.max(0, ...allIds) + 1,
      author: "你",
      createdAt: new Date().toLocaleString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }),
      content: text,
      votes: 0,
      parentId: topId,
      repliedToUsername: repliedTo,
    };

    setComments((prev) =>
      prev.map((r) =>
        r.id === topId
          ? { ...r, children: r.children ? [...r.children, newChild] : [newChild] }
          : r
      )
    );
    setInlineReply((prev) => {
      const { [targetId]: _, ...rest } = prev;
      return rest;
    });
    message.success("回复已发布");
  };

  if (!solution) {
    return (
      <div className="min-h-screen bg-[#F9F9F9] flex flex-col">
        <ProblemSolveHeader
          title={`题目 #${id}`}
          problemId={id ? Number(id) : undefined}
        />
        <div className="pt-12 flex-1 flex items-center justify-center">
          <Card>
            <Typography.Text>题解不存在</Typography.Text>
            <Button
              type="link"
              onClick={() => navigate(`/problems/${id}`)}
              className="ml-2"
            >
              返回题目
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F9F9] flex flex-col">
      <ProblemSolveHeader
        title={`题目 #${id}`}
        problemId={id ? Number(id) : undefined}
      />
      <div className="pt-12 flex-1">
        <div className="max-w-4xl mx-auto px-4 py-6">
          {/* 返回按钮 */}
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(`/problems/${id}`)}
            className="mb-4"
          >
            返回题目
          </Button>

          {/* 题解详情卡片 */}
          <Card className="rounded-xl">
            {/* 题解头部 */}
            <div className="flex gap-4 mb-6 pb-4 border-b border-gray-200">
              <Avatar
                icon={<UserOutlined />}
                src={solution.authorAvatar}
                size={48}
              />
              <div className="flex-1">
                <div className="page-title-wrapper mb-3">
                  <Typography.Title level={3} style={{ margin: 0 }} className="!break-words">
                    {solution.title}
                  </Typography.Title>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-sm text-gray-600">
                    作者：{solution.author}
                  </span>
                  <span className="text-sm text-gray-500">{solution.createdAt}</span>
                  {solution.tags.length > 0 && (
                    <div className="flex gap-1 flex-wrap">
                      {solution.tags.map((tag, idx) => (
                        <Tag key={idx}>{tag}</Tag>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 题解内容 */}
            <div className="prose prose-sm max-w-none select-text">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
              >
                {solution.content}
              </ReactMarkdown>
            </div>
          </Card>

          {/* 评论区 */}
          <Card className="rounded-xl mt-4">
            <Typography.Title level={4} style={{ marginTop: 0, marginBottom: 16 }}>
              评论 ({comments.length})
            </Typography.Title>

            {/* 评论列表 */}
            <div className="space-y-4 mb-6">
              {comments.map((item) => (
                <div key={item.id}>
                  {/* 主评论 */}
                  <Card className="rounded-lg" size="small">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Avatar size={32} src={item.avatar} icon={<UserOutlined />} />
                        <div className="flex flex-col">
                          <span className="font-medium text-sm">{item.author}</span>
                          <span className="text-gray-500 text-xs">{item.createdAt}</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 prose prose-sm max-w-none select-text">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeHighlight]}
                      >
                        {item.content}
                      </ReactMarkdown>
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <Button
                        size="small"
                        icon={<LikeOutlined />}
                        onClick={() =>
                          setComments((prev) =>
                            prev.map((r) =>
                              r.id === item.id ? { ...r, votes: (r.votes ?? 0) + 1 } : r
                            )
                          )
                        }
                      >
                        {item.votes ?? 0}
                      </Button>
                      <Button
                        size="small"
                        icon={<DislikeOutlined />}
                        onClick={() =>
                          setComments((prev) =>
                            prev.map((r) =>
                              r.id === item.id
                                ? { ...r, votes: Math.max(0, (r.votes ?? 0) - 1) }
                                : r
                            )
                          )
                        }
                      >
                        反对
                      </Button>
                      <Button
                        size="small"
                        onClick={() =>
                          setInlineReply((prev) => ({
                            ...prev,
                            [item.id]: prev[item.id] ?? "",
                          }))
                        }
                      >
                        回复
                      </Button>
                    </div>
                    {inlineReply[item.id] !== undefined && (
                      <div className="mt-3">
                        <Input.TextArea
                          value={inlineReply[item.id]}
                          onChange={(e) =>
                            setInlineReply((prev) => ({ ...prev, [item.id]: e.target.value }))
                          }
                          rows={3}
                          placeholder="回复该评论…"
                        />
                        <div className="mt-2 flex items-center gap-2">
                          <Button
                            type="primary"
                            size="small"
                            onClick={() => submitChildReply(item.id)}
                          >
                            发布
                          </Button>
                          <Button
                            size="small"
                            onClick={() =>
                              setInlineReply((prev) => {
                                const { [item.id]: _, ...rest } = prev;
                                return rest;
                              })
                            }
                          >
                            取消
                          </Button>
                        </div>
                      </div>
                    )}
                  </Card>

                  {/* 子评论（第二层） */}
                  {item.children && item.children.length > 0 && (
                    <div className="mt-2 pl-5 border-l-2 border-gray-200 space-y-2">
                      {item.children.map((child) => (
                        <Card key={child.id} className="rounded-lg bg-gray-50" size="small">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Avatar size={28} src={child.avatar} icon={<UserOutlined />} />
                              <div className="flex flex-col">
                                <span className="font-medium text-xs">{child.author}</span>
                                <span className="text-gray-500 text-xs">{child.createdAt}</span>
                              </div>
                            </div>
                          </div>
                          <div className="mt-2 prose prose-sm max-w-none select-text">
                            {child.repliedToUsername && (
                              <p className="text-gray-600 text-xs mb-1">
                                回复 @{child.repliedToUsername}
                              </p>
                            )}
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm]}
                              rehypePlugins={[rehypeHighlight]}
                            >
                              {child.content}
                            </ReactMarkdown>
                          </div>
                          <div className="mt-2 flex items-center gap-2">
                            <Button
                              size="small"
                              icon={<LikeOutlined />}
                              onClick={() =>
                                setComments((prev) =>
                                  prev.map((r) => {
                                    if (r.id === item.id && r.children) {
                                      return {
                                        ...r,
                                        children: r.children.map((c) =>
                                          c.id === child.id
                                            ? { ...c, votes: (c.votes ?? 0) + 1 }
                                            : c
                                        ),
                                      };
                                    }
                                    return r;
                                  })
                                )
                              }
                            >
                              {child.votes ?? 0}
                            </Button>
                            <Button
                              size="small"
                              icon={<DislikeOutlined />}
                              onClick={() =>
                                setComments((prev) =>
                                  prev.map((r) => {
                                    if (r.id === item.id && r.children) {
                                      return {
                                        ...r,
                                        children: r.children.map((c) =>
                                          c.id === child.id
                                            ? { ...c, votes: Math.max(0, (c.votes ?? 0) - 1) }
                                            : c
                                        ),
                                      };
                                    }
                                    return r;
                                  })
                                )
                              }
                            >
                              反对
                            </Button>
                            <Button
                              size="small"
                              onClick={() =>
                                setInlineReply((prev) => ({
                                  ...prev,
                                  [child.id]: prev[child.id] ?? "",
                                }))
                              }
                            >
                              回复
                            </Button>
                          </div>
                          {inlineReply[child.id] !== undefined && (
                            <div className="mt-2">
                              <Input.TextArea
                                value={inlineReply[child.id]}
                                onChange={(e) =>
                                  setInlineReply((prev) => ({
                                  ...prev,
                                  [child.id]: e.target.value,
                                }))
                                }
                                rows={3}
                                placeholder={`回复 ${child.author}…`}
                              />
                              <div className="mt-2 flex items-center gap-2">
                                <Button
                                  type="primary"
                                  size="small"
                                  onClick={() => submitChildReply(child.id)}
                                >
                                  发布
                                </Button>
                                <Button
                                  size="small"
                                  onClick={() =>
                                    setInlineReply((prev) => {
                                      const { [child.id]: _, ...rest } = prev;
                                      return rest;
                                    })
                                  }
                                >
                                  取消
                                </Button>
                              </div>
                            </div>
                          )}
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* 评论编辑器 */}
            <Card size="small" className="bg-gray-50">
              <Typography.Title level={5} style={{ marginTop: 0, marginBottom: 12 }}>
                撰写评论
              </Typography.Title>
              <MarkdownEditor
                value={commentText}
                onChange={setCommentText}
                onSubmit={handleSubmitComment}
                submitText="发布评论"
              />
            </Card>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SolutionDetail;

