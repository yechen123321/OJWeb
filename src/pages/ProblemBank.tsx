import React, { useEffect, useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import FilterBar from "../components/problems/FilterBar";
import { Tag, Button, Empty, Card, Typography, Pagination, Progress } from "antd";
import { HeartOutlined, HeartFilled, CheckCircleOutlined, CloseCircleOutlined, RiseOutlined, UserOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

interface ProblemItem {
  id: number;
  title: string;
  difficulty: "简单" | "中等" | "困难";
  acceptance: number; // 0 - 100
  submissions: number; // raw number
  tags: string[];
}

const allTags = [
  "数组",
  "哈希表",
  "链表",
  "字符串",
  "排序",
  "双指针",
  "树",
  "DFS",
  "滑动窗口",
];

const mockProblems: ProblemItem[] = [
  {
    id: 1,
    title: "两数之和",
    difficulty: "简单",
    acceptance: 52.3,
    submissions: 2800000,
    tags: ["数组", "哈希表"],
  },
  {
    id: 2,
    title: "二叉树的最大深度",
    difficulty: "简单",
    acceptance: 76.4,
    submissions: 1500000,
    tags: ["树", "DFS"],
  },
  {
    id: 3,
    title: "新增数字子序列",
    difficulty: "中等",
    acceptance: 35.2,
    submissions: 1200000,
    tags: ["双指针", "滑动窗口"],
  },
  {
    id: 4,
    title: "合并两个有序链表",
    difficulty: "困难",
    acceptance: 48.7,
    submissions: 664000,
    tags: ["链表", "递归"],
  },
  {
    id: 5,
    title: "有效的括号",
    difficulty: "简单",
    acceptance: 44.3,
    submissions: 2100000,
    tags: ["栈", "字符串"],
  },
  {
    id: 6,
    title: "三数之和",
    difficulty: "中等",
    acceptance: 31.7,
    submissions: 1800000,
    tags: ["排序", "双指针"],
  },
  {
    id: 7,
    title: "二分查找",
    difficulty: "简单",
    acceptance: 71.2,
    submissions: 980000,
    tags: ["数组", "排序"],
  },
  {
    id: 8,
    title: "最长回文子串",
    difficulty: "困难",
    acceptance: 28.4,
    submissions: 820000,
    tags: ["字符串"],
  },
  {
    id: 9,
    title: "岛屿数量",
    difficulty: "中等",
    acceptance: 56.1,
    submissions: 1430000,
    tags: ["DFS"],
  },
  {
    id: 10,
    title: "环形链表",
    difficulty: "简单",
    acceptance: 64.8,
    submissions: 600000,
    tags: ["链表"],
  },
  {
    id: 11,
    title: "最小覆盖子串",
    difficulty: "困难",
    acceptance: 32.5,
    submissions: 430000,
    tags: ["滑动窗口", "字符串"],
  },
  {
    id: 12,
    title: "颜色分类",
    difficulty: "中等",
    acceptance: 58.6,
    submissions: 770000,
    tags: ["排序"],
  },
];

const DEFAULT_PAGE_SIZE = 12;

const ProblemBank: React.FC = () => {
  useDocumentTitle("题库");
  
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState<
    "全部" | ProblemItem["difficulty"]
  >("全部");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [status, setStatus] = useState<"全部" | "未做" | "已做" | "收藏">(
    "全部"
  );
  const [sortBy, setSortBy] = useState<"默认" | "通过率" | "提交数" | "难度">(
    "默认"
  );
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const [favorites, setFavorites] = useState<Record<number, boolean>>({});
  const [solved, setSolved] = useState<Record<number, boolean>>({});
  const navigate = useNavigate();

  useEffect(() => {
    const fav = localStorage.getItem("cj_favorites");
    const sol = localStorage.getItem("cj_solved");
    if (fav) setFavorites(JSON.parse(fav));
    if (sol) setSolved(JSON.parse(sol));
  }, []);

  useEffect(() => {
    localStorage.setItem("cj_favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("cj_solved", JSON.stringify(solved));
  }, [solved]);

  const filtered = useMemo(() => {
    const list = mockProblems.filter((p) => {
      if (difficulty !== "全部" && p.difficulty !== difficulty) return false;
      if (search && !p.title.toLowerCase().includes(search.toLowerCase()))
        return false;
      if (selectedTags.length && !selectedTags.every((t) => p.tags.includes(t)))
        return false;
      if (status === "收藏" && !favorites[p.id]) return false;
      if (status === "已做" && !solved[p.id]) return false;
      if (status === "未做" && solved[p.id]) return false;
      return true;
    });

    switch (sortBy) {
      case "通过率":
        list.sort((a, b) => b.acceptance - a.acceptance);
        break;
      case "提交数":
        list.sort((a, b) => b.submissions - a.submissions);
        break;
      case "难度":
        {
          const weight = { 困难: 3, 中等: 2, 简单: 1 } as const;
          list.sort((a, b) => weight[b.difficulty] - weight[a.difficulty]);
          break;
        }
      default:
        list.sort((a, b) => a.id - b.id);
    }
    return list;
  }, [difficulty, search, selectedTags, status, sortBy, favorites, solved]);

  useEffect(() => {
    // 改变筛选或排序或每页条数时重置页码
    setPage(1);
  }, [difficulty, search, selectedTags, status, sortBy, pageSize]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const toggleFavorite = (id: number) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // 已去除“标记完成”交互，保留 solved 状态的展示与筛选
  // const toggleSolved = (id: number) => {
  //   setSolved((prev) => ({ ...prev, [id]: !prev[id] }));
  // };

  const formatSubmissions = (n: number) => {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
    return `${n}`;
  };


  // 分页数据
  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    return filtered.slice(start, end);
  }, [filtered, page, pageSize]);

  return (
    <div className="min-h-screen bg-[#F9F9F9] flex flex-col">
      <Header />
      <div className="pt-16">
        {/* 头部区域 */}
        <section className="bg-white py-10 border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-center justify-between mb-6">
              <div className="page-title-wrapper">
                <Typography.Title level={3} style={{ margin: 0 }}>题库</Typography.Title>
              </div>
            </div>
            <FilterBar
              search={search}
              onSearchChange={setSearch}
              sortBy={sortBy}
              onSortByChange={(v) => setSortBy(v)}
              difficulty={difficulty}
              onDifficultyChange={(d) => setDifficulty(d)}
              selectedTags={selectedTags}
              onToggleTag={toggleTag}
              status={status}
              onStatusChange={(s) => setStatus(s)}
              allTags={allTags}
            />
          </div>
        </section>

        {/* 题目卡片网格区 */}
        <section className="py-8 bg-[#F9F9F9]">
          <div className="max-w-7xl mx-auto px-6">
            {paginatedData.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                  {paginatedData.map((problem) => {
                    const isSolved = solved[problem.id];
                    const isFavorited = favorites[problem.id];
                    
                    return (
                      <Card
                        key={problem.id}
                        hoverable
                        onClick={() => navigate(`/problems/${problem.id}`, { state: problem })}
                        className="rounded-xl border border-gray-200 hover:border-blue-400 hover:shadow-lg transition-all duration-300 cursor-pointer group h-full flex flex-col problem-card"
                        bodyStyle={{ padding: 20, display: 'flex', flexDirection: 'column', flex: 1 }}
                      >
                        {/* 顶部：编号和状态 */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 text-gray-700 font-semibold text-sm shadow-sm">
                              #{problem.id}
                            </div>
                            {isSolved && (
                              <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '18px' }} />
                            )}
                          </div>
                          <Button
                            type="text"
                            size="small"
                            icon={isFavorited ? <HeartFilled style={{ color: '#f5222d' }} /> : <HeartOutlined />}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(problem.id);
                            }}
                            className="flex-shrink-0 hover:bg-red-50 transition-colors"
                          />
                        </div>

                        {/* 标题和难度 */}
                        <div className="flex-1 mb-3">
                          <h3 className="text-[16px] font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors leading-6">
                            {problem.title}
                          </h3>
                          <Tag
                            color={problem.difficulty === "简单" ? "success" : problem.difficulty === "中等" ? "warning" : "error"}
                            className="m-0 px-2.5 py-1 text-xs font-semibold rounded-full border-0"
                          >
                            {problem.difficulty}
                          </Tag>
                        </div>

                        {/* 标签 */}
                        {problem.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-4">
                            {problem.tags.slice(0, 3).map((tag) => (
                              <Tag
                                key={tag}
                                className="m-0 px-2 py-0.5 text-xs bg-blue-50 text-blue-600 border-blue-200 border-0 rounded-full"
                              >
                                {tag}
                              </Tag>
                            ))}
                            {problem.tags.length > 3 && (
                              <Tag className="m-0 px-2 py-0.5 text-xs bg-gray-100 text-gray-600 border-0 rounded-full">
                                +{problem.tags.length - 3}
                              </Tag>
                            )}
                          </div>
                        )}

                        {/* 底部统计信息 */}
                        <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-auto">
                          <div className="flex items-center gap-4 flex-1 min-w-0">
                            {/* 通过率 */}
                            <div className="flex items-center gap-1.5 text-xs text-gray-600 min-w-0">
                              <RiseOutlined style={{ fontSize: '14px', color: '#52c41a' }} className="flex-shrink-0" />
                              <span className="font-medium text-gray-700">{problem.acceptance.toFixed(1)}%</span>
                            </div>
                            {/* 提交数 */}
                            <div className="flex items-center gap-1.5 text-xs text-gray-600 min-w-0">
                              <UserOutlined style={{ fontSize: '14px', color: '#1890ff' }} className="flex-shrink-0" />
                              <span className="font-medium text-gray-700">{formatSubmissions(problem.submissions)}</span>
                            </div>
                          </div>
                          {/* 状态标签 */}
                          <div className="flex-shrink-0">
                            {isSolved ? (
                              <Tag color="success" icon={<CheckCircleOutlined />} className="m-0">
                                已通过
                              </Tag>
                            ) : (
                              <Tag color="default" icon={<CloseCircleOutlined />} className="m-0">
                                未通过
                              </Tag>
                            )}
                          </div>
                        </div>

                        {/* 通过率进度条 */}
                        <div className="mt-3 -mx-1">
                          <Progress 
                            percent={problem.acceptance} 
                            size="small" 
                            strokeColor={problem.acceptance >= 50 ? '#52c41a' : problem.acceptance >= 30 ? '#faad14' : '#ff4d4f'}
                            showInfo={false}
                            className="[&_.ant-progress-bg]:!h-1.5 [&_.ant-progress-outer]:!m-0"
                          />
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
                    showTotal={(total, range) => `第 ${range[0]}-${range[1]} 题，共 ${total} 题`}
                    pageSizeOptions={["12", "18", "24", "36"]}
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
                <Empty 
                  description="暂无符合条件的题目"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                >
                  <Button
                    type="primary"
                    onClick={() => {
                      setSearch("");
                      setSortBy("默认");
                      setDifficulty("全部");
                      setSelectedTags([]);
                      setStatus("全部");
                    }}
                  >
                    清除筛选
                  </Button>
                </Empty>
              </Card>
            )}
          </div>
        </section>
        <Footer />
      </div>
    </div>
  );
};

export default ProblemBank;
