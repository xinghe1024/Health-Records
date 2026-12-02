<script setup>
import { reactive, ref } from 'vue'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import { isFutureDate } from '@/utils/isFutureDate'
import { createDietRecord } from '@/api/diet'
import { MEAL_TYPES } from '@/constants/diet'

// 弹窗显示状态，由父组件通过 v-model 控制
const visible = defineModel({ type: Boolean, default: false })
// 新增成功后通知父组件
const emit = defineEmits(['created'])

const formRef = ref()
const submitting = ref(false)

// 生成一份全新的表单数据，默认进食时间为当前时间
function createEmptyForm() {
    return {
        meal_type: null,
        foods: '',
        eaten_at: dayjs().format('YYYY-MM-DD[T]HH:mm:ssZ'),
        calories: null,
        carbs_g: null,
        note: '',
    }
}

const form = reactive(createEmptyForm())

const rules = {
    meal_type: [{ required: true, message: '请选择餐别', trigger: 'change' }],
    foods: [{ required: true, whitespace: true, message: '请输入食物内容', trigger: 'blur' }],
    eaten_at: [{ required: true, message: '请选择进食时间', trigger: 'change' }],
}

// 每次打开弹窗时重置表单，避免残留上一次的输入
function handleOpen() {
    Object.assign(form, createEmptyForm())
    formRef.value?.clearValidate()
}

async function handleSubmit() {
    // 校验不通过时 validate 会 reject，这里统一转换成 false
    const isValid = await formRef.value.validate().catch(() => false)
    if (!isValid) return

    submitting.value = true
    try {
        await createDietRecord({ ...form })
        ElMessage.success('已新增饮食记录')
        visible.value = false
        emit('created')
    } catch (error) {
        console.error(error)
        ElMessage.error('新增失败，请稍后再试')
    } finally {
        submitting.value = false
    }
}

</script>

<template>
    <el-dialog v-model="visible" title="新增饮食记录" width="460px" @open="handleOpen">
        <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
            <el-form-item label="餐别" prop="meal_type">
                <el-select v-model="form.meal_type" placeholder="请选择">
                    <el-option v-for="type in MEAL_TYPES" :key="type.value" :label="type.label" :value="type.value" />
                </el-select>
            </el-form-item>
            <el-form-item label="食物" prop="foods">
                <el-input v-model="form.foods" type="textarea" maxlength="100" show-word-limit
                    placeholder="请输入食物内容 例如：米饭、清蒸鱼、青菜" />
            </el-form-item>
            <el-form-item label="进食时间" prop="eaten_at">
                <el-date-picker v-model="form.eaten_at" type="datetime" value-format="YYYY-MM-DD[T]HH:mm:ssZ"
                    :disabled-date="isFutureDate" />
            </el-form-item>
            <el-form-item label="热量" prop="calories">
                <el-input-number v-model="form.calories" :min="0" :max="5000" :precision="0" />
                <span class="subtle" style="margin-left: 8px">kcal</span>
            </el-form-item>
            <el-form-item label="碳水" prop="carbs_g">
                <el-input-number v-model="form.carbs_g" :min="0" :max="1000" :precision="0" />
                <span class="subtle" style="margin-left: 8px">g</span>
            </el-form-item>
            <el-form-item label="备注" prop="note">
                <el-input v-model="form.note" type="textarea" maxlength="100" show-word-limit />
            </el-form-item>
        </el-form>
        <template #footer>
            <el-button @click="visible = false">取消</el-button>
            <el-button type="primary" :loading="submitting" @click="handleSubmit">保存</el-button>
        </template>
    </el-dialog>
</template>

<style scoped></style>