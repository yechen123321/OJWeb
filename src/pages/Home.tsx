import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Hero, Metrics, HotList, WhyChoose, FeatureCarousel, QuickActions } from "../components/homepage";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const Home: React.FC = () => {
  useDocumentTitle("首页");
  
  return (
    <div className="min-h-screen bg-[#F9F9F9] flex flex-col">
      <Header />
      {/* 跳过链接：键盘无障碍 */}
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:bg-white focus:text-blue-700 focus:px-3 focus:py-1 focus:rounded-md focus:shadow">跳到主内容</a>
      <div className="pt-16">
        <main id="main">
          <Hero />
          <QuickActions />
          <FeatureCarousel />
          <Metrics />
          <HotList />
          <WhyChoose />
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default Home;
