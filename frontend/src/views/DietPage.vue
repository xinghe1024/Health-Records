<script setup>
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

import { truncateText } from '@/utils/text'
import { formatDateTime } from '@/utils/datetime'
import { getMealTypeLabel } from '@/constants/diet'
import { listDietRecords, getDietSummary, deleteDietRecord } from '@/api/diet'
import DietRecordDialog from '@/components/diet/DietRecordDialog.vue'

const records = ref([])
const loading = ref(false)
const summary = ref(null)
const dialogVisible = ref(false)

const tableRows = computed(() => {
    return records.value.map(record => ({
        ...record,
        eatenAtText: formatDateTime(record.eaten_at),
        mealTypeLabel: getMealTypeLabel(record.meal_type),
        caloriesText: record.calories ?? '—',
        carbsText: record.carbs_g ?? '—',
    }))
})

const summaryItems = computed(() => [
    { label: '今日餐数', value: summary.value?.meal_count, unit: '餐' },
    { label: '今日热量', value: summary.value?.total_calories, unit: 'kcal' },
    { label: '今日碳水', value: summary.value?.total_carbs_g, unit: 'g' },
    { label: '未填营养', value: summary.value?.missing_nutrition_count, unit: '条' },
])

async function loadDietData() {
    loading.value = true
    try {
        const [recordList, summaryData] = await Promise.all([
            listDietRecords(),
            getDietSummary(),
        ])
        records.value = recordList
        summary.value = summaryData
    } catch (error) {
        ElMessage.error('获取饮食记录失败，请稍后重试')
        console.error('获取饮食记录失败', error)
    } finally {
        loading.value = false
    }
}

async function handleDelete(row) {
    const confirmed = await ElMessageBox.confirm(
        `确定删除 ${row.eatenAtText} 的「${row.mealTypeLabel}」记录（${truncateText(row.foods, 15)}）吗？删除后无法恢复。`,
        '删除确认',
        { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' },
    )
        .then(() => true)
        .catch(() => false)
    if (!confirmed) return

    try {
        await deleteDietRecord(row.id)
        ElMessage.success('已删除饮食记录')
        await loadDietData()
    } catch (error) {
        if (error.response?.status === 404) {
            ElMessage.warning('饮食记录不存在，可能已被删除')
            await loadDietData()
        } else {
            console.error(error)
            ElMessage.error('删除饮食记录失败，请稍后再试')
        }
    }
}

onMounted(loadDietData)

</script>

<template>
    <section class="page">
        <div class="page-title">
            <div>
                <span class="eyebrow dark">DIET</span>
                <h1>饮食记录</h1>
                <p>记录并追踪每日饮食情况</p>
            </div>
            <el-button type="primary" size="large" icon="Plus" @click="dialogVisible = true">新增记录</el-button>
        </div>
        <div class="summary-strip">
            <template v-for="(item, index) in summaryItems" :key="item.label">
                <i v-if="index > 0"></i>
                <div>
                    <span>{{ item.label }}</span>
                    <strong>{{ item.value ?? '—' }}</strong>
                    <small>{{ item.unit }}</small>
                </div>
            </template>
        </div>
        <div class="panel table-panel">
            <div class="panel-head">
                <h3>饮食记录</h3>
            </div>
            <el-table :data="tableRows" v-loading="loading" empty-text="还没有饮食记录">
                <el-table-column label="进食时间" prop="eatenAtText" width="170" />
                <el-table-column label="餐别" prop="mealTypeLabel" width="120" />
                <el-table-column label="食物" prop="foods" show-overflow-tooltip />
                <el-table-column label="热量 (kcal)" prop="caloriesText" width="100" />
                <el-table-column label="碳水 (g)" prop="carbsText" width="120" />
                <el-table-column label="备注" prop="note" />
                <el-table-column label="操作" width="80" fixed="right">
                    <template #default="{ row }">
                        <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
                    </template>
                </el-table-column>
            </el-table>
        </div>
        <DietRecordDialog v-model="dialogVisible" @created="loadDietData" />
    </section>
</template>

<style scoped></style>