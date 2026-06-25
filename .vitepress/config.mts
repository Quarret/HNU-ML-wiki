import { withMermaid } from 'vitepress-plugin-mermaid'

export default withMermaid({
  lang: 'zh-CN',
  title: '机器学习复习 Wiki',
  description: '面向新手、贯彻费曼学习法的《机器学习》(西瓜书) 复习笔记，含 LaTeX 推导与流程图。',
  lastUpdated: false,
  cleanUrls: true,

  mermaid: {
    flowchart: {
      useMaxWidth: false,
      htmlLabels: true,
      wrappingWidth: 1000
    }
  },

  head: [
    ['meta', { name: 'theme-color', content: '#3b82f6' }],
    ['meta', { name: 'viewport', content: 'width=device-width, initial-scale=1.0' }]
  ],

  markdown: {
    math: true,
    lineNumbers: true,
    image: {
      lazyLoading: true
    }
  },

  themeConfig: {
    outline: {
      level: [2, 3],
      label: '本页目录'
    },

    nav: [
      { text: '首页', link: '/' },
      { text: '学习方法', link: '/guide/feynman' },
      {
        text: '章节',
        items: [
          { text: '01 绪论', link: '/chapters/ch01-introduction' },
          { text: '02 模型评估与选择', link: '/chapters/ch02-evaluation' },
          { text: '03 线性模型', link: '/chapters/ch03-linear-model' },
          { text: '全部章节', link: '/chapters/ch04-decision-tree' }
        ]
      },
      { text: '自测检验', link: '/quiz/' }
    ],

    sidebar: [
      {
        text: '开始之前',
        collapsed: false,
        items: [
          { text: '本站介绍', link: '/' },
          { text: '费曼学习法', link: '/guide/feynman' }
        ]
      },
      {
        text: '正文章节',
        collapsed: false,
        items: [
          { text: '第 1 章 · 绪论', link: '/chapters/ch01-introduction' },
          { text: '第 2 章 · 模型评估与选择', link: '/chapters/ch02-evaluation' },
          { text: '第 3 章 · 线性模型', link: '/chapters/ch03-linear-model' },
          { text: '第 4 章 · 决策树', link: '/chapters/ch04-decision-tree' },
          { text: '第 5 章 · 神经网络', link: '/chapters/ch05-neural-network' },
          { text: '第 6 章 · 支持向量机', link: '/chapters/ch06-svm' },
          { text: '第 7 章 · 贝叶斯分类器', link: '/chapters/ch07-bayes' },
          { text: '第 8 章 · 集成学习', link: '/chapters/ch08-ensemble' },
          { text: '第 9 章 · 聚类', link: '/chapters/ch09-clustering' },
          { text: '第 10 章 · 降维与度量学习', link: '/chapters/ch10-dimension-reduction' },
          { text: '第 11 章 · 特征选择与稀疏学习', link: '/chapters/ch11-feature-selection' },
          { text: '第 12 章 · 计算学习理论', link: '/chapters/ch12-learning-theory' },
          { text: '第 13 章 · 半监督学习', link: '/chapters/ch13-semi-supervised' },
          { text: '第 14 章 · 概率图模型', link: '/chapters/ch14-graphical-model' },
          { text: '第 15 章 · 规则学习', link: '/chapters/ch15-rule-learning' },
          { text: '第 16 章 · 强化学习', link: '/chapters/ch16-reinforcement-learning' }
        ]
      },
      {
        text: '自测检验',
        collapsed: false,
        items: [
          { text: '检验说明', link: '/quiz/' },
          { text: '第一套 · 第 1-4 章', link: '/quiz/set-a' },
          { text: '第二套 · 第 5-8 章', link: '/quiz/set-b' },
          { text: '第三套 · 第 9-12 章', link: '/quiz/set-c' },
          { text: '第四套 · 第 13-16 章', link: '/quiz/set-d' }
        ]
      }
    ],

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索',
            buttonAriaLabel: '搜索文档'
          },
          modal: {
            displayDetails: '显示详情',
            resetButtonTitle: '清除',
            backButtonTitle: '返回',
            noResultsText: '没有找到相关结果',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭'
            }
          }
        }
      }
    },

    docFooter: {
      prev: '上一页',
      next: '下一页'
    },

    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '回到顶部',

    lastUpdatedText: '最后更新于',

    footer: {
      message: '基于周志华《机器学习》(西瓜书) 整理 · 仅供个人学习复习使用',
      copyright: '内容用于学习交流'
    }
  }
})
