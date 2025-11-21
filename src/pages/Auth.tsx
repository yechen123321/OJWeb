import React, { useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import {
  Card,
  Typography,
  Form,
  Input,
  Button,
  Checkbox,
  Divider,
  Segmented,
  message,
} from "antd";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

type Mode = "登录" | "注册";

const Auth: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const locState = location.state as { mode?: Mode } | null;
  const [mode, setMode] = useState<Mode>(locState?.mode ?? "登录");
  const [loading, setLoading] = useState(false);

  // 动态设置页面标题
  useDocumentTitle(mode === "登录" ? "登录" : "注册");

  const onLogin = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    message.success("登录成功");
    setLoading(false);
    navigate("/");
  };

  const onRegister = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    message.success("注册成功");
    setLoading(false);
    setMode("登录");
  };

  return (
    <div className="min-h-screen bg-[#F9F9F9] flex flex-col">
      <Header />
      <div className="pt-16">
        <section className="py-10">
          <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
              <div className="relative p-8">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                >
                  <Typography.Title level={3} style={{ margin: 0 }}>
                    欢迎来到 CodeJudge
                  </Typography.Title>
                  <Typography.Text className="block text-gray-600">
                    一体化登录注册体验，快速进入学习与竞赛。
                  </Typography.Text>
                  <div className="mt-8 grid sm:grid-cols-2 gap-4">
                    <div className="rounded-xl p-4 bg-gradient-to-br from-blue-50 to-indigo-50">
                      <div className="text-gray-800 font-medium">统一账号</div>
                      <div className="text-gray-600 text-sm">通行题库、讨论与周测</div>
                    </div>
                    <div className="rounded-xl p-4 bg-gradient-to-br from-purple-50 to-pink-50">
                      <div className="text-gray-800 font-medium">安全便捷</div>
                      <div className="text-gray-600 text-sm">本地校验与强规则约束</div>
                    </div>
                  </div>
                </motion.div>
                <motion.div
                  className="absolute -right-10 -bottom-10 hidden lg:block"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, ease: "easeOut", delay: 0.1 }}
                >
                  <div className="w-40 h-40 rounded-full bg-gradient-to-tr from-[#0056A4]/20 to-purple-400/30 blur-2xl" />
                </motion.div>
              </div>
            </Card>

            <Card
              className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm"
              styles={{ body: { padding: 24 } }}
            >
              <div className="flex items-center justify-between mb-4">
                <Typography.Title level={4} style={{ margin: 0 }}>
                  {mode}
                </Typography.Title>
                <Segmented
                  options={["登录", "注册"]}
                  value={mode}
                  onChange={(v) => setMode(v as Mode)}
                />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                >
                  {mode === "登录" ? (
                    <Form layout="vertical" onFinish={onLogin} requiredMark={false}>
                      <Form.Item
                        label="邮箱或用户名"
                        name="account"
                        rules={[{ required: true, message: "请输入邮箱或用户名" }]}
                      >
                        <Input size="large" placeholder="example@domain.com" autoComplete="username" />
                      </Form.Item>
                      <Form.Item
                        label="密码"
                        name="password"
                        rules={[{ required: true, message: "请输入密码" }]}
                      >
                        <Input.Password size="large" placeholder="••••••••" autoComplete="current-password" />
                      </Form.Item>
                      <div className="flex items-center justify-between">
                        <Form.Item name="remember" valuePropName="checked" className="!mb-0">
                          <Checkbox>记住我</Checkbox>
                        </Form.Item>
                        <Button type="link">忘记密码</Button>
                      </div>
                      <Button type="primary" htmlType="submit" size="large" block loading={loading}>
                        登录
                      </Button>
                      
                      <div className="text-center mt-4 text-sm text-gray-600">
                        没有账号？
                        <Button type="link" onClick={() => setMode("注册")}>注册</Button>
                      </div>
                    </Form>
                  ) : (
                    <Form layout="vertical" onFinish={onRegister} requiredMark={false}>
                      <Form.Item
                        label="用户名"
                        name="username"
                        rules={[
                          { required: true, message: "请输入用户名" },
                          { min: 2, max: 16 },
                        ]}
                      >
                        <Input size="large" placeholder="如：算法小王" autoComplete="username" />
                      </Form.Item>
                      <Form.Item
                        label="邮箱"
                        name="email"
                        rules={[
                          { required: true, message: "请输入邮箱" },
                          { type: "email", message: "邮箱格式不正确" },
                        ]}
                      >
                        <Input size="large" placeholder="example@domain.com" autoComplete="email" />
                      </Form.Item>
                      <Form.Item
                        label="密码"
                        name="password"
                        rules={[
                          { required: true, message: "请输入密码" },
                          { min: 6, message: "至少 6 位" },
                        ]}
                      >
                        <Input.Password size="large" placeholder="至少 6 位" autoComplete="new-password" />
                      </Form.Item>
                      <Form.Item
                        label="确认密码"
                        name="confirm"
                        dependencies={["password"]}
                        rules={[
                          { required: true, message: "请再次输入密码" },
                          ({ getFieldValue }) => ({
                            validator(_, value) {
                              if (!value || getFieldValue("password") === value) return Promise.resolve();
                              return Promise.reject(new Error("两次输入不一致"));
                            },
                          }),
                        ]}
                      >
                        <Input.Password size="large" placeholder="请再次输入密码" autoComplete="new-password" />
                      </Form.Item>
                      <Form.Item
                        name="agree"
                        valuePropName="checked"
                        rules={[{
                          validator: (_, v) => (v ? Promise.resolve() : Promise.reject(new Error("请同意条款"))),
                        }]}
                      >
                        <Checkbox>同意服务条款与隐私政策</Checkbox>
                      </Form.Item>
                      <Button type="primary" htmlType="submit" size="large" block loading={loading}>
                        注册
                      </Button>
                      <Divider>已经有账号？</Divider>
                      <Button block onClick={() => setMode("登录")}>前往登录</Button>
                    </Form>
                  )}
                </motion.div>
              </AnimatePresence>
            </Card>
          </div>
        </section>
        <Footer />
      </div>
    </div>
  );
};

export default Auth;