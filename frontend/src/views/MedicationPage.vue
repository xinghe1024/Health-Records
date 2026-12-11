<script setup>
import { ref, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'

import { listMedicationPlans } from '@/api/medication'
import { PLAN_STATUS_DISPLAY, getPlanStatus, PLAN_STATUS_ORDER } from '@/constants/medication'

const plans = ref([])
const loading = ref(false)

const tableRows = computed(() =>
    plans.value
        .map(plan => {
            const status = getPlanStatus(plan)
            return {
                ...plan,
                status,
                timesText: plan.times.join('、'),
                endDateText: plan.end_date ?? '长期',
                statusDisplay: PLAN_STATUS_DISPLAY[status],
            }
        })
        .sort((a, b) => PLAN_STATUS_ORDER[a.status] - PLAN_STATUS_ORDER[b.status]),
)

async function loadPlans() {
    loading.value = true
    try {
        plans.value = await listMedicationPlans()
    } catch (error) {
        ElMessage.error('获取用药计划失败，请稍后重试')
        console.error('获取用药计划失败', error)
    } finally {
        loading.value = false
    }
}

onMounted(loadPlans)

</script>

<template>
    <section class="page">
        <div class="page-title">
            <div>
                <span class="eyebrow dark">MEDICATION</span>
                <h1>用药计划</h1>
                <p>管理每日用药与服药时间</p>
            </div>
        </div>
        <div class="panel table-panel">
            <div class="panel-head">
                <h3>用药计划</h3>
            </div>
            <el-table :data="tableRows" v-loading="loading" empty-text="还没有用药计划">
                <el-table-column label="药名" prop="medication_name" width="140" />
                <el-table-column label="剂量" prop="dosage" width="100" />
                <el-table-column label="开始日期" prop="start_date" width="120" />
                <el-table-column label="结束日期" prop="endDateText" width="120" />
                <el-table-column label="服药时间" prop="timesText" width="120" />
                <el-table-column label="备注" prop="note" />
                <el-table-column label="状态" width="90">
                    <template #default="{ row }">
                        <el-tag :type="row.statusDisplay.tagType">{{ row.statusDisplay.label }}</el-tag>
                    </template>
                </el-table-column>
            </el-table>
        </div>
    </section>
</template>

<style scoped>

</style>