<template>
  <div class="admin">
    <el-card class="admin-header">
      <div class="header-content">
        <h2 class="title">管理后台</h2>
        <el-tag type="primary">系统管理员</el-tag>
      </div>
    </el-card>

    <el-tabs v-model="activeTab" type="card" class="admin-tabs">
      <el-tab-pane label="投票规则配置" name="rules">
        <el-card class="tab-card">
          <template #header>
            <div class="card-header">
              <span>投票规则设置</span>
              <el-button type="primary" @click="saveRules" :loading="saving">
                保存配置
              </el-button>
            </div>
          </template>
          <el-form :model="rulesForm" label-width="150px" style="max-width: 600px;">
            <el-form-item label="每日限投票数">
              <el-input-number v-model="rulesForm.dailyLimit" :min="1" :max="100" />
              <span style="margin-left: 10px; color: #909399;">票/人/天</span>
            </el-form-item>
            <el-form-item label="单候选人限票数">
              <el-input-number v-model="rulesForm.perCandidateLimit" :min="1" :max="10" />
              <span style="margin-left: 10px; color: #909399;">票/人/候选人/天</span>
            </el-form-item>
            <el-form-item label="投票开始时间">
              <el-date-picker
                v-model="rulesForm.startDate"
                type="date"
                placeholder="选择开始日期"
                value-format="YYYY-MM-DD"
                style="width: 100%;"
              />
            </el-form-item>
            <el-form-item label="投票结束时间">
              <el-date-picker
                v-model="rulesForm.endDate"
                type="date"
                placeholder="选择结束日期"
                value-format="YYYY-MM-DD"
                style="width: 100%;"
              />
            </el-form-item>
            <el-form-item label="活动描述">
              <el-input
                v-model="rulesForm.description"
                type="textarea"
                :rows="4"
                placeholder="请输入活动描述"
              />
            </el-form-item>
          </el-form>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="候选人管理" name="candidates">
        <el-card class="tab-card">
          <template #header>
            <div class="card-header">
              <span>候选人列表</span>
              <el-button type="primary" @click="showAddDialog">
                <el-icon><Plus /></el-icon>
                添加候选人
              </el-button>
            </div>
          </template>
          <el-table :data="store.candidates" style="width: 100%" stripe>
            <el-table-column prop="id" label="ID" width="80" align="center" />
            <el-table-column label="头像" width="80" align="center">
              <template #default="scope">
                <el-avatar :size="50" :src="scope.row.image" />
              </template>
            </el-table-column>
            <el-table-column prop="name" label="姓名" width="100" />
            <el-table-column prop="category" label="类别" width="100">
              <template #default="scope">
                <el-tag size="small">{{ scope.row.category }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="title" label="荣誉称号" min-width="150" />
            <el-table-column prop="votes" label="票数" width="100" align="center">
              <template #default="scope">
                <span style="font-weight: bold; color: #409eff;">{{ scope.row.votes }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200" align="center" fixed="right">
              <template #default="scope">
                <el-button size="small" type="primary" plain @click="editCandidate(scope.row)">
                  编辑
                </el-button>
                <el-button size="small" type="danger" @click="deleteCandidate(scope.row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="图片上传" name="upload">
        <el-card class="tab-card">
          <template #header>
            <span>图片上传管理</span>
          </template>
          <el-upload
            class="upload-demo"
            drag
            action="#"
            :auto-upload="false"
            :on-change="handleFileChange"
            multiple
            :limit="10"
          >
            <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
            <div class="el-upload__text">
              将文件拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                只能上传 jpg/png 文件，且不超过 5MB
              </div>
            </template>
          </el-upload>

          <div class="uploaded-files" v-if="uploadedFiles.length > 0">
            <h4>已上传的图片：</h4>
            <el-row :gutter="20">
              <el-col :xs="12" :sm="6" v-for="(file, index) in uploadedFiles" :key="index">
                <div class="file-item">
                  <el-image
                    :src="file.url"
                    :preview-src-list="[file.url]"
                    fit="cover"
                    style="width: 100%; height: 150px;"
                  />
                  <div class="file-info">
                    <p class="file-name">{{ file.name }}</p>
                    <el-button size="small" type="danger" plain @click="removeFile(index)">
                      删除
                    </el-button>
                  </div>
                </div>
              </el-col>
            </el-row>
          </div>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="文案管理" name="content">
        <el-card class="tab-card">
          <template #header>
            <div class="card-header">
              <span>活动文案设置</span>
              <el-button type="primary" @click="saveContent" :loading="savingContent">
                保存文案
              </el-button>
            </div>
          </template>
          <el-form :model="contentForm" label-width="120px" style="max-width: 800px;">
            <el-form-item label="活动标题">
              <el-input v-model="contentForm.title" placeholder="请输入活动标题" />
            </el-form-item>
            <el-form-item label="活动副标题">
              <el-input v-model="contentForm.subtitle" placeholder="请输入活动副标题" />
            </el-form-item>
            <el-form-item label="首页Banner">
              <el-upload
                class="banner-upload"
                action="#"
                :auto-upload="false"
                :on-change="handleBannerChange"
                :show-file-list="false"
              >
                <div v-if="contentForm.bannerImage" class="banner-preview">
                  <img :src="contentForm.bannerImage" alt="Banner" />
                </div>
                <div v-else class="banner-placeholder">
                  <el-icon size="40"><Plus /></el-icon>
                  <p>点击上传Banner图片</p>
                </div>
              </el-upload>
            </el-form-item>
            <el-form-item label="活动详情">
              <el-input
                v-model="contentForm.detail"
                type="textarea"
                :rows="10"
                placeholder="请输入活动详细内容"
              />
            </el-form-item>
            <el-form-item label="联系方式">
              <el-input
                v-model="contentForm.contact"
                type="textarea"
                :rows="3"
                placeholder="请输入联系方式"
              />
            </el-form-item>
          </el-form>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="数据统计" name="stats">
        <el-card class="tab-card">
          <template #header>
            <span>投票数据统计</span>
          </template>
          <el-row :gutter="20" style="margin-bottom: 30px;">
            <el-col :xs="12" :sm="6">
              <div class="stat-card">
                <div class="stat-icon" style="background: #409eff;">
                  <el-icon size="32"><User /></el-icon>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ totalCandidates }}</div>
                  <div class="stat-label">候选人总数</div>
                </div>
              </div>
            </el-col>
            <el-col :xs="12" :sm="6">
              <div class="stat-card">
                <div class="stat-icon" style="background: #67c23a;">
                  <el-icon size="32"><CircleCheck /></el-icon>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ totalVotes }}</div>
                  <div class="stat-label">总票数</div>
                </div>
              </div>
            </el-col>
            <el-col :xs="12" :sm="6">
              <div class="stat-card">
                <div class="stat-icon" style="background: #e6a23c;">
                  <el-icon size="32"><TrendCharts /></el-icon>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ avgVotes }}</div>
                  <div class="stat-label">平均票数</div>
                </div>
              </div>
            </el-col>
            <el-col :xs="12" :sm="6">
              <div class="stat-card">
                <div class="stat-icon" style="background: #f56c6c;">
                  <el-icon size="32"><Trophy /></el-icon>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ maxVotes }}</div>
                  <div class="stat-label">最高票数</div>
                </div>
              </div>
            </el-col>
          </el-row>

          <h4 style="margin-bottom: 20px;">各类别票数统计</h4>
          <el-table :data="categoryStats" style="width: 100%" stripe>
            <el-table-column prop="category" label="类别" width="150" />
            <el-table-column prop="count" label="候选人数量" width="150" align="center" />
            <el-table-column prop="totalVotes" label="总票数" width="150" align="center" />
            <el-table-column prop="avgVotes" label="平均票数" width="150" align="center" />
            <el-table-column label="占比">
              <template #default="scope">
                <el-progress :percentage="scope.row.percentage" :stroke-width="20" />
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <!-- 添加/编辑候选人对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑候选人' : '添加候选人'"
      width="600px"
    >
      <el-form :model="candidateForm" label-width="100px">
        <el-form-item label="姓名">
          <el-input v-model="candidateForm.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="类别">
          <el-select v-model="candidateForm.category" placeholder="请选择类别" style="width: 100%;">
            <el-option label="助人为乐" value="助人为乐" />
            <el-option label="见义勇为" value="见义勇为" />
            <el-option label="诚实守信" value="诚实守信" />
            <el-option label="敬业奉献" value="敬业奉献" />
            <el-option label="孝老爱亲" value="孝老爱亲" />
          </el-select>
        </el-form-item>
        <el-form-item label="荣誉称号">
          <el-input v-model="candidateForm.title" placeholder="请输入荣誉称号" />
        </el-form-item>
        <el-form-item label="头像">
          <el-upload
            class="avatar-uploader"
            action="#"
            :show-file-list="false"
            :auto-upload="false"
            :on-change="handleAvatarChange"
          >
            <img v-if="candidateForm.image" :src="candidateForm.image" class="avatar" />
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        <el-form-item label="个人介绍">
          <el-input
            v-model="candidateForm.description"
            type="textarea"
            :rows="4"
            placeholder="请输入个人介绍"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveCandidate" :loading="savingCandidate">
            确定
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, reactive } from 'vue'
import { useVoteStore } from '@/stores/vote'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Plus, UploadFilled, User, CircleCheck, TrendCharts, Trophy 
} from '@element-plus/icons-vue'

