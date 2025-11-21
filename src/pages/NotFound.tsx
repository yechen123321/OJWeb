import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Button, Result } from "antd";
import { useNavigate } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const NotFound: React.FC = () => {
  useDocumentTitle("页面不存在", " - 404");
  
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-[#F9F9F9] flex flex-col">
      <Header />
      <div className="pt-16">
        <div className="max-w-4xl mx-auto px-6 py-16">
          <Result
            status="404"
            title="页面不存在"
            subTitle="请检查链接是否正确，或返回首页。"
            extra={<Button type="primary" onClick={() => navigate("/")}>返回首页</Button>}
          />
        </div>
        <Footer />
      </div>
    </div>
  );
};

export default NotFound;