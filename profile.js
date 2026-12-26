// 个人资料与成果。改动文字后刷新网页即可预览。
// 研究方向的 id 对应论文的 topic。equal 表示作者名单中前几人共同贡献。
window.profile = {
  name: 'Renjie Tong',
  zhName: '佟仁杰',
  github: 'https://github.com/renjietong1215-gif',
  scholar: 'https://scholar.google.com/citations?user=pbD45Y8AAAAJ&hl=zh-CN',
  email: '',

  topics: [
    {
      id: 'geometry',
      title: { zh: '量子几何', en: 'Quantum geometry' },
      image: 'assets/bands.svg',
      intro: {
        zh: '布洛赫电子的量子几何如何影响霍尔电流？我用微扰理论研究电场引起的二阶霍尔响应。',
        en: 'How does the geometry of Bloch states shape the Hall current? I use perturbation theory to study the response at second order in the electric field.'
      }
    },
    {
      id: 'ai',
      title: { zh: 'AI for Physics', en: 'AI for physics' },
      image: 'assets/spin.svg',
      intro: {
        zh: '热涨落让同一磁体从相同初态走向不同终态。能否用流匹配直接预测终态分布？',
        en: 'Thermal fluctuations can lead a magnet from the same initial state to many different final states. Can flow matching predict their distribution directly?'
      }
    },
    {
      id: 'transport',
      title: { zh: '凝聚态理论', en: 'Condensed matter theory' },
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
      equal: 4,
      year: 2026,
      accepted: 'ICLR 2027',
      arxiv: '2609.34070',
      primaryClass: 'cs.LG',
      code: 'https://github.com/li-peng-yu/FLARE-reproducibility'
    },
    {
      key: 'Wei2026Intrinsic',
      topic: 'geometry',
      title: 'Intrinsic second-order nonlinear Hall effect from perturbation theory',
      authors: ['Zhi-Hao Wei', 'Xiao-Bin Qiang', 'Renjie Tong', 'Hai-Zhou Lu', 'X. C. Xie'],
      equal: 2,
      year: 2026,
      journal: 'Physical Review B',
      volume: '114', issue: '29', pages: 'L291408',
      doi: '10.1103/6k4v-nbmr',
      arxiv: '2611.22229'
    },
    {
      key: 'Qiang2025Linear',
      topic: 'transport',
      title: 'Linear magnetoresistance of two-dimensional massless Dirac fermions in the quantum limit',
      authors: ['Xiao-Bin Qiang', 'Han-Yi Xu', 'Ren-Jie Tong', 'Shuai Li', 'Zi-Xuan Gao', 'Peng-Lu Zhao', 'Hai-Zhou Lu'],
      equal: 3,
      year: 2025,
      journal: 'Physical Review B',
      volume: '112', issue: '22', pages: '224208',
      doi: '10.1103/71gt-mjjf',
      arxiv: '2512.13475'
    }
  ],

  bio: {
    zh: '我是佟仁杰，南方科技大学物理系 2024 级本科生。我从凝聚态理论出发，研究量子几何与电子输运，也在探索如何用机器学习模拟磁化动力学。',
    en: 'I’m Renjie Tong, an undergraduate in the Department of Physics at Southern University of Science and Technology. I study quantum geometry and electronic transport. I also use machine learning to simulate magnetization dynamics.'
  },

  talks: [
    {
      title: { zh: '量子几何简介', en: 'A Brief Introduction to Quantum Geometry' },
      event: { zh: '南科大数理学社冬季研讨会', en: 'SUSTech CMP Winter Workshop' },
      date: '2025-01-13',
      url: 'https://sustech-cmp.github.io/workshop/2025-winter/#15-a-brief-introduction-to-quantum-geometry---renjie-tong-佟仁杰'
    }
  ]
};