const store = useVoteStore()

const activeTab = ref('rules')
const saving = ref(false)
const savingContent = ref(false)
const savingCandidate = ref(false)

const dialogVisible = ref(false)
const isEdit = ref(false)
const editId = ref(null)

const uploadedFiles = ref([])

const rulesForm = reactive({
  dailyLimit: 2,
  perCandidateLimit: 1,
  startDate: '2026-04-01',
  endDate: '2026-05-01',
  description: '最美十大成都好人评选活动，旨在弘扬社会正气，倡导文明新风，推动公民道德建设。'
})

const contentForm = reactive({
  title: '最美十大成都好人在线投票系统',
  subtitle: '弘扬社会正气，倡导文明新风',
  bannerImage: '',
  detail: '请输入活动详细内容...',
  contact: '联系电话：400-888-8888\n电子邮箱：vote@example.com'
})

const candidateForm = reactive({
  name: '',
  category: '',
  title: '',
  image: '',
  description: ''
})

const totalCandidates = computed(() => store.candidates.length)
const totalVotes = computed(() => {
  return store.candidates.reduce((sum, c) => sum + c.votes, 0)
})
const avgVotes = computed(() => {
  if (totalCandidates.value === 0) return 0
  return Math.round(totalVotes.value / totalCandidates.value)
})
const maxVotes = computed(() => {
  if (store.candidates.length === 0) return 0
  return Math.max(...store.candidates.map(c => c.votes))
})

const categoryStats = computed(() => {
  const categories = {}
  store.candidates.forEach(c => {
    if (!categories[c.category]) {
      categories[c.category] = {
        category: c.category,
        count: 0,
        totalVotes: 0
      }
    }
    categories[c.category].count++
    categories[c.category].totalVotes += c.votes
  })
  
  return Object.values(categories).map(item => ({
    ...item,
    avgVotes: Math.round(item.totalVotes / item.count),
    percentage: totalVotes.value > 0 ? Math.round((item.totalVotes / totalVotes.value) * 100) : 0
  }))
})

const saveRules = async () => {
  saving.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    store.updateVoteRules(rulesForm)
    ElMessage.success('投票规则保存成功！')
  } finally {
    saving.value = false
  }
}

const saveContent = async () => {
  savingContent.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('文案保存成功！')
  } finally {
    savingContent.value = false
  }
}

const showAddDialog = () => {
  isEdit.value = false
  editId.value = null
  candidateForm.name = ''
  candidateForm.category = ''
  candidateForm.title = ''
  candidateForm.image = ''
  candidateForm.description = ''
  dialogVisible.value = true
}

const editCandidate = (candidate) => {
  isEdit.value = true
  editId.value = candidate.id
  candidateForm.name = candidate.name
  candidateForm.category = candidate.category
  candidateForm.title = candidate.title
  candidateForm.image = candidate.image
  candidateForm.description = candidate.description
  dialogVisible.value = true
}

