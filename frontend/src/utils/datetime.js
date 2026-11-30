import dayjs from "dayjs"

// 将 ISO 时间转换为用户所在时区的显示格式
export function formatDateTime(isoString) {
    return dayjs(isoString).format('YYYY-MM-DD HH:mm')
}