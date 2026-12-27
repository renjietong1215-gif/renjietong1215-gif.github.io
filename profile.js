// 个人资料与成果。改动文字后刷新网页即可预览。
// 研究方向的 id 对应论文的 topic。同一方向的项目写在 project 中，与论文一起筛选。
// equal 控制主页在前几位作者姓名后显示共同贡献星号。
window.profile = {
  name: 'Renjie Tong',
  zhName: '佟仁杰',
  github: 'https://github.com/renjietong1215-gif',
  scholar: 'https://scholar.google.com/citations?user=pbD45Y8AAAAJ&hl=zh-CN',
  email: '',

  topics: [
    {
      id: 'geometry',
      title: { zh: '量子几何', en: 'Quantum Geometry' },
      image: 'assets/bands.svg',
      intro: {
        zh: '布洛赫电子的量子几何如何影响霍尔电流？我用微扰理论研究电场引起的二阶霍尔响应。',
        en: 'How does the geometry of Bloch states shape the Hall current? I use perturbation theory to study the response at second order in the electric field.'
      }
    },
    {
      id: 'ai',
      title: { zh: 'AI for Physics', en: 'AI for Physics' },
      image: 'assets/spin.svg',
      intro: {
        zh: '热涨落如何影响磁体的终态？我用流匹配模型 FLARE 预测终态分布，用 MagBench 比较不同模型的表现。',
        en: 'How do thermal fluctuations shape a magnet’s final state? I use FLARE to predict the distribution of outcomes and MagBench to compare models.'
      },
      project: {
        id: 'magbench',
        name: 'MagBench',
        label: { zh: 'AI4Phys 项目', en: 'AI4Phys project' },
        image: 'assets/domain-wall.svg',
        intro: {
          zh: 'MagBench 是磁化动力学模型的评测基准，目前收录了 FLARE 等 8 个模型。速度榜比较预测磁化终态的耗时，物理表现榜考察模型能否重现热涨落、畴壁运动等现象。',
          en: 'MagBench evaluates eight models of magnetization dynamics, including FLARE. Separate leaderboards show how fast each model predicts the final magnetization and how well it captures effects such as thermal fluctuations and domain wall motion.'
        },
        links: [
          { hash: '', zh: '模型排行榜', en: 'Leaderboards' },
          { hash: '#tasks', zh: '评测任务', en: 'Tasks' }
        ]
      }
    },
    {
      id: 'transport',
      title: { zh: '量子输运', en: 'Quantum Transport' },
      image: 'assets/transport.svg',
      intro: {
        zh: '强磁场下，石墨烯为何表现出线性磁阻？我研究杂质散射在量子极限下的作用。',
        en: 'Why does graphene exhibit linear magnetoresistance? I study how impurities scatter electrons in the quantum limit.'
      }
    }
  ],

  papers: [
    {
      key: 'Li2026FLARE',
      topic: 'ai',
      title: 'FLARE: Flow Matching with Local Axis-Angle Representations for Stochastic Micromagnetic Evolution',
      authors: ['Pengyu Li', 'Renjie Tong', 'Xuanlue Jiang', 'Jianmin Li', 'Yuanyuan Zhou'],
      equal: 2,
      year: 2026,
      accepted: 'ICLR 2027',
      arxiv: '2609.34070',
      primaryClass: 'cs.LG',
      code: 'https://github.com/li-peng-yu/FLARE-reproducibility'
    },
    {
      key: '6k4v-nbmr',
      topic: 'geometry',
      title: 'Intrinsic second-order nonlinear Hall effect from perturbation theory',
      authors: ['Zhi-Hao Wei', 'Xiao-Bin Qiang', 'Renjie Tong', 'Hai-Zhou Lu', 'X. C. Xie'],
      equal: 2,
      year: 2026, month: 'Nov',
      journal: 'Physical Review B', bibJournal: 'Phys. Rev. B',
      volume: '114', issue: '29', pages: 'L291408', numpages: 6,
      doi: '10.1103/6k4v-nbmr',
      arxiv: '2611.22229'
    },
    {
      key: '71gt-mjjf',
      topic: 'transport',
      title: 'Linear magnetoresistance of two-dimensional massless Dirac fermions in the quantum limit',
      authors: ['Xiao-Bin Qiang', 'Han-Yi Xu', 'Ren-Jie Tong', 'Shuai Li', 'Zi-Xuan Gao', 'Peng-Lu Zhao', 'Hai-Zhou Lu'],
      equal: 3,
      year: 2025, month: 'Dec',
      journal: 'Physical Review B', bibJournal: 'Phys. Rev. B',
      volume: '112', issue: '22', pages: '224208', numpages: 6,
      doi: '10.1103/71gt-mjjf',
      arxiv: '2512.13475'
    }
  ],

  bio: {
    zh: '我是佟仁杰，南方科技大学物理系 2024 级本科生。我从凝聚态理论出发，研究量子几何与量子输运，也在探索如何用机器学习模拟磁化动力学。',
    en: 'I’m Renjie Tong, an undergraduate in the Department of Physics at Southern University of Science and Technology. I study quantum geometry and quantum transport. I also use machine learning to simulate magnetization dynamics.'
  },

  // 此列表为空时，网站自动隐藏报告栏。
  talks: []
};
