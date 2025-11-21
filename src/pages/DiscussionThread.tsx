import React, { useEffect, useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Card, Typography, Tag, message, Avatar, Button, Input } from "antd";
import { useLocation, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github.css";
import MarkdownEditor from "../components/MarkdownEditor";
import { LikeOutlined, DislikeOutlined, ArrowUpOutlined } from "@ant-design/icons";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

interface ThreadItem {
  id: number;
  title: string;
  author: string;
  createdAt: string;
  tags: string[];
  category: string;
}

interface ReplyItem {
  id: number;
  author: string;
  createdAt: string;
  content: string;
  avatar?: string;
  votes?: number;
  parentId?: number | null;
  children?: ReplyItem[];
  // 当子评论回复另一个子评论时，标注被回复者用户名（不创建第三层嵌套）
  repliedToUsername?: string;
}

const fallbackThread: ThreadItem = {
  id: 0,
  title: "新主题",
  author: "你",
  createdAt: new Date().toLocaleString(),
  tags: [],
  category: "经验",
};

const initialMarkdown = `# 讨论主题示例\n\n支持 **Markdown** 与 GFM：\n\n- 列表\n- 任务列表\n- 表格\n\n![示例图片](https://picsum.photos/seed/thread/800/300)\n\n\`\`\`ts\nfunction add(a: number, b: number) {\n  return a + b;\n}\n\nconsole.log(add(1, 2));\n\`\`\``;

const DiscussionThread: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const stateThread = location.state as ThreadItem | undefined;

  const thread = useMemo(() => {
    return stateThread ?? fallbackThread;
  }, [stateThread]);

  // 动态设置页面标题
  useDocumentTitle(thread.title);

  const [content] = useState<string>(() => {
    const st = location.state as { contentText?: string } | null;
    return st?.contentText ?? initialMarkdown;
  });
  const [replies, setReplies] = useState<ReplyItem[]>([
    {
      id: 1,
      author: "Alice",
      createdAt: "2025-11-12 09:01",
      content: "好帖！我认为时间复杂度还可以进一步优化。",
      avatar: "https://i.pravatar.cc/80?img=12",
      votes: 21,
      parentId: null,
      children: [
        {
          id: 3,
          author: "Carol",
          createdAt: "2025-11-12 09:20",
          content: "赞同，另外可以考虑空间优化。",
          avatar: "https://i.pravatar.cc/80?img=32",
          votes: 6,
          parentId: 1,
          repliedToUsername: undefined,
        },
      ],
    },
    {
      id: 2,
      author: "Bob",
      createdAt: "2025-11-12 10:15",
      content: "示例代码很清晰，建议补充边界情况。",
      avatar: "https://i.pravatar.cc/80?img=22",
      votes: 8,
      parentId: null,
    },
  ]);
  const [replyText, setReplyText] = useState<string>("");

  // 左侧话题/分类导航（示例）
  const topics = [
    { name: "题解", count: 123 },
    { name: "经验", count: 89 },
    { name: "官方", count: 56 },
    { name: "周测", count: 72 },
    { name: "面试", count: 110 },
  ];

  // 右侧热门讨论（示例）
  const hotList = [
    { id: 101, title: "从零到一：双指针套路总结", replies: 42 },
    { id: 102, title: "动态规划面试真题整理", replies: 36 },
    { id: 103, title: "周测 9 期解题讨论", replies: 28 },
    { id: 104, title: "算法学习路径与书目推荐", replies: 25 },
  ];

  // 无限滚动：观察底部哨兵，按需追加
  // 移除瀑布流无限滚动，实现传统讨论区结构

  // 回到顶部按钮显示控制
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const onSubmitReply = () => {
    const text = replyText.trim();
    if (!text) {
      message.warning("请输入回复内容");
      return;
    }
    const item: ReplyItem = {
      id: (() => {
        const allIds: number[] = [];
        const walk = (arr: ReplyItem[]) => arr.forEach((r) => { allIds.push(r.id); if (r.children) walk(r.children); });
        walk(replies);
        return (Math.max(0, ...allIds) + 1);
      })(),
      author: "你",
      createdAt: new Date().toLocaleString(),
      content: text,
      avatar: "https://i.pravatar.cc/80?img=5",
      votes: 0,
      parentId: null,
    };
    setReplies((prev) => [...prev, item]);
    setReplyText("");
    message.success("回复已发布");
  };

  // 针对某条评论的子回复提交
  const [inlineReply, setInlineReply] = useState<Record<number, string>>({});
  // 仅两级嵌套：当子评论回复子评论时，仍追加到对应主评论的 children，并在文本中标注 "回复@用户名"
  const submitChildReply = (targetId: number) => {
    const text = (inlineReply[targetId] || "").trim();
    if (!text) {
      message.warning("请输入子回复内容");
      return;
    }
    // 找到目标是主评论还是其子评论
    let topId: number | null = null;
    let repliedTo: string | undefined = undefined;
    const top = replies.find((r) => r.id === targetId);
    if (top) {
      // 目标是主评论
      topId = top.id;
    } else {
      // 目标可能是子评论，需找到其所属主评论
      for (const r of replies) {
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

    const newChild: ReplyItem = {
      id: (() => {
        const allIds: number[] = [];
        const walk = (arr: ReplyItem[]) => arr.forEach((r) => { allIds.push(r.id); if (r.children) walk(r.children); });
        walk(replies);
        return Math.max(0, ...allIds) + 1;
      })(),
      author: "你",
      createdAt: new Date().toLocaleString(),
      // 仅在标签处显示“回复@用户名”，内容本身不再重复前缀
      content: text,
      avatar: "https://i.pravatar.cc/80?img=6",
      votes: 0,
      parentId: topId,
      repliedToUsername: repliedTo,
    };
    const appendToTop = (arr: ReplyItem[]): ReplyItem[] =>
      arr.map((r) => (r.id === topId ? { ...r, children: r.children ? [...r.children, newChild] : [newChild] } : r));
    setReplies((prev) => appendToTop(prev));
    // 发布后收起对应的内联输入框：移除该键
    setInlineReply((prev) => { const rest = { ...prev }; delete (rest as Record<number, string | undefined>)[targetId]; return rest; });
    message.success("子回复已发布");
  };

  return (
    <div className="min-h-screen bg-[#F9F9F9] flex flex-col">
      <Header />

      <div className="pt-20 select-none no-select flex-1">
        <section className="py-6 bg-[#F9F9F9]">
          <div className="max-w-7xl mx-auto px-6">
            {/* 顶部标题与返回：固定区 */}
            <div className="mb-6 flex items-center justify-between">
              <div className="page-title-wrapper flex-1 min-w-0 mr-4">
                <Typography.Title level={3} style={{ margin: 0 }} className="!break-words">
                  {thread.title}
                </Typography.Title>
              </div>
              <button
                onClick={() => navigate('/discussions')}
                className="px-3 py-1.5 border border-gray-300 rounded hover:bg-gray-50 hover:cursor-pointer transition-colors flex-shrink-0"
              >
                返回
              </button>
            </div>
            {/* 三栏布局：左 20% / 中 60% / 右 20%，限制最大宽度并避免横向滚动 */}
            <div className="grid gap-4" style={{ gridTemplateColumns: "20% 1fr 20%" }}>
              {/* 左侧：话题导航 */}
              <div className="hidden lg:block">
                <nav aria-label="话题导航">
                  <Card className="rounded-xl">
                    <Typography.Title level={5} style={{ marginTop: 0 }}>话题导航</Typography.Title>
                    <p className="text-gray-600 text-sm mb-3">选择话题将筛选相关讨论并在列表页展现。</p>
                    <ul className="space-y-2">
                      {topics.map((t) => (
                        <li key={t.name} className="flex items-center justify-between text-sm">
                          <button
                            className={`flex-1 text-left px-2 py-1 rounded hover:bg-gray-50 ${thread.category === t.name ? "text-blue-700 font-medium" : "text-gray-700"}`}
                            onClick={() => navigate('/discussions', { state: { category: t.name } })}
                          >
                            {t.name}
                          </button>
                          <span className="text-gray-400">{t.count}</span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                </nav>
              </div>

              {/* 中间主内容区 */}
              <div>
                {/* 主题信息卡 */}
                <Card className="rounded-xl mb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-700 text-sm">作者 {thread.author}</span>
                      <span className="text-gray-400">·</span>
                      <span className="text-gray-700 text-sm">{thread.createdAt}</span>
                      <span className="text-gray-400">·</span>
                      <span className="text-gray-700 text-sm">板块 {thread.category}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {thread.tags.map((t) => (
                        <Tag key={t} className="m-0">{t}</Tag>
                      ))}
                    </div>
                  </div>
                  <div className="mt-3 prose max-w-none select-text">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeHighlight]}
                      components={{
                        img: (props) => (
                          <img loading="lazy" {...props} style={{ maxWidth: "100%", borderRadius: 8 }} />
                        ),
                      }}
                    >
                      {content}
                    </ReactMarkdown>
                  </div>
                </Card>

                {/* 传统讨论区布局：主评论 + 子评论嵌套 */}
                <Card className="rounded-xl mb-4">
                  <Typography.Title level={4} style={{ marginTop: 0, marginBottom: 12 }}>回复</Typography.Title>
                  <div role="list" className="space-y-4">
                    {replies.map((item) => (
                      <div role="listitem" key={item.id}>
                        <Card className="rounded-lg">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Avatar size={32} src={item.avatar} />
                              <div className="flex flex-col">
                                <span className="font-medium text-[14px]">{item.author}</span>
                                <span className="text-gray-500 text-xs">{item.createdAt}</span>
                              </div>
                            </div>
                          </div>
                          <div className="mt-3 prose max-w-none select-text">
                            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]} components={{ img: (props) => (<img loading="lazy" {...props} style={{ maxWidth: "100%", borderRadius: 8 }} />) }}>
                              {item.content}
                            </ReactMarkdown>
                          </div>
                          <div className="mt-3 flex items-center gap-3">
                            <Button size="small" icon={<LikeOutlined />} onClick={() => setReplies((prev) => prev.map((r) => r.id === item.id ? { ...r, votes: (r.votes ?? 0) + 1 } : r))}>
                              {(item.votes ?? 0)}
                            </Button>
                            <Button size="small" icon={<DislikeOutlined />} onClick={() => setReplies((prev) => prev.map((r) => r.id === item.id ? { ...r, votes: Math.max(0, (r.votes ?? 0) - 1) } : r))}>
                              反对
                            </Button>
                            <Button size="small" onClick={() => setInlineReply((prev) => ({ ...prev, [item.id]: prev[item.id] ?? "" }))}>回复</Button>
                          </div>
                          {inlineReply[item.id] !== undefined && (
                            <div className="mt-3">
                              <Input.TextArea
                                value={inlineReply[item.id]}
                                onChange={(e) => setInlineReply((prev) => ({ ...prev, [item.id]: e.target.value }))}
                                rows={3}
                                placeholder="回复该评论…"
                              />
                              <div className="mt-2 flex items-center gap-2">
                                <Button type="primary" size="small" onClick={() => submitChildReply(item.id)}>发布</Button>
                                <Button size="small" onClick={() => setInlineReply((prev) => { const rest = { ...prev }; delete (rest as Record<number, string | undefined>)[item.id]; return rest; })}>取消</Button>
                              </div>
                            </div>
                          )}
                        </Card>

                        {/* 子评论嵌套 */}
                        {item.children && item.children.length > 0 && (
                          <div className="mt-2 pl-5 border-l-2 border-gray-200 space-y-2">
                            {item.children.map((child) => (
                              <Card key={child.id} className="rounded-lg bg-gray-50">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <Avatar size={28} src={child.avatar} />
                                    <div className="flex flex-col">
                                      <span className="font-medium text-[13px]">{child.author}</span>
                                      <span className="text-gray-500 text-xs">{child.createdAt}</span>
                                    </div>
                                  </div>
                                </div>
                                <div className="mt-2 prose max-w-none select-text">
                                  {child.repliedToUsername && (
                                    <p className="text-gray-600 text-sm">回复@{child.repliedToUsername}</p>
                                  )}
                                  <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]} components={{ img: (props) => (<img loading="lazy" {...props} style={{ maxWidth: "100%", borderRadius: 8 }} />) }}>
                                    {child.content}
                                  </ReactMarkdown>
                                </div>
                                <div className="mt-2 flex items-center gap-3">
                                  <Button size="small" icon={<LikeOutlined />} onClick={() => setReplies((prev) => prev.map((r) => {
                                    if (r.id === item.id && r.children) {
                                      return {
                                        ...r,
                                        children: r.children.map((c) => c.id === child.id ? { ...c, votes: (c.votes ?? 0) + 1 } : c),
                                      };
                                    }
                                    return r;
                                  }))}>
                                    {(child.votes ?? 0)}
                                  </Button>
                                  <Button size="small" icon={<DislikeOutlined />} onClick={() => setReplies((prev) => prev.map((r) => {
                                    if (r.id === item.id && r.children) {
                                      return {
                                        ...r,
                                        children: r.children.map((c) => c.id === child.id ? { ...c, votes: Math.max(0, (c.votes ?? 0) - 1) } : c),
                                      };
                                    }
                                    return r;
                                  }))}>
                                    反对
                                  </Button>
                                  <Button size="small" onClick={() => setInlineReply((prev) => ({ ...prev, [child.id]: prev[child.id] ?? "" }))}>回复</Button>
                                </div>
                                {inlineReply[child.id] !== undefined && (
                                  <div className="mt-2">
                                    <Input.TextArea
                                      value={inlineReply[child.id]}
                                      onChange={(e) => setInlineReply((prev) => ({ ...prev, [child.id]: e.target.value }))}
                                      rows={3}
                                      placeholder={`回复 ${child.author}…`}
                                    />
                                    <div className="mt-2 flex items-center gap-2">
                                      <Button type="primary" size="small" onClick={() => submitChildReply(child.id)}>发布</Button>
                                      <Button size="small" onClick={() => setInlineReply((prev) => { const rest = { ...prev }; delete (rest as Record<number, string | undefined>)[child.id]; return rest; })}>取消</Button>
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
                </Card>

                {/* 回答编辑器 */}
                <Card className="rounded-xl">
                  <Typography.Title level={4} style={{ marginTop: 0 }}>撰写回复</Typography.Title>
                  <MarkdownEditor value={replyText} onChange={setReplyText} onSubmit={onSubmitReply} submitText="发布回复" />
                </Card>
              </div>

              {/* 右侧：热门与推荐 */}
              <div className="hidden xl:block">
                <Card className="rounded-xl mb-4">
                  <Typography.Title level={5} style={{ marginTop: 0 }}>热门讨论</Typography.Title>
                  <ul className="space-y-2">
                    {hotList.map((h) => (
                      <li key={h.id} className="text-sm flex items-center justify-between">
                        <span className="line-clamp-1 hover:cursor-pointer">{h.title}</span>
                        <Tag className="m-0">{h.replies}</Tag>
                      </li>
                    ))}
                  </ul>
                </Card>
                <Card className="rounded-xl">
                  <Typography.Title level={5} style={{ marginTop: 0 }}>相关推荐</Typography.Title>
                  <ul className="space-y-2 text-sm">
                    <li className="text-gray-700">滑动窗口通关指南</li>
                    <li className="text-gray-700">哈希表常见坑位总结</li>
                    <li className="text-gray-700">周测备考策略</li>
                  </ul>
                </Card>
              </div>
            </div>

            {/* 回到顶部按钮 */}
            {showTop && (
              <button
                onClick={scrollToTop}
                className="fixed bottom-6 right-6 z-50 rounded-full bg-blue-600 text-white px-3 py-2 shadow-lg hover:bg-blue-700"
                aria-label="回到顶部"
              >
                <ArrowUpOutlined />
              </button>
            )}
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default DiscussionThread;