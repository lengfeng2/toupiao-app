<template>
  <div class="ranking">
    <el-card class="ranking-header">
      <div class="header-content">
        <h2 class="title">票数榜单</h2>
        <p class="subtitle">实时更新 · 公正透明</p>
      </div>
    </el-card>

    <el-row :gutter="20" class="top-three">
      <el-col :xs="24" :sm="8" v-for="(candidate, index) in topThree" :key="candidate.id">
        <el-card 
          class="top-card" 
          :class="`rank-${index + 1}`"
          shadow="hover"
        >
          <div class="rank-badge">
            <span class="rank-number">{{ index + 1 }}</span>
          </div>
          <div class="candidate-avatar">
            <img :src="candidate.image" :alt="candidate.name" />
          </div>
          <div class="candidate-info">
            <h3 class="name">{{ candidate.name }}</h3>
            <el-tag size="small" type="primary">{{ candidate.category }}</el-tag>
            <p class="title">{{ candidate.title }}</p>
          </div>
          <div class="vote-info">
            <span class="vote-count">{{ candidate.votes }}</span>
            <span class="vote-label">票</span>
          </div>
          <el-button type="primary" plain @click="goToDetail(candidate.id)" style="width: 100%; margin-top: 10px;">
            查看详情
          </el-button>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="ranking-list-card">
      <template #header>
        <div class="list-header">
          <span>完整榜单</span>
          <el-select v-model="sortBy" placeholder="排序方式" size="small" style="width: 120px;">
            <el-option label="票数排序" value="votes" />
            <el-option label="姓名排序" value="name" />
          </el-select>
        </div>
      </template>
      <el-table :data="sortedList" style="width: 100%" stripe>
        <el-table-column prop="ranking" label="排名" width="80" align="center">
          <template #default="scope">
            <div class="table-rank">
              <span 
                v-if="scope.row.ranking <= 3" 
                class="rank-medal"
                :class="`medal-${scope.row.ranking}`"
              >
                {{ scope.row.ranking }}
              </span>
              <span v-else>{{ scope.row.ranking }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="候选人" min-width="200">
          <template #default="scope">
            <div class="table-candidate">
              <img :src="scope.row.image" :alt="scope.row.name" class="table-avatar" />
              <div class="table-info">
                <div class="table-name">{{ scope.row.name }}</div>
                <div class="table-category">
                  <el-tag size="mini" type="info">{{ scope.row.category }}</el-tag>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="荣誉称号" min-width="150" />
        <el-table-column prop="votes" label="票数" width="120" align="center">
          <template #default="scope">
            <span class="table-votes">{{ scope.row.votes }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" align="center">
          <template #default="scope">
            <el-button size="small" type="primary" plain @click="goToDetail(scope.row.id)">
              查看详情
            </el-button>
            <el-button size="small" type="success" @click="handleVote(scope.row)" :loading="votingIds.includes(scope.row.id)">
              投票
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card class="stats-card" style="margin-top: 20px;">
      <template #header>
        <span>投票统计</span>
      </template>
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6">
          <div class="stat-item">
            <div class="stat-value">{{ totalCandidates }}</div>
            <div class="stat-label">候选人总数</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6">
          <div class="stat-item">
            <div class="stat-value">{{ totalVotes }}</div>
            <div class="stat-label">总票数</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6">
          <div class="stat-item">
            <div class="stat-value">{{ todayRemainingVotes }}</div>
            <div class="stat-label">今日剩余票数</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6">
          <div class="stat-item">
            <div class="stat-value">{{ voteRules.dailyLimit }}</div>
            <div class="stat-label">每日限投票数</div>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useVoteStore } from '@/stores/vote'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const store = useVoteStore()

const sortBy = ref('votes')
const votingIds = ref([])

const rankingList = computed(() => store.getRanking())

const topThree = computed(() => rankingList.value.slice(0, 3))

const sortedList = computed(() => {
  let list = rankingList.value.map((candidate, index) => ({
    ...candidate,
    ranking: index + 1
  }))

  if (sortBy.value === 'name') {
    list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'))
  }

  return list
})

const totalCandidates = computed(() => store.candidates.length)

const totalVotes = computed(() => {
  return store.candidates.reduce((sum, c) => sum + c.votes, 0)
})

const todayRemainingVotes = computed(() => store.todayRemainingVotes)
const voteRules = computed(() => store.voteRules)

const goToDetail = (id) => {
  router.push(`/candidate/${id}`)
}

const handleVote = async (candidate) => {
  const checkResult = store.canVote(candidate.id)
  
  if (!checkResult.canVote) {
    ElMessage.warning(checkResult.message)
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要为 ${candidate.name} 投票吗？`,
      '投票确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    votingIds.value.push(candidate.id)
    
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const voteResult = store.vote(candidate.id)
    
    if (voteResult.canVote) {
      ElMessage.success(`成功为 ${candidate.name} 投票！`)
    } else {
      ElMessage.error(voteResult.message)
    }
  } catch {
    // 用户取消投票
  } finally {
    const index = votingIds.value.indexOf(candidate.id)
    if (index > -1) {
      votingIds.value.splice(index, 1)
    }
  }
}

onMounted(() => {
  store.init()
})
</script>

<style scoped>
.ranking {
  max-width: 1200px;
  margin: 0 auto;
}

.ranking-header {
  margin-bottom: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.header-content {
  text-align: center;
  color: white;
}

.title {
  font-size: 32px;
  font-weight: bold;
  margin-bottom: 10px;
}

.subtitle {
  font-size: 16px;
  opacity: 0.9;
}

.top-three {
  margin-bottom: 30px;
}

.top-card {
  text-align: center;
  position: relative;
  overflow: visible;
}

.rank-badge {
  position: absolute;
  top: -15px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
}

.rank-number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  font-size: 20px;
  font-weight: bold;
  color: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.rank-1 .rank-number {
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
}

.rank-2 .rank-number {
  background: linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 100%);
}

.rank-3 .rank-number {
  background: linear-gradient(135deg, #cd7f32 0%, #daa520 100%);
}

.candidate-avatar {
  width: 120px;
  height: 120px;
  margin: 20px auto 15px;
  border-radius: 50%;
  overflow: hidden;
  border: 4px solid #e4e7ed;
}

.candidate-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.candidate-info .name {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.candidate-info .title {
  font-size: 14px;
  color: #606266;
  margin-top: 8px;
}

.vote-info {
  margin: 15px 0;
  padding: 10px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e7ed 100%);
  border-radius: 8px;
}

.vote-count {
  font-size: 28px;
  font-weight: bold;
  color: #409eff;
}

.vote-label {
  font-size: 14px;
  color: #909399;
  margin-left: 5px;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 18px;
  font-weight: bold;
}

.table-rank {
  font-size: 16px;
  font-weight: bold;
}

.rank-medal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  color: white;
  font-size: 14px;
}

.medal-1 {
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
}

.medal-2 {
  background: linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 100%);
}

.medal-3 {
  background: linear-gradient(135deg, #cd7f32 0%, #daa520 100%);
}

.table-candidate {
  display: flex;
  align-items: center;
}

.table-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
  margin-right: 12px;
}

.table-info .table-name {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.table-votes {
  font-size: 18px;
  font-weight: bold;
  color: #409eff;
}

.stats-card .stat-item {
  text-align: center;
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e7ed 100%);
  border-radius: 8px;
}

.stats-card .stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 8px;
}

.stats-card .stat-label {
  font-size: 14px;
  color: #606266;
}
</style>
