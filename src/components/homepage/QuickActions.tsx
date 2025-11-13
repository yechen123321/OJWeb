import React from "react";
import { Link } from "react-router-dom";

const actions = [
  {
    title: "浏览题库",
    desc: "查找你感兴趣的题目，开始练习",
    href: "/problems",
    color: "bg-blue-50 text-blue-700",
    iconColor: "text-blue-600",
  },
  {
    title: "参加周测",
    desc: "每周竞赛，快速检验学习成果",
    href: "/weekly-tests",
    color: "bg-purple-50 text-purple-700",
    iconColor: "text-purple-600",
  },
  {
    title: "进入讨论",
    desc: "和社区一起讨论、分享与进步",
    href: "/discussions",
    color: "bg-emerald-50 text-emerald-700",
    iconColor: "text-emerald-600",
  },
];

const QuickActions: React.FC = () => {
  return (
    <section className="py-8" aria-labelledby="home-quick-actions-title">
      <div className="max-w-7xl mx-auto px-6">
        <h2 id="home-quick-actions-title" className="sr-only">核心功能入口</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {actions.map((a) => (
            <Link
              key={a.title}
              to={a.href}
              className={`flex items-center gap-3 rounded-xl border border-gray-200 shadow-sm p-4 bg-white hover:border-gray-300 hover:shadow-md transition-all duration-200`}
              aria-label={a.title}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${a.color.replace("text-", "bg-")}`} aria-hidden="true">
                <svg className={`w-5 h-5 ${a.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <div className="text-gray-900 font-semibold">{a.title}</div>
                <div className="text-gray-600 text-sm">{a.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default QuickActions;