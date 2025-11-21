import React, { useMemo, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Card, Typography, Input, Select, message } from "antd";
import MarkdownEditor from "../components/MarkdownEditor";
import { useNavigate, useLocation } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const categories = ["题解", "经验", "官方"];

const NewDiscussion: React.FC = () => {
  useDocumentTitle("发布新主题");
  
  const navigate = useNavigate();
  const location = useLocation();
  const presetCategory = (location.state as { category?: string } | undefined)?.category;

  const [title, setTitle] = useState<string>("");
  const [category, setCategory] = useState<string | undefined>(presetCategory);
  const [tags, setTags] = useState<string[]>([]);
  const [content, setContent] = useState<string>("# 请输入你的主题内容\n\n支持 Markdown 与 GFM。");

  const canSubmit = useMemo(() => title.trim().length > 0 && !!category && content.trim().length > 0, [title, category, content]);

  const onSubmit = () => {
    if (!canSubmit) {
      message.warning("请完善标题、板块与内容");
      return;
    }
    const thread = {
      id: Date.now(),
      title: title.trim(),
      author: "你",
      createdAt: new Date().toLocaleString(),
      tags,
      category: category!,
    };
    // 跳转到详情页，并携带内容与线程信息
    navigate(`/discussions/${thread.id}`, { state: { ...thread, contentText: content } });
  };

  return (
    <div className="min-h-screen bg-[#F9F9F9] flex flex-col">
      <Header />
      <div className="pt-20 select-none no-select flex-1">
        <section className="py-6 bg-[#F9F9F9]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="mb-6 flex items-center justify-between">
              <div className="page-title-wrapper">
                <Typography.Title level={3} style={{ margin: 0 }}>发布新主题</Typography.Title>
              </div>
              <button onClick={() => navigate(-1)} className="px-3 py-1.5 border border-gray-300 rounded hover:bg-gray-50 hover:cursor-pointer transition-colors">返回</button>
            </div>

            <Card className="rounded-xl mb-4">
              <div className="space-y-4">
                <div>
                  <Typography.Text>标题</Typography.Text>
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="请输入主题标题" maxLength={80} />
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1">
                    <Typography.Text>板块</Typography.Text>
                    <Select
                      value={category}
                      onChange={(v) => setCategory(v)}
                      placeholder="请选择板块"
                      className="w-full"
                      options={categories.map((c) => ({ label: c, value: c }))}
                    />
                  </div>
                  <div className="flex-1">
                    <Typography.Text>标签</Typography.Text>
                    <Select
                      mode="tags"
                      value={tags}
                      onChange={(v) => setTags(v)}
                      placeholder="输入并回车添加标签"
                      className="w-full"
                    />
                  </div>
                </div>
              </div>
            </Card>

            <Card className="rounded-xl">
              <Typography.Title level={4} style={{ marginTop: 0 }}>正文</Typography.Title>
              <MarkdownEditor value={content} onChange={setContent} onSubmit={onSubmit} submitText="发布" />
            </Card>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
};

export default NewDiscussion;