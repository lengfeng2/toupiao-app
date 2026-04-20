import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 默认候选人数据
const defaultCandidates = [
  {
    id: 1,
    name: '张三',
    title: '助人为乐模范',
    description: '张三同志长期致力于社区志愿服务，累计服务时长超过5000小时，帮助了数百位困难群众解决生活难题。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E4%B8%AD%E5%9B%BD%E6%88%90%E5%B8%82%E8%80%81%E5%B9%B4%E7%94%B7%E5%AD%90%EF%BC%8C%E5%9C%A8%E7%A4%BE%E5%8C%BA%E6%9C%8D%E5%8A%A1%E4%B8%AD%E5%BF%83%E5%B8%AE%E5%8A%A9%E8%80%81%E4%BA%BA%EF%BC%8C%E6%AD%A3%E9%9D%A2%E7%85%A7%E7%89%87%EF%BC%8C%E4%B8%93%E4%B8%9A%E6%91%84%E5%BD%B1%EF%BC%8C%E9%AB%98%E6%B8%85%E6%99%B0%E5%BA%A6&image_size=square',
    votes: 1256,
    category: '助人为乐'
  },
  {
    id: 2,
    name: '李四',
    title: '见义勇为模范',
    description: '李四同志在危急时刻挺身而出，多次成功救助遇险群众，用实际行动诠释了新时代公民的责任与担当。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E4%B8%AD%E5%9B%BD%E6%88%90%E5%B8%82%E4%B8%AD%E5%B9%B4%E7%94%B7%E5%AD%90%EF%BC%8C%E8%A7%81%E4%B9%89%E5%8B%87%E4%B8%BA%E8%82%8C%E5%A5%B8%E5%B8%88%E5%85%83%E7%9A%84%E5%A5%A5%E5%B0%94%E6%9B%BC%E5%85%8B%E9%A3%8E%E6%A0%BC%E7%85%A7%E7%89%87%EF%BC%8C%E6%AD%A3%E9%9D%A2%E7%85%A7%E7%89%87%EF%BC%8C%E4%B8%93%E4%B8%9A%E6%91%84%E5%BD%B1%EF%BC%8C%E9%AB%98%E6%B8%85%E6%99%B0%E5%BA%A6&image_size=square',
    votes: 1089,
    category: '见义勇为'
  },
  {
    id: 3,
    name: '王五',
    title: '诚实守信模范',
    description: '王五同志三十年如一日，坚守诚信经营理念，从不拖欠客户货款，从不销售假冒伪劣产品，赢得了社会各界的广泛赞誉。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E4%B8%AD%E5%9B%BD%E6%88%90%E5%B8%82%E4%B8%AD%E5%B9%B4%E7%94%B7%E5%AD%90%EF%BC%8C%E8%AF%9A%E5%AE%9E%E5%AE%88%E4%BF%A1%E7%9A%84%E4%BC%81%E4%B8%9A%E5%AE%B6%E9%A3%8E%E6%A0%BC%E7%85%A7%E7%89%87%EF%BC%8C%E6%AD%A3%E9%9D%A2%E7%85%A7%E7%89%87%EF%BC%8C%E4%B8%93%E4%B8%9A%E6%91%84%E5%BD%B1%EF%BC%8C%E9%AB%98%E6%B8%85%E6%99%B0%E5%BA%A6&image_size=square',
    votes: 956,
    category: '诚实守信'
  },
  {
    id: 4,
    name: '赵六',
    title: '敬业奉献模范',
    description: '赵六同志在平凡的工作岗位上兢兢业业，数十年如一日，多次获得先进工作者称号，为单位发展做出了突出贡献。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E4%B8%AD%E5%9B%BD%E6%88%90%E5%B8%82%E4%B8%AD%E5%B9%B4%E7%94%B7%E5%AD%90%EF%BC%8C%E6%95%AC%E4%B8%9A%E5%A5%89%E7%8C%AE%E7%9A%84%E5%B7%A5%E4%BD%9C%E8%80%85%E9%A3%8E%E6%A0%BC%E7%85%A7%E7%89%87%EF%BC%8C%E6%AD%A3%E9%9D%A2%E7%85%A7%E7%89%87%EF%BC%8C%E4%B8%93%E4%B8%9A%E6%91%84%E5%BD%B1%EF%BC%8C%E9%AB%98%E6%B8%85%E6%99%B0%E5%BA%A6&image_size=square',
    votes: 1123,
    category: '敬业奉献'
  },
  {
    id: 5,
    name: '孙七',
    title: '孝老爱亲模范',
    description: '孙七同志多年来悉心照顾年迈的父母和患病的家人，用行动诠释了中华民族孝老爱亲的传统美德。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E4%B8%AD%E5%9B%BD%E6%88%90%E5%B8%82%E4%B8%AD%E5%B9%B4%E5%A5%B3%E5%AD%90%EF%BC%8C%E5%AD%9D%E8%80%81%E7%88%B1%E4%BA%B2%E7%9A%84%E5%A5%B3%E6%80%A7%E9%A3%8E%E6%A0%BC%E7%85%A7%E7%89%87%EF%BC%8C%E6%AD%A3%E9%9D%A2%E7%85%A7%E7%89%87%EF%BC%8C%E4%B8%93%E4%B8%9A%E6%91%84%E5%BD%B1%EF%BC%8C%E9%AB%98%E6%B8%85%E6%99%B0%E5%BA%A6&image_size=square',
    votes: 876,
    category: '孝老爱亲'
  },
  {
    id: 6,
    name: '周八',
    title: '助人为乐模范',
    description: '周八同志积极参与各项公益活动，组织志愿者队伍，为社区居民提供各种便民服务，深受群众好评。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E4%B8%AD%E5%9B%BD%E6%88%90%E5%B8%82%E9%9D%92%E5%B9%B4%E7%94%B7%E5%AD%90%EF%BC%8C%E5%BF%97%E6%84%BF%E8%80%85%E6%9C%8D%E5%8A%A1%E9%A3%8E%E6%A0%BC%E7%85%A7%E7%89%87%EF%BC%8C%E6%AD%A3%E9%9D%A2%E7%85%A7%E7%89%87%EF%BC%8C%E4%B8%93%E4%B8%9A%E6%91%84%E5%BD%B1%EF%BC%8C%E9%AB%98%E6%B8%85%E6%99%B0%E5%BA%A6&image_size=square',
    votes: 1034,
    category: '助人为乐'
  },
  {
    id: 7,
    name: '吴九',
    title: '见义勇为模范',
    description: '吴九同志在一次火灾中不顾个人安危，冲入火场救出被困群众，自己却被烧伤，展现了大无畏的英雄气概。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E4%B8%AD%E5%9B%BD%E6%88%90%E5%B8%82%E4%B8%AD%E5%B9%B4%E7%94%B7%E5%AD%90%EF%BC%8C%E6%B6%88%E9%98%B2%E5%91%98%E8%A7%81%E4%B9%89%E5%8B%87%E4%B8%BA%E9%A3%8E%E6%A0%BC%E7%85%A7%E7%89%87%EF%BC%8C%E6%AD%A3%E9%9D%A2%E7%85%A7%E7%89%87%EF%BC%8C%E4%B8%93%E4%B8%9A%E6%91%84%E5%BD%B1%EF%BC%8C%E9%AB%98%E6%B8%85%E6%99%B0%E5%BA%A6&image_size=square',
    votes: 1156,
    category: '见义勇为'
  },
  {
    id: 8,
    name: '郑十',
    title: '诚实守信模范',
    description: '郑十同志经营一家小商店，多年来坚持童叟无欺，价格公道，即使在困难时期也从不涨价，赢得了顾客的信任。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E4%B8%AD%E5%9B%BD%E6%88%90%E5%B8%82%E8%80%81%E5%B9%B4%E7%94%B7%E5%AD%90%EF%BC%8C%E5%B0%8F%E5%95%86%E8%AF%9A%E5%AE%9E%E7%BB%8F%E8%90%A5%E9%A3%8E%E6%A0%BC%E7%85%A7%E7%89%87%EF%BC%8C%E6%AD%A3%E9%9D%A2%E7%85%A7%E7%89%87%EF%BC%8C%E4%B8%93%E4%B8%9A%E6%91%84%E5%BD%B1%EF%BC%8C%E9%AB%98%E6%B8%85%E6%99%B0%E5%BA%A6&image_size=square',
    votes: 892,
    category: '诚实守信'
  },
  {
    id: 9,
    name: '冯十一',
    title: '敬业奉献模范',
    description: '冯十一同志作为一名教师，数十年如一日坚守讲台，关爱学生，教学成绩突出，多次获得优秀教师称号。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E4%B8%AD%E5%9B%BD%E6%88%90%E5%B8%82%E4%B8%AD%E5%B9%B4%E5%A5%B3%E5%AD%90%EF%BC%8C%E8%80%81%E5%B8%88%E6%95%AC%E4%B8%9A%E5%A5%89%E7%8C%AE%E9%A3%8E%E6%A0%BC%E7%85%A7%E7%89%87%EF%BC%8C%E6%AD%A3%E9%9D%A2%E7%85%A7%E7%89%87%EF%BC%8C%E4%B8%93%E4%B8%9A%E6%91%84%E5%BD%B1%EF%BC%8C%E9%AB%98%E6%B8%85%E6%99%B0%E5%BA%A6&image_size=square',
    votes: 1078,
    category: '敬业奉献'
  },
  {
    id: 10,
    name: '陈十二',
    title: '孝老爱亲模范',
    description: '陈十二同志不仅照顾自己的父母，还主动照顾邻居孤寡老人，多年如一日，用爱心温暖了整个社区。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E4%B8%AD%E5%9B%BD%E6%88%90%E5%B8%82%E9%9D%92%E5%B9%B4%E5%A5%B3%E5%AD%90%EF%BC%8C%E5%AD%9D%E8%80%81%E7%88%B1%E4%BA%B2%E5%BF%97%E6%84%BF%E8%80%85%E9%A3%8E%E6%A0%BC%E7%85%A7%E7%89%87%EF%BC%8C%E6%AD%A3%E9%9D%A2%E7%85%A7%E7%89%87%EF%BC%8C%E4%B8%93%E4%B8%9A%E6%91%84%E5%BD%B1%EF%BC%8C%E9%AB%98%E6%B8%85%E6%99%B0%E5%BA%A6&image_size=square',
    votes: 945,
    category: '孝老爱亲'
  }
]

