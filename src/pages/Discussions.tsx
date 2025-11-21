import React, { useEffect, useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Card, Tag, Typography, Input, Segmented, Select, Button, Avatar, Pagination } from "antd";
import { useLocation, useNavigate } from "react-router-dom";
import { MessageCircle, Clock, Search, Filter, SortAsc, PenSquare } from "lucide-react";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import "./Discussions.css";

interface ThreadItem {
  id: number;
  title: string;
  author: string;
  createdAt: string;
  tags: string[];
  category: string;
  replies: number;
}

const allThreads: ThreadItem[] = [
  {
    id: 1,
    title: "两数之和题解交流与优化建议",
    author: "Alice",
    createdAt: "2025-11-01 12:32",
    tags: ["数组", "哈希"],
    category: "题解",
    replies: 12,
  },
  {
    id: 2,
    title: "如何系统准备算法面试？学习路径分享",
    author: "Bob",
    createdAt: "2025-11-10 09:05",
    tags: ["面试", "学习路径"],
    category: "经验",
    replies: 7,
  },
  {
    id: 3,
    title: "周测第 8 期：题目讨论与数据范围说明",
    author: "Carol",
    createdAt: "2025-11-12 20:18",
    tags: ["周测", "公告"],
    category: "官方",
    replies: 18,
  },
];

