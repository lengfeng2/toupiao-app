<template>
  <div class="candidate-detail" v-if="candidate">
    <el-breadcrumb separator="/" class="breadcrumb">
      <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>候选人详情</el-breadcrumb-item>
      <el-breadcrumb-item>{{ candidate.name }}</el-breadcrumb-item>
    </el-breadcrumb>

    <el-row :gutter="20">
      <el-col :xs="24" :md="8">
        <el-card class="info-card">
          <div class="candidate-avatar">
            <img :src="candidate.image" :alt="candidate.name" />
          </div>
          <div class="basic-info">
            <h2 class="name">{{ candidate.name }}</h2>
            <el-tag type="primary" size="large">{{ candidate.category }}</el-tag>
            <p class="title">{{ candidate.title }}</p>
            <div class="vote-stats">
              <div class="stat-item">
                <span class="stat-value">{{ candidate.votes }}</span>
                <span class="stat-label">当前票数</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">{{ ranking }}</span>
                <span class="stat-label">当前排名</span>
              </div>
            </div>
          </div>
          <div class="action-buttons">
            <el-button 
              type="primary" 
              size="large" 
              style="width: 100%; margin-bottom: 10px;"
              @click="handleVote"
              :loading="isVoting"
            >
              <el-icon><CircleCheck /></el-icon>
              为他/她投票
            </el-button>
            <el-button 
              type="warning" 
              size="large" 
              style="width: 100%;"
              @click="handleShare"
            >
              <el-icon><Share /></el-icon>
              分享拉票
            </el-button>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :md="16">
        <el-card class="detail-card">
          <template #header>
            <div class="card-header">
              <span>个人事迹</span>
              <el-tag type="success">今日剩余票数：{{ todayRemainingVotes }}</el-tag>
            </div>
          </template>
          <div class="description-content">
            <p>{{ candidate.description }}</p>
            <p>
              张三同志（示例扩展内容）自2010年开始参与社区志愿服务工作，十多年来始终坚守在志愿服务第一线。
              他不仅自己积极参与各项志愿服务活动，还主动组织成立了社区志愿服务队，带动了更多的居民参与到志愿服务中来。
              他的团队常年为社区内的孤寡老人、残疾人、困难家庭提供帮助，包括日常照料、医疗陪护、心理疏导等多方面的服务。
            </p>
            <p>
              在新冠肺炎疫情期间，张三同志更是主动请缨，第一时间报名参与社区疫情防控工作。
              他连续三个多月坚守在防控一线，负责人员登记、体温测量、物资配送、政策宣传等工作，
              每天工作时间超过12小时，为社区疫情防控工作做出了突出贡献。
            </p>
            <p>
              张三同志的先进事迹先后被多家媒体报道，他本人也多次获得"优秀志愿者"、"道德模范"等荣誉称号。
              他用自己的实际行动践行着社会主义核心价值观，传递着社会正能量，成为了大家学习的榜样。
            </p>
          </div>
        </el-card>

        <el-card class="share-card" style="margin-top: 20px;">
          <template #header>
            <span>分享拉票</span>
          </template>
          <div class="share-content">
            <p class="share-tip">扫描下方二维码，为 {{ candidate.name }} 投票！</p>
            <div class="qrcode-container">
              <img v-if="qrcodeUrl" :src="qrcodeUrl" alt="二维码" class="qrcode-image" />
              <div v-else class="qrcode-loading">
                <el-icon class="is-loading" size="40"><Loading /></el-icon>
                <p>生成二维码中...</p>
              </div>
            </div>
            <div class="share-links">
              <el-button type="primary" plain circle title="微信分享">
                <el-icon size="20"><ChatDotRound /></el-icon>
              </el-button>
              <el-button type="success" plain circle title="朋友圈">
                <el-icon size="20"><Connection /></el-icon>
              </el-button>
              <el-button type="danger" plain circle title="微博">
                <el-icon size="20"><Share /></el-icon>
              </el-button>
              <el-button type="primary" plain circle title="复制链接" @click="copyLink">
                <el-icon size="20"><Link /></el-icon>
              </el-button>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>

  <el-empty v-else description="候选人不存在" />
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useVoteStore } from '@/stores/vote'
import { ElMessage, ElMessageBox } from 'element-plus'
import { CircleCheck, Share, Picture, ChatDotRound, Connection, Link, Loading } from '@element-plus/icons-vue'
import QRCode from 'qrcode'

const route = useRoute()
const router = useRouter()
const store = useVoteStore()

const candidate = ref(null)
const isVoting = ref(false)
const qrcodeUrl = ref('')

const ranking = computed(() => {
  if (!candidate.value) return 0
  const rankingList = store.getRanking()
  return rankingList.findIndex(c => c.id === candidate.value.id) + 1
})

const todayRemainingVotes = computed(() => store.todayRemainingVotes)

const loadCandidate = () => {
  const id = route.params.id
  candidate.value = store.getCandidateById(id)
  if (!candidate.value) {
    ElMessage.error('候选人不存在')
    router.push('/')
  }
}

const handleVote = async () => {
  if (!candidate.value) return

  const checkResult = store.canVote(candidate.value.id)
  
  if (!checkResult.canVote) {
    ElMessage.warning(checkResult.message)
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要为 ${candidate.value.name} 投票吗？`,
      '投票确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    isVoting.value = true
    
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const voteResult = store.vote(candidate.value.id)
    
    if (voteResult.canVote) {
      ElMessage.success(`成功为 ${candidate.value.name} 投票！`)
    } else {
      ElMessage.error(voteResult.message)
    }
  } catch {
    // 用户取消投票
  } finally {
    isVoting.value = false
  }
}

const handleShare = () => {
  ElMessage.info('分享功能已触发，请选择分享方式')
}

const copyLink = () => {
  const link = window.location.href
  navigator.clipboard.writeText(link).then(() => {
    ElMessage.success('链接已复制到剪贴板')
  }).catch(() => {
    ElMessage.error('复制失败，请手动复制链接')
  })
}

const generateQRCode = async () => {
  if (!candidate.value) return
  
  try {
    const shareUrl = `${window.location.origin}/candidate/${candidate.value.id}`
    const qrcodeDataUrl = await QRCode.toDataURL(shareUrl, {
      width: 180,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    })
    qrcodeUrl.value = qrcodeDataUrl
  } catch (error) {
    console.error('生成二维码失败:', error)
    ElMessage.error('生成二维码失败')
  }
}

watch(candidate, (newCandidate) => {
  if (newCandidate) {
    generateQRCode()
  }
})

onMounted(() => {
  store.init()
  loadCandidate()
})
</script>

<style scoped>
.candidate-detail {
  max-width: 1200px;
  margin: 0 auto;
}

.breadcrumb {
  margin-bottom: 20px;
}

.info-card {
  text-align: center;
}

.candidate-avatar {
  width: 200px;
  height: 200px;
  margin: 0 auto 20px;
  border-radius: 50%;
  overflow: hidden;
  border: 5px solid #409eff;
  box-shadow: 0 4px 20px rgba(64, 158, 255, 0.3);
}

.candidate-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.basic-info .name {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 10px;
}

.basic-info .title {
  font-size: 16px;
  color: #606266;
  margin-top: 10px;
}

.vote-stats {
  display: flex;
  justify-content: space-around;
  margin: 20px 0;
  padding: 15px 0;
  border-top: 1px solid #ebeef5;
  border-bottom: 1px solid #ebeef5;
}

.stat-item {
  text-align: center;
}

.stat-value {
  display: block;
  font-size: 32px;
  font-weight: bold;
  color: #409eff;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.action-buttons {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 18px;
  font-weight: bold;
}

.description-content {
  line-height: 2;
  color: #606266;
}

.description-content p {
  margin-bottom: 15px;
  text-indent: 2em;
}

.share-content {
  text-align: center;
}

.share-tip {
  font-size: 16px;
  color: #606266;
  margin-bottom: 20px;
}

.qrcode-container {
  width: 180px;
  height: 180px;
  margin: 0 auto 20px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.qrcode-image {
  width: 180px;
  height: 180px;
  object-fit: contain;
  border: 2px solid #ebeef5;
  border-radius: 8px;
  padding: 10px;
  background: white;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.qrcode-loading {
  width: 180px;
  height: 180px;
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #909399;
}

.qrcode-loading p {
  margin-top: 10px;
  font-size: 14px;
}

.tip-text {
  font-size: 12px;
  color: #c0c4cc;
}

.share-links {
  display: flex;
  justify-content: center;
  gap: 15px;
}
</style>