export const useVoteStore = defineStore('vote', () => {
  // 候选人数据
  const candidates = ref([])

  // 投票规则配置
  const voteRules = ref({
    dailyLimit: 2,
    perCandidateLimit: 1,
    startDate: '2026-04-01',
    endDate: '2026-05-01',
    description: '最美十大成都好人评选活动，旨在弘扬社会正气，倡导文明新风，推动公民道德建设。'
  })

  // 用户投票记录（使用 localStorage 存储）
  const userVoteRecords = ref({})

  // 获取今日日期字符串
  const getTodayString = () => {
    const today = new Date()
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  }

  // 获取用户今日已投票数
  const getTodayVotes = (userId = 'default') => {
    const today = getTodayString()
    if (!userVoteRecords.value[userId]) {
      userVoteRecords.value[userId] = {}
    }
    if (!userVoteRecords.value[userId][today]) {
      userVoteRecords.value[userId][today] = {
        total: 0,
        candidates: {}
      }
    }
    return userVoteRecords.value[userId][today]
  }

  // 检查是否可以投票
  const canVote = (candidateId, userId = 'default') => {
    const todayVotes = getTodayVotes(userId)
    
    // 检查每日总票数限制
    if (todayVotes.total >= voteRules.value.dailyLimit) {
      return { canVote: false, message: `今日已投满${voteRules.value.dailyLimit}票，明天再来吧！` }
    }
    
    // 检查单候选人投票限制
    if (todayVotes.candidates[candidateId] && todayVotes.candidates[candidateId] >= voteRules.value.perCandidateLimit) {
      return { canVote: false, message: `今日已为该候选人投过票，每人每项限投${voteRules.value.perCandidateLimit}票！` }
    }
    
    return { canVote: true, message: '可以投票' }
  }

  // 执行投票
  const vote = (candidateId, userId = 'default') => {
    const checkResult = canVote(candidateId, userId)
    if (!checkResult.canVote) {
      return checkResult
    }

    // 更新候选人票数
    const candidate = candidates.value.find(c => c.id === candidateId)
    if (candidate) {
      candidate.votes++
    }

    // 保存候选人数据（因为票数变化了）
    saveCandidates()

    // 更新用户投票记录
    const todayVotes = getTodayVotes(userId)
    todayVotes.total++
    if (!todayVotes.candidates[candidateId]) {
      todayVotes.candidates[candidateId] = 0
    }
    todayVotes.candidates[candidateId]++

    // 保存到 localStorage
    saveVoteRecords()

    return { canVote: true, message: '投票成功！' }
  }

  // 保存投票记录到 localStorage
  const saveVoteRecords = () => {
    localStorage.setItem('voteRecords', JSON.stringify(userVoteRecords.value))
  }

  // 从 localStorage 加载投票记录
  const loadVoteRecords = () => {
    const saved = localStorage.getItem('voteRecords')
    if (saved) {
      userVoteRecords.value = JSON.parse(saved)
    }
  }

  // 获取票数排行榜
  const getRanking = () => {
    return [...candidates.value].sort((a, b) => b.votes - a.votes)
  }

  // 获取指定候选人信息
  const getCandidateById = (id) => {
    return candidates.value.find(c => c.id === parseInt(id))
  }

  // 更新投票规则
  const updateVoteRules = (newRules) => {
    voteRules.value = { ...voteRules.value, ...newRules }
    localStorage.setItem('voteRules', JSON.stringify(voteRules.value))
  }

  // 从 localStorage 加载投票规则
  const loadVoteRules = () => {
    const saved = localStorage.getItem('voteRules')
    if (saved) {
      voteRules.value = JSON.parse(saved)
    }
  }

  // 保存候选人数据到 localStorage
  const saveCandidates = () => {
    localStorage.setItem('candidates', JSON.stringify(candidates.value))
  }

  // 从 localStorage 加载候选人数据
  const loadCandidates = () => {
    const saved = localStorage.getItem('candidates')
    if (saved) {
      candidates.value = JSON.parse(saved)
    } else {
      // 如果没有保存的数据，使用默认数据
      candidates.value = [...defaultCandidates]
      // 保存默认数据到 localStorage
      saveCandidates()
    }
  }

  // 添加新候选人
  const addCandidate = (candidate) => {
    const newId = Math.max(...candidates.value.map(c => c.id), 0) + 1
    candidates.value.push({
      id: newId,
      votes: 0,
      ...candidate
    })
    saveCandidates()
  }

  // 更新候选人信息
  const updateCandidate = (id, updates) => {
    const index = candidates.value.findIndex(c => c.id === parseInt(id))
    if (index !== -1) {
      candidates.value[index] = { ...candidates.value[index], ...updates }
      saveCandidates()
    }
  }

  // 删除候选人
  const deleteCandidate = (id) => {
    const index = candidates.value.findIndex(c => c.id === parseInt(id))
    if (index !== -1) {
      candidates.value.splice(index, 1)
      saveCandidates()
    }
  }

  // 计算今日剩余票数
  const todayRemainingVotes = computed(() => {
    const todayVotes = getTodayVotes()
    return voteRules.value.dailyLimit - todayVotes.total
  })

  // 初始化
  const init = () => {
    loadCandidates()
    loadVoteRecords()
    loadVoteRules()
  }

  return {
    candidates,
    voteRules,
    userVoteRecords,
    getTodayString,
    getTodayVotes,
    canVote,
    vote,
    saveVoteRecords,
    loadVoteRecords,
    saveCandidates,
    loadCandidates,
    getRanking,
    getCandidateById,
    updateVoteRules,
    loadVoteRules,
    addCandidate,
    updateCandidate,
    deleteCandidate,
    todayRemainingVotes,
    init
  }
})
