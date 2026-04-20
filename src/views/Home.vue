<template>
  <div class="home">
    <el-card class="intro-card">
      <template #header>
        <div class="card-header">
          <span>活动介绍</span>
        </div>
      </template>
      <div class="intro-content">
        <p>{{ voteRules.description }}</p>
        <div class="vote-info">
          <el-tag type="primary" effect="dark">投票时间：{{ voteRules.startDate }} 至 {{ voteRules.endDate }}</el-tag>
          <el-tag type="success" effect="dark" style="margin-left: 10px;">每人每天限投 {{ voteRules.dailyLimit }} 票</el-tag>
          <el-tag type="warning" effect="dark" style="margin-left: 10px;">今日剩余票数：{{ todayRemainingVotes }}</el-tag>
        </div>
      </div>
    </el-card>

    <div class="search-filter">
      <el-input 
        v-model="searchKeyword" 
        placeholder="搜索候选人姓名或介绍" 
        style="width: 300px; margin-right: 20px;"
        clearable
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <el-select v-model="selectedCategory" placeholder="选择类别" clearable style="width: 150px;">
        <el-option label="助人为乐" value="助人为乐" />
        <el-option label="见义勇为" value="见义勇为" />
        <el-option label="诚实守信" value="诚实守信" />
        <el-option label="敬业奉献" value="敬业奉献" />
        <el-option label="孝老爱亲" value="孝老爱亲" />
      </el-select>
    </div>

    <el-row :gutter="20">
      <el-col :xs="24" :sm="12" :md="8" :lg="6" v-for="candidate in filteredCandidates" :key="candidate.id">
        <el-card class="candidate-card" shadow="hover">
          <div class="candidate-image">
            <img :src="candidate.image" :alt="candidate.name" />
            <div class="vote-badge">
              <span class="vote-count">{{ candidate.votes }}</span>
              <span class="vote-label">票</span>
            </div>
          </div>
          <div class="candidate-info">
            <h3 class="name">{{ candidate.name }}</h3>
            <el-tag size="small" type="primary">{{ candidate.category }}</el-tag>
            <p class="title">{{ candidate.title }}</p>
            <p class="description">{{ candidate.description }}</p>
          </div>
          <div class="card-actions">
            <el-button type="primary" plain @click="goToDetail(candidate.id)">
              <el-icon><View /></el-icon>
              查看详情
            </el-button>
            <el-button type="success" @click="handleVote(candidate)" :loading="votingIds.includes(candidate.id)">
              <el-icon><CircleCheck /></el-icon>
              投票
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-empty v-if="filteredCandidates.length === 0" description="没有找到符合条件的候选人" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useVoteStore } from '@/stores/vote'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, View, CircleCheck } from '@element-plus/icons-vue'

const router = useRouter()
const store = useVoteStore()

const searchKeyword = ref('')
const selectedCategory = ref('')
const votingIds = ref([])

const filteredCandidates = computed(() => {
  let result = store.candidates
  
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(c => 
      c.name.toLowerCase().includes(keyword) || 
      c.description.toLowerCase().includes(keyword)
    )
  }
  
  if (selectedCategory.value) {
    result = result.filter(c => c.category === selectedCategory.value)
  }
  
  return result
})

const voteRules = computed(() => store.voteRules)
const todayRemainingVotes = computed(() => store.todayRemainingVotes)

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
    
    // 模拟网络延迟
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

const goToDetail = (id) => {
  router.push(`/candidate/${id}`)
}

onMounted(() => {
  store.init()
})
</script>

<style scoped>
.home {
  max-width: 1200px;
  margin: 0 auto;
}

.intro-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 18px;
  font-weight: bold;
  color: #409eff;
}

.intro-content p {
  line-height: 1.8;
  color: #606266;
  margin-bottom: 15px;
}

.vote-info {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.search-filter {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
}

.candidate-card {
  margin-bottom: 20px;
  transition: transform 0.3s ease;
}

.candidate-card:hover {
  transform: translateY(-5px);
}

.candidate-image {
  position: relative;
  height: 200px;
  overflow: hidden;
  border-radius: 4px 4px 0 0;
  margin: -20px -20px 15px -20px;
}

.candidate-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.vote-badge {
  position: absolute;
  bottom: 10px;
  right: 10px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 5px 15px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.2);
}

.vote-count {
  font-size: 20px;
  font-weight: bold;
}

.vote-label {
  font-size: 12px;
  margin-left: 5px;
}

.candidate-info {
  margin-bottom: 15px;
}

.name {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 8px;
  color: #303133;
}

.title {
  font-size: 14px;
  color: #606266;
  margin: 8px 0;
}

.description {
  font-size: 13px;
  color: #909399;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-actions {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.card-actions .el-button {
  flex: 1;
}
</style>