const Discussions: React.FC = () => {
  useDocumentTitle("社区讨论");
  
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(() => {
    const st = location.state as { category?: string } | undefined;
    return st?.category ?? null;
  });
  const [sortBy, setSortBy] = useState<string>("最新");
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(9);

  const filtered = useMemo(() => {
    let arr = allThreads.filter((t) =>
      (search ? t.title.toLowerCase().includes(search.toLowerCase()) : true) &&
      (category ? t.category === category : true)
    );
    if (sortBy === "最新") {
      arr = arr.slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    } else if (sortBy === "回复最多") {
      arr = arr.slice().sort((a, b) => b.replies - a.replies);
    }
    return arr;
  }, [search, category, sortBy]);

  // 分页数据
  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    return filtered.slice(start, end);
  }, [filtered, page, pageSize]);

  // 获取分类样式
  const getCategoryStyle = (cat: string) => {
    const styles: Record<string, { bg: string; text: string; border: string }> = {
      题解: { bg: "bg-blue-50", text: "text-blue-600", border: "border-blue-200" },
      经验: { bg: "bg-green-50", text: "text-green-600", border: "border-green-200" },
      官方: { bg: "bg-purple-50", text: "text-purple-600", border: "border-purple-200" },
    };
    return styles[cat] || { bg: "bg-gray-50", text: "text-gray-600", border: "border-gray-200" };
  };

  // 当搜索/分类/排序或每页条数变化时，重置到第 1 页
  useEffect(() => {
    setPage(1);
  }, [search, category, sortBy, pageSize]);

  return (
    <div className="min-h-screen bg-[#F9F9F9] flex flex-col">
      <Header />

      <div className="pt-20 select-none no-select flex-1">
        <section className="py-6 bg-[#F9F9F9]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="mb-6 flex items-center justify-between">
              <div className="page-title-wrapper">
                <Typography.Title level={3} style={{ margin: 0 }}>
                  社区讨论
                </Typography.Title>
              </div>
              <Button 
                type="primary" 
                size="large"
                icon={<PenSquare size={18} />}
                onClick={() => navigate("/discussions/new", { state: { category } })}
                className="post-button"
              >
                发帖
              </Button>
            </div>

            {/* 优化的搜索和筛选区域 */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-4 hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row gap-3">
                {/* 搜索框 */}
                <div className="flex-1 relative group min-w-0">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-blue-500 group-focus-within:text-blue-500 transition-colors pointer-events-none z-10" size={16} />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="搜索主题标题..."
                    className="h-10 w-full rounded-lg border-gray-300 hover:border-blue-400 focus:border-blue-500 transition-all shadow-sm hover:shadow-md focus:shadow-md"
                    allowClear
                    style={{ paddingLeft: '36px' }}
                  />
                </div>

                {/* 板块选择和排序 */}
                <div className="flex items-center gap-2 flex-shrink-0 flex-wrap sm:flex-nowrap">
                  {/* 板块选择 */}
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-gray-100 transition-all group/select flex-1 sm:flex-initial min-w-0">
                    <Filter size={16} className="text-gray-500 group-hover/select:text-blue-500 transition-colors flex-shrink-0" />
                    <Select
                      value={category}
                      allowClear
                      placeholder="选择板块"
                      className="flex-1 sm:min-w-[130px] [&_.ant-select-selector]:!bg-transparent [&_.ant-select-selector]:!border-0 [&_.ant-select-selector]:!shadow-none [&_.ant-select-focused_.ant-select-selector]:!border-0 [&_.ant-select-focused_.ant-select-selector]:!shadow-none [&_.ant-select-selector]:!px-0"
                      options={[
                        { label: "题解", value: "题解" },
                        { label: "经验", value: "经验" },
                        { label: "官方", value: "官方" },
                      ]}
                      onChange={(v) => setCategory(v)}
                      size="middle"
                    />
                  </div>

                  {/* 排序选择 */}
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-gray-100 transition-all group/sort flex-shrink-0">
                    <SortAsc size={16} className="text-gray-500 group-hover/sort:text-blue-500 transition-colors flex-shrink-0 hidden sm:block" />
                    <Segmented
                      value={sortBy}
                      onChange={(v) => setSortBy(String(v))}
                      size="small"
                      options={[
                        { label: "最新", value: "最新" },
                        { label: "回复最多", value: "回复最多" },
                      ]}
                      className="[&_.ant-segmented-group]:!bg-transparent [&_.ant-segmented-item]:!border-0"
                    />
                  </div>
                </div>
              </div>

              {/* 筛选标签显示 */}
              {(search || category) && (
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100 flex-wrap">
                  <span className="text-xs text-gray-500 flex-shrink-0">当前筛选：</span>
                  <div className="flex items-center gap-2 flex-wrap">
                    {search && (
                      <Tag
                        closable
                        onClose={() => setSearch("")}
                        className="m-0 px-2.5 py-1 text-xs bg-blue-50 text-blue-600 border-blue-200 rounded-full hover:bg-blue-100 transition-colors"
                      >
                        搜索: {search}
                      </Tag>
                    )}
                    {category && (
                      <Tag
                        closable
                        onClose={() => setCategory(null)}
                        className="m-0 px-2.5 py-1 text-xs bg-purple-50 text-purple-600 border-purple-200 rounded-full hover:bg-purple-100 transition-colors"
                      >
                        板块: {category}
                      </Tag>
                    )}
                    <Button
                      type="link"
                      size="small"
                      onClick={() => {
                        setSearch("");
                        setCategory(null);
                      }}
                      className="h-auto p-0 text-xs text-gray-500 hover:text-gray-700 ml-auto sm:ml-0"
                    >
                      清除全部
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* 现代化卡片网格布局 */}
            <div className="space-y-4">
              {paginatedData.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {paginatedData.map((item) => {
                      const categoryStyle = getCategoryStyle(item.category);
                      return (
                        <Card
                          key={item.id}
                          hoverable
                          onClick={() => navigate(`/discussions/${item.id}`, { state: item })}
                          className="rounded-xl border border-gray-200 hover:border-blue-400 hover:shadow-lg transition-all duration-300 cursor-pointer group h-full flex flex-col"
                          bodyStyle={{ padding: 20, display: 'flex', flexDirection: 'column', flex: 1 }}
                        >
                          {/* 顶部：分类标签和回复数 */}
                          <div className="flex items-center justify-between mb-3">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${categoryStyle.bg} ${categoryStyle.text} ${categoryStyle.border}`}
                            >
                              {item.category}
                            </span>
                            <div className="flex items-center gap-1.5 text-gray-500 text-xs">
                              <MessageCircle size={14} className="text-gray-400" />
                              <span className="font-medium text-gray-700">{item.replies}</span>
                            </div>
                          </div>

                          {/* 标题 - 使用 flex-1 让内容区域自动填充 */}
                          <div className="flex-1">
                            <h3 className="text-[16px] font-semibold text-gray-900 mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors leading-6">
                              {item.title}
                            </h3>

                            {/* 标签 */}
                            {item.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mb-4">
                                {item.tags.map((tag) => (
                                  <Tag
                                    key={tag}
                                    className="m-0 px-2 py-0.5 text-xs bg-gray-100 text-gray-600 border-0 rounded-full"
                                  >
                                    {tag}
                                  </Tag>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* 底部信息 */}
                          <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-auto">
                            <div className="flex items-center gap-2.5">
                              <Avatar 
                                size={32} 
                                className="bg-gradient-to-br from-blue-400 to-purple-500 flex-shrink-0"
                                style={{ 
                                  background: 'linear-gradient(135deg, #60a5fa 0%, #a78bfa 100%)',
                                  color: 'white',
                                  fontWeight: 600
                                }}
                              >
                                {item.author[0]}
                              </Avatar>
                              <div className="flex flex-col min-w-0">
                                <span className="text-xs font-medium text-gray-700 leading-4 truncate">
                                  {item.author}
                                </span>
                                <span className="text-xs text-gray-500 leading-4 flex items-center gap-1">
                                  <Clock size={11} className="flex-shrink-0" />
                                  <span className="truncate">{item.createdAt}</span>
                                </span>
                              </div>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>

                  {/* 分页 */}
                  <div className="flex justify-center pt-4">
                    <Pagination
                      current={page}
                      pageSize={pageSize}
                      total={filtered.length}
                      showSizeChanger
                      showQuickJumper
                      showTotal={(total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条`}
                      pageSizeOptions={["6", "9", "12", "18"]}
                      onChange={(p, ps) => {
                        setPage(p);
                        setPageSize(ps);
                      }}
                      className="custom-pagination"
                    />
                  </div>
                </>
              ) : (
                <Card className="rounded-xl">
                  <div className="text-center py-12">
                    <div className="text-gray-400 mb-2">
                      <MessageCircle size={48} className="mx-auto opacity-30" />
                    </div>
                    <Typography.Text type="secondary">
                      暂无讨论，快来发布第一个话题吧！
                    </Typography.Text>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default Discussions;