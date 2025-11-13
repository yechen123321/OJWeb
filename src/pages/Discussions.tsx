import React, { useEffect, useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Card, List, Tag, Typography, Input, Segmented, Select, Button } from "antd";
import { useLocation, useNavigate } from "react-router-dom";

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
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(() => {
    const st = location.state as { category?: string } | undefined;
    return st?.category ?? null;
  });
  const [sortBy, setSortBy] = useState<string>("最新");
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(8);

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
            <div className="mb-3 flex items-center justify-between">
              <Typography.Title level={3} style={{ margin: 0 }}>
                社区讨论
              </Typography.Title>
              <Button type="primary" size="small" onClick={() => navigate("/discussions/new", { state: { category } })}>
                发帖
              </Button>
            </div>

            <Card className="rounded-lg mb-3" bodyStyle={{ padding: 12 }}>
              <div className="flex flex-col sm:flex-row gap-2">
                <Input.Search
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="搜索主题标题"
                  className="flex-1"
                  size="small"
                />
                <Select
                  value={category}
                  allowClear
                  placeholder="板块"
                  className="w-[160px]"
                  size="small"
                  options={[
                    { label: "题解", value: "题解" },
                    { label: "经验", value: "经验" },
                    { label: "官方", value: "官方" },
                  ]}
                  onChange={(v) => setCategory(v)}
                />
                <Segmented
                  value={sortBy}
                  onChange={(v) => setSortBy(String(v))}
                  size="small"
                  options={["最新", "回复最多"]}
                />
              </div>
            </Card>

            <Card className="rounded-lg" bodyStyle={{ padding: 8 }}>
              <List
                itemLayout="vertical"
                dataSource={filtered}
                size="small"
                split={false}
                pagination={{
                  current: page,
                  pageSize,
                  total: filtered.length,
                  showSizeChanger: true,
                  pageSizeOptions: ["5", "8", "12", "20"],
                  onChange: (p, ps) => {
                    setPage(p);
                    setPageSize(ps);
                  },
                }}
                renderItem={(item) => (
                  <List.Item
                    key={item.id}
                    onClick={() => navigate(`/discussions/${item.id}`, { state: item })}
                    className="hover:cursor-pointer rounded-md transition-colors"
                    style={{ padding: "10px 12px" }}
                    actions={[<span key="replies">{item.replies} 条回复</span>]}
                  >
                    <List.Item.Meta
                      title={
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[15px] font-medium text-gray-900 leading-6">{item.title}</span>
                          {item.tags.map((t) => (
                            <Tag
                              key={t}
                              className="m-0 px-1.5 py-0.5 text-xs bg-gray-100 text-gray-600"
                              style={{ border: "none", borderRadius: 9999 }}
                            >
                              {t}
                            </Tag>
                          ))}
                        </div>
                      }
                      description={
                        <div className="text-gray-600 text-[12.5px] leading-6">
                          <span>作者 {item.author}</span>
                          <span className="mx-2">·</span>
                          <span>{item.createdAt}</span>
                          <span className="mx-2">·</span>
                          <span>板块 {item.category}</span>
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            </Card>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default Discussions;