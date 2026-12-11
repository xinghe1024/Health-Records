import dayjs from 'dayjs'

export const PLAN_STATUS = {
    UPCOMING: 'upcoming', // 未开始
    ACTIVE: 'active',     // 服用中
    STOPPED: 'stopped',   // 已停用
}

// 根据开始与结束日期，判断计划在今天的状态（开始当天、结束当天都算服用中）
// 假设数据合法（start_date ≤ end_date），由表单与后端保证
export function getPlanStatus(plan) {
    const today = dayjs()

    if (today.isBefore(plan.start_date, 'day')) return PLAN_STATUS.UPCOMING

    if (plan.end_date != null && today.isAfter(plan.end_date, 'day')) return PLAN_STATUS.STOPPED

    return PLAN_STATUS.ACTIVE
}

// 计划状态的显示配置：label 用于显示，tagType 对应 el-tag 的颜色
export const PLAN_STATUS_DISPLAY = {
    [PLAN_STATUS.ACTIVE]: { label: '服用中', tagType: 'success' },
    [PLAN_STATUS.UPCOMING]: { label: '未开始', tagType: 'primary' },
    [PLAN_STATUS.STOPPED]: { label: '已停用', tagType: 'info' },
}

// 列表中各状态的排列顺序：数字越小越靠前
export const PLAN_STATUS_ORDER = {
    [PLAN_STATUS.ACTIVE]: 0,
    [PLAN_STATUS.UPCOMING]: 1,
    [PLAN_STATUS.STOPPED]: 2,
}