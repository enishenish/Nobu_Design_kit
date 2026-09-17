import { useEffect, useRef, useState } from 'react'
import { Button } from '../../ui/Button/Button'
import { Field } from '../../ui/Field/Field'
import { Panel } from '../../ui/Panel/Panel'
import { Status } from '../../ui/Status/Status'
import styles from './ComponentGallery.module.css'

const colors = [
  { role: 'Primary', label: '主操作', style: 'primary' },
  { role: 'Neutral', label: '副操作', style: 'neutral' },
  { role: 'Success', label: '成功', style: 'success' },
  { role: 'Warning', label: '注意', style: 'warning' },
  { role: 'Danger', label: 'エラー', style: 'danger' },
  { role: 'Focus', label: '現在位置', style: 'focus' },
] as const

function SectionTitle({ number, title, caption, id }: { number: string; title: string; caption: string; id: string }) {
  return <div className={styles.sectionTitle}><div><span className={styles.sectionNumber}>{number}</span><h2 id={id}>{title}</h2></div><span>{caption}</span></div>
}

export function ComponentGallery() {
  const [name, setName] = useState('Mizuki / ミズキ')
  const [project, setProject] = useState('')
  const [message, setMessage] = useState('配色の役割を揃えました。\nSmall details, a coherent experience.')
  const [busy, setBusy] = useState(false)
  const [action, setAction] = useState('ボタンを押すと、ここに結果を表示します。')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (timer.current !== null) clearTimeout(timer.current) }, [])

  function saveSample() {
    if (timer.current !== null) return
    setBusy(true)
    setAction('サンプルを保存しています。')
    timer.current = setTimeout(() => {
      setBusy(false)
      setAction('サンプルを保存しました。')
      timer.current = null
    }, 600)
  }

  return <div className={styles.gallery}>
    <div className={styles.foundations}>
      <Panel as="section" aria-labelledby="color-title">
        <SectionTitle id="color-title" number="01" title="Color system" caption="色に、役割を。" />
        <div className={styles.palette}>{colors.map(color => <div className={styles.swatch} key={color.role}>
          <div className={`${styles.color} ${styles[color.style]}`} aria-hidden="true" />
          <span>{color.role}</span><small>{color.label}</small>
        </div>)}</div>
        <p className={styles.note}>オレンジは主操作に。状態は、色とことばで伝えます。</p>
      </Panel>
      <Panel as="section" aria-labelledby="type-title">
        <SectionTitle id="type-title" number="02" title="Typography" caption="日本語と、English。" />
        <div className={styles.typeSample}><span aria-hidden="true">Aa</span><div><p>未来を、日常に。</p><p>Built for everyday ideas.</p></div></div>
        <div className={styles.typeDetails}><span>読みやすい本文、自然な字間。</span><span>10:24 UTC / 0123456789</span></div>
      </Panel>
    </div>

    <div className={styles.components}>
      <Panel as="section" aria-labelledby="button-title">
        <SectionTitle id="button-title" number="03" title="Buttons" caption="操作の優先度" />
        <p className={styles.sectionDescription}>次のアクションを、はっきりと。</p>
        <div className={styles.buttonRow}>
          <Button variant="primary" busy={busy} busyLabel="保存中…" onClick={saveSample}>変更を保存 <span aria-hidden="true">→</span></Button>
          <Button onClick={() => setAction('プレビューを選択しました（操作サンプル）。')}>プレビュー</Button>
          <Button variant="danger" onClick={() => setAction('削除を選択しました（操作サンプル。データは削除しません）。')}>削除</Button>
        </div>
        <div className={styles.stateRow}>
          <div><span className={styles.stateLabel}>DISABLED</span><Button disabled>操作できません</Button></div>
          <div><span className={styles.stateLabel}>BUSY</span><Button busy busyLabel="保存中…">保存</Button></div>
        </div>
        <div className={styles.longButton}><span className={styles.stateLabel}>LONG LABEL</span><Button onClick={() => setAction('長い名前のボタンを操作しました。')}>選択したすべての項目をプレビューする</Button></div>
        <div className={styles.actionResult} role="status"><Status tone={action === 'サンプルを保存しました。' ? 'success' : 'neutral'}>{action}</Status></div>
        <p className={styles.note}>Tabで移動、Enter / Spaceで操作。青緑の外枠が現在位置です。</p>
      </Panel>

      <Panel as="section" aria-labelledby="field-title">
        <SectionTitle id="field-title" number="04" title="Fields" caption="迷わず入力" />
        <div className={styles.fields}>
          <div className={styles.fieldPair}>
            <Field label="表示名" value={name} onChange={event => setName(event.target.value)} hint="日本語・英語のどちらも使えます。" autoComplete="off" />
            <Field label="プロジェクト名" value={project} onChange={event => setProject(event.target.value)} placeholder="例：日常のツール" error={project.trim() ? undefined : '名前を入力してください。'} autoComplete="off" />
          </div>
          <Field as="textarea" label="メッセージ" rows={3} value={message} onChange={event => setMessage(event.target.value)} hint="Enterで改行できます。この一覧では送信しません。" />
          <Field label="ワークスペースID（変更不可）" value="DK-0001" disabled />
        </div>
      </Panel>
    </div>

    <div className={styles.details}>
      <section aria-labelledby="panel-title" className={styles.panelSection}>
        <SectionTitle id="panel-title" number="05" title="Panels" caption="情報に、余白を。" />
        <div className={styles.panelSamples}>
          <Panel density="compact"><span className={styles.stateLabel}>COMPACT / 16</span><h3>必要な情報を、近くに。</h3><p>ログやツールに適した密度。小さな余白で、要点をまとめます。</p><span className={styles.sampleId}>DK_ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789</span></Panel>
          <Panel><span className={styles.stateLabel}>COMFORTABLE / 24</span><h3>ひと呼吸おける、余白。</h3><p>本文や作品には、ゆとりを。長い文章も自然に折り返します。</p><Button onClick={() => setAction('パネル内の操作を確認しました。')}>パネル内の操作 <span aria-hidden="true">↗</span></Button></Panel>
        </div>
      </section>
      <Panel as="section" aria-labelledby="status-title">
        <SectionTitle id="status-title" number="06" title="Status" caption="状態を、明確に。" />
        <ul className={styles.statusList}>
          <li><Status tone="success">接続済み</Status><span>正常に利用できます</span></li>
          <li><Status tone="warning">要確認</Status><span>内容を確認してください</span></li>
          <li><Status tone="danger">送信に失敗</Status><span>もう一度お試しください</span></li>
          <li><Status tone="info">補足情報</Status><span>操作の手がかりを表示</span></li>
          <li><Status>待機中</Status><span>次の操作を待っています</span></li>
        </ul>
      </Panel>
    </div>
  </div>
}
