import { useEffect } from 'react';

/**
 * 设置页面标题的 Hook
 * @param title 页面标题，会自动添加网站名称后缀
 * @param suffix 网站名称后缀，默认为 " - OJ"
 */
export const useDocumentTitle = (title: string, suffix: string = ' - OJ') => {
  useEffect(() => {
    // 设置新标题
    const newTitle = title + suffix;
    document.title = newTitle;

    // 组件卸载时恢复到默认标题
    return () => {
      // 只有当当前标题还是我们设置的标题时才恢复
      if (document.title === newTitle) {
        document.title = 'OJ - 在线判题系统';
      }
    };
  }, [title, suffix]);
};

