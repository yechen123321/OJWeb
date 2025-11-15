import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

interface Slide {
  id: number;
  title: string;
  description: string;
  image: string;
  ctaText: string;
  ctaHref: string;
}

const slides: Slide[] = [
  {
    id: 1,
    title: "新手入门路径",
    description: "从零开始的算法学习路线，系统掌握核心知识点",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80&auto=format&fit=crop",
    ctaText: "立即学习",
    ctaHref: "/problems",
  },
  {
    id: 2,
    title: "每周竞赛",
    description: "参与每周编程竞赛，提升实战能力，结识志同道合的伙伴",
    image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&q=80&auto=format&fit=crop",
    ctaText: "去参加",
    ctaHref: "/weekly-tests",
  },
  {
    id: 3,
    title: "技术讨论社区",
    description: "和社区一起讨论解题思路，分享知识，互相进步",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&q=80&auto=format&fit=crop",
    ctaText: "去交流",
    ctaHref: "/discussions",
  },
];

const FeatureCarousel: React.FC = () => {
  const [index, setIndex] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
    }
    timerRef.current = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const goto = (i: number) => setIndex((i + slides.length) % slides.length);

  const current = slides[index];

  return (
    <section
      className="py-12"
      aria-roledescription="carousel"
      aria-label="首页功能轮播"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="relative overflow-hidden rounded-2xl border border-gray-200 shadow-sm bg-white">
          <img
            src={current.image}
            alt={current.title}
            loading="lazy"
            className="w-full h-[280px] md:h-[360px] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
          <div className="absolute inset-0 p-6 md:p-8 flex flex-col justify-end">
            <h3 className="text-white text-2xl md:text-3xl !font-bold mb-2">
              {current.title}
            </h3>
            <p className="text-white/85 max-w-2xl mb-4">{current.description}</p>
            <div>
              <Link
                to={current.ctaHref}
                className="inline-flex items-center gap-2 bg-white text-gray-900 px-4 py-2 rounded-md hover:bg-gray-100 transition-colors"
              >
                {current.ctaText}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>

          <div className="absolute bottom-4 right-4 flex items-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                onClick={() => goto(i)}
                aria-label={`切换到第 ${i + 1} 张`}
                className={`w-2.5 h-2.5 rounded-full ${i === index ? "bg-white" : "bg-white/50"}`}
              />
            ))}
          </div>

          <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between p-2">
            <button
              aria-label="上一张"
              onClick={() => goto(index - 1)}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-black/30 hover:bg-black/50 text-white"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              aria-label="下一张"
              onClick={() => goto(index + 1)}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-black/30 hover:bg-black/50 text-white"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeatureCarousel;