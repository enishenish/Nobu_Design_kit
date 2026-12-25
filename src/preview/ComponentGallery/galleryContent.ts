import type { StatusTone } from '../../ui/Status/Status'
import type { GalleryResult } from './useGalleryDemo'

export const initialFields = {
  name: 'Mizuki / ミズキ',
  project: '',
  message: '配色の役割を揃えました。\nSmall details, a coherent experience.',
}

export const palette = [
  { role: 'Primary', label: '主操作', style: 'primary' },
  { role: 'Secondary', label: '副操作', style: 'secondary' },
  { role: 'Success', label: '成功', style: 'success' },
  { role: 'Warning', label: '注意', style: 'warning' },
  { role: 'Danger', label: 'エラー', style: 'danger' },
  { role: 'Focus', label: '現在位置', style: 'focus' },
] as const

export const buttonColors = [
  { role: 'Primary', surface: 'primary', border: 'primaryBorder', text: 'primaryText' },
  { role: 'Secondary', surface: 'secondary', border: 'secondaryBorder', text: 'secondaryText' },
] as const

export const resultViews = {
  idle: { text: 'ボタンを押すと、ここに結果を表示します。', tone: 'neutral' },
  saving: { text: 'サンプルを保存しています。', tone: 'neutral' },
  saved: { text: 'サンプルを保存しました。', tone: 'success' },
  preview: { text: 'プレビューを選択しました（操作サンプル）。', tone: 'neutral' },
  delete: { text: '削除を選択しました（操作サンプル。データは削除しません）。', tone: 'neutral' },
  longLabel: { text: '長い名前のボタンを操作しました。', tone: 'neutral' },
  panel: { text: 'パネル内の操作を確認しました。', tone: 'neutral' },
} satisfies Record<GalleryResult, { text: string; tone: Extract<StatusTone, 'success' | 'neutral'> }>

export const statusSamples = [
  { tone: 'success', label: '接続済み', description: '正常に利用できます' },
  { tone: 'warning', label: '要確認', description: '内容を確認してください' },
  { tone: 'danger', label: '送信に失敗', description: 'もう一度お試しください' },
  { tone: 'info', label: '補足情報', description: '操作の手がかりを表示' },
  { tone: 'neutral', label: '待機中', description: '次の操作を待っています' },
] as const satisfies readonly { tone: StatusTone; label: string; description: string }[]