const deleteCandidate = async (candidate) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除候选人 ${candidate.name} 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    store.deleteCandidate(candidate.id)
    ElMessage.success('删除成功！')
  } catch {
    // 用户取消
  }
}

const saveCandidate = async () => {
  if (!candidateForm.name || !candidateForm.category || !candidateForm.title) {
    ElMessage.warning('请填写完整信息')
    return
  }

  savingCandidate.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    
    if (isEdit.value) {
      store.updateCandidate(editId.value, candidateForm)
      ElMessage.success('编辑成功！')
    } else {
      // 为新候选人设置默认图片
      if (!candidateForm.image) {
        candidateForm.image = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=%E4%B8%AD%E5%9B%BD%E6%88%90%E5%B8%82%E5%B8%B8%E4%BA%BA%E7%89%A9%E7%85%A7%E7%89%87%EF%BC%8C%E6%AD%A3%E9%9D%A2%E7%85%A7%E7%89%87%EF%BC%8C%E4%B8%93%E4%B8%9A%E6%91%84%E5%BD%B1%EF%BC%8C%E9%AB%98%E6%B8%85%E6%99%B0%E5%BA%A6&image_size=square'
      }
      store.addCandidate(candidateForm)
      ElMessage.success('添加成功！')
    }
    dialogVisible.value = false
  } finally {
    savingCandidate.value = false
  }
}

const handleFileChange = (file) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    uploadedFiles.value.push({
      name: file.name,
      url: e.target.result
    })
  }
  reader.readAsDataURL(file.raw)
}

const removeFile = (index) => {
  uploadedFiles.value.splice(index, 1)
}

const handleBannerChange = (file) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    contentForm.bannerImage = e.target.result
  }
  reader.readAsDataURL(file.raw)
}

const handleAvatarChange = (file) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    candidateForm.image = e.target.result
  }
  reader.readAsDataURL(file.raw)
}

onMounted(() => {
  store.init()
  // 加载现有规则
  Object.assign(rulesForm, store.voteRules)
})
</script>

<style scoped>
.admin {
  max-width: 1200px;
  margin: 0 auto;
}

.admin-header {
  margin-bottom: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 24px;
  font-weight: bold;
  color: white;
  margin: 0;
}

.admin-tabs {
  margin-bottom: 20px;
}

.tab-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 16px;
  font-weight: bold;
}

.uploaded-files {
  margin-top: 20px;
}

.uploaded-files h4 {
  margin-bottom: 15px;
  color: #303133;
}

.file-item {
  background: #f5f7fa;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 20px;
}

.file-info {
  padding: 10px;
  text-align: center;
}

.file-name {
  margin-bottom: 10px;
  color: #606266;
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.banner-upload {
  width: 100%;
}

.banner-preview {
  width: 100%;
  height: 200px;
  border: 1px dashed #dcdfe6;
  border-radius: 8px;
  overflow: hidden;
}

.banner-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.banner-placeholder {
  width: 100%;
  height: 200px;
  border: 1px dashed #dcdfe6;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #c0c4cc;
  cursor: pointer;
}

.banner-placeholder:hover {
  border-color: #409eff;
  color: #409eff;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e7ed 100%);
  border-radius: 8px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin-right: 15px;
}

.stat-content {
  flex: 1;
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

.avatar-uploader {
  text-align: center;
}

.avatar-uploader :deep(.el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader :deep(.el-upload:hover) {
  border-color: var(--el-color-primary);
}

.avatar {
  width: 178px;
  height: 178px;
  display: block;
  object-fit: cover;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  text-align: center;
  line-height: 178px;
}
</style>
