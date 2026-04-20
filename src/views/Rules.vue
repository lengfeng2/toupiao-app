<template>
  <div class="rules">
    <el-card class="rules-card">
      <template #header>
        <div class="card-header">
          <span class="title">投票规则</span>
        </div>
      </template>
      <div class="rules-content">
        <el-timeline>
          <el-timeline-item timestamp="投票时间" placement="top">
            <el-card>
              <h4>活动时间</h4>
              <p>{{ voteRules.startDate }} 至 {{ voteRules.endDate }}</p>
              <p style="color: #909399; font-size: 13px;">请在活动时间内参与投票，逾期投票通道将关闭。</p>
            </el-card>
          </el-timeline-item>
          <el-timeline-item type="primary" timestamp="投票规则" placement="top">
            <el-card>
              <h4>投票规则说明</h4>
              <el-table :data="ruleList" style="width: 100%" border>
                <el-table-column prop="rule" label="规则名称" width="150" />
                <el-table-column prop="description" label="规则说明" />
              </el-table>
              <div class="rule-detail">
                <h5>详细说明：</h5>
                <ul>
                  <li>每位用户每天最多可投 <strong>{{ voteRules.dailyLimit }}</strong> 票</li>
                  <li>每位候选人每天最多可获得同一用户的 <strong>{{ voteRules.perCandidateLimit }}</strong> 票</li>
                  <li>投票时间结束后，系统将自动统计最终票数</li>
                  <li>票数排名前10位的候选人将获得"最美十大成都好人"荣誉称号</li>
                </ul>
              </div>
            </el-card>
          </el-timeline-item>
          <el-timeline-item type="success" timestamp="注意事项" placement="top">
            <el-card>
              <h4>投票注意事项</h4>
              <el-alert
                title="公平投票"
                type="success"
                :closable="false"
                style="margin-bottom: 15px;"
              >
                <template #default>
                  <p>请遵守投票规则，公平公正参与投票活动。系统将对异常投票行为进行监控。</p>
                </template>
              </el-alert>
              <ul class="notice-list">
                <li>
                  <el-icon style="color: #67c23a; margin-right: 8px;"><CircleCheckFilled /></el-icon>
                  严禁使用任何形式的刷票软件或代理刷票
                </li>
                <li>
                  <el-icon style="color: #67c23a; margin-right: 8px;"><CircleCheckFilled /></el-icon>
                  严禁通过有偿方式获取选票
                </li>
                <li>
                  <el-icon style="color: #67c23a; margin-right: 8px;"><CircleCheckFilled /></el-icon>
                  严禁利用恶意程序进行批量投票
                </li>
                <li>
                  <el-icon style="color: #67c23a; margin-right: 8px;"><CircleCheckFilled /></el-icon>
                  如发现违规行为，主办方有权取消相关候选人资格
                </li>
              </ul>
            </el-card>
          </el-timeline-item>
          <el-timeline-item type="warning" timestamp="评选标准" placement="top">
            <el-card>
              <h4>最美十大成都好人评选标准</h4>
              <el-row :gutter="20">
                <el-col :xs="24" :sm="12" v-for="category in categories" :key="category.name">
                  <div class="category-item">
                    <div class="category-icon" :style="{ background: category.color }">
                      <el-icon size="24"><Star /></el-icon>
                    </div>
                    <div class="category-info">
                      <h5>{{ category.name }}</h5>
                      <p>{{ category.description }}</p>
                    </div>
                  </div>
                </el-col>
              </el-row>
            </el-card>
          </el-timeline-item>
          <el-timeline-item type="danger" timestamp="联系方式" placement="top">
            <el-card>
              <h4>联系我们</h4>
              <p>如有疑问，请通过以下方式联系主办方：</p>
              <div class="contact-info">
                <p><el-icon><Phone /></el-icon> 联系电话：400-888-8888</p>
                <p><el-icon><Message /></el-icon> 电子邮箱：vote@example.com</p>
                <p><el-icon><Location /></el-icon> 办公地址：成都市高新区XX路XX号</p>
              </div>
            </el-card>
          </el-timeline-item>
        </el-timeline>
      </div>
    </el-card>

    <el-card class="stats-card" style="margin-top: 20px;">
      <template #header>
        <span>活动统计</span>
      </template>
      <el-row :gutter="20">
        <el-col :xs="12" :sm="6">
          <div class="stat-box">
            <el-icon size="40" color="#409eff"><User /></el-icon>
            <div class="stat-text">
              <span class="stat-value">{{ totalCandidates }}</span>
              <span class="stat-label">位候选人</span>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6">
          <div class="stat-box">
            <el-icon size="40" color="#67c23a"><CircleCheck /></el-icon>
            <div class="stat-text">
              <span class="stat-value">{{ totalVotes }}</span>
              <span class="stat-label">总票数</span>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6">
          <div class="stat-box">
            <el-icon size="40" color="#e6a23c"><Clock /></el-icon>
            <div class="stat-text">
              <span class="stat-value">{{ voteRules.dailyLimit }}</span>
              <span class="stat-label">每日限票</span>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6">
          <div class="stat-box">
            <el-icon size="40" color="#f56c6c"><Award /></el-icon>
            <div class="stat-text">
              <span class="stat-value">10</span>
              <span class="stat-label">最终名额</span>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useVoteStore } from '@/stores/vote'
import { 
  CircleCheckFilled, Star, Phone, Message, Location, 
  User, CircleCheck, Clock, Award 
} from '@element-plus/icons-vue'

const store = useVoteStore()

const voteRules = computed(() => store.voteRules)
const totalCandidates = computed(() => store.candidates.length)
const totalVotes = computed(() => {
  return store.candidates.reduce((sum, c) => sum + c.votes, 0)
})

const ruleList = ref([
  {
    rule: '每日投票限制',
    description: `每位用户每天最多可投 ${voteRules.value.dailyLimit} 票，票数用完后需等待第二天才能继续投票。`
  },
  {
    rule: '单候选人限制',
    description: `每位候选人每天最多可获得同一用户的 ${voteRules.value.perCandidateLimit} 票，防止集中刷票。`
  },
  {
    rule: '投票有效性',
    description: '投票一旦提交即生效，不可撤销，请谨慎选择您支持的候选人。'
  },
  {
    rule: '结果公布',
    description: '投票结束后，主办方将在3个工作日内公布最终评选结果。'
  }
])

const categories = ref([
  {
    name: '助人为乐',
    description: '长期主动帮助他人，积极参与公益事业，事迹突出，群众公认。',
    color: 'linear-gradient(135deg, #409eff 0%, #66b1ff 100%)'
  },
  {
    name: '见义勇为',
    description: '在公民合法权益受到侵害时挺身而出，设法进行保护和援救。',
    color: 'linear-gradient(135deg, #67c23a 0%, #85ce61 100%)'
  },
  {
    name: '诚实守信',
    description: '具有强烈的诚信意识，从事生产活动坚持质量至上，从事经营活动坚持信守契约。',
    color: 'linear-gradient(135deg, #e6a23c 0%, #ebb563 100%)'
  },
  {
    name: '敬业奉献',
    description: '具有崇高职业道德和敬业精神，立足岗位，刻苦钻研，勇于创新。',
    color: 'linear-gradient(135deg, #f56c6c 0%, #f78989 100%)'
  },
  {
    name: '孝老爱亲',
    description: '孝敬父母，关爱子女，夫妻和睦，家庭和谐，事迹感人，群众颂扬。',
    color: 'linear-gradient(135deg, #909399 0%, #b1b3b8 100%)'
  }
])

onMounted(() => {
  store.init()
})
</script>

<style scoped>
.rules {
  max-width: 1000px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 20px;
  font-weight: bold;
  color: #409eff;
}

.rule-detail {
  margin-top: 20px;
}

.rule-detail h5 {
  font-size: 16px;
  color: #303133;
  margin-bottom: 10px;
}

.rule-detail ul {
  list-style: none;
  padding: 0;
}

.rule-detail li {
  padding: 8px 0;
  color: #606266;
  line-height: 1.6;
}

.notice-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.notice-list li {
  display: flex;
  align-items: flex-start;
  padding: 10px 0;
  color: #606266;
  line-height: 1.6;
}

.category-item {
  display: flex;
  align-items: flex-start;
  padding: 15px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 15px;
}

.category-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin-right: 15px;
  flex-shrink: 0;
}

.category-info h5 {
  font-size: 16px;
  color: #303133;
  margin: 0 0 8px 0;
}

.category-info p {
  font-size: 13px;
  color: #606266;
  margin: 0;
  line-height: 1.5;
}

.contact-info {
  margin-top: 15px;
}

.contact-info p {
  display: flex;
  align-items: center;
  padding: 8px 0;
  color: #606266;
}

.contact-info .el-icon {
  margin-right: 8px;
  color: #409eff;
}

.stat-box {
  display: flex;
  align-items: center;
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e7ed 100%);
  border-radius: 8px;
}

.stat-text {
  margin-left: 15px;
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}
</style>
