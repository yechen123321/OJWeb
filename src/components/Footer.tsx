import React from "react";
import { Link } from "react-router-dom";

const Footer: React.FC = () => {
  return (
    <footer className="bg-[#F9F9F9] text-gray-800">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* 主要内容区域 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Logo 和描述 */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded bg-blue-500 flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-white"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0L19.2 12l-4.6-4.6L16 6l6 6-6 6-1.4-1.4z" />
                </svg>
              </div>
              <span className="font-semibold text-lg text-gray-900">
                CodeJudge
              </span>
            </div>
            <p className="text-gray-600 text-sm leading-relaxed max-w-md">
              专业的在线编程练习平台，提供丰富的算法题目和编程挑战，助力提升编程技能。
            </p>
          </div>

          {/* 快速链接 */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">快速链接</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/problems"
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  题库
                </Link>
              </li>
              <li>
                <Link
                  to="/weekly-tests"
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  竞赛
                </Link>
              </li>
              <li>
                <Link
                  to="/discussions"
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  讨论
                </Link>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  面试
                </a>
              </li>
            </ul>
          </div>

          {/* 帮助支持 */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">帮助支持</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="#"
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  关于我们
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  使用条款
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  隐私政策
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  联系我们
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* 分隔线 */}
        <div className="border-t border-gray-200 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-gray-600 text-sm">
              © 2025 CodeJudge. All rights reserved.
            </div>
            <div className="text-gray-600 text-sm flex items-center gap-4">
              <a href="#" className="hover:text-gray-900 transition-colors">使用条款</a>
              <span className="text-gray-400">·</span>
              <a href="#" className="hover:text-gray-900 transition-colors">隐私政策</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
