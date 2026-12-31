import { useState } from 'react'
import { Button } from '../../ui/Button/Button'
import { Field } from '../../ui/Field/Field'
import { Panel } from '../../ui/Panel/Panel'
import { Select } from '../../ui/Select/Select'
import type { SelectOption } from '../../ui/Select/Select'
import { Status } from '../../ui/Status/Status'
import { ControlLab } from '../ControlLab/ControlLab'
import { buttonColors, initialFields, palette, resultViews, statusSamples } from './galleryContent'
import { useGalleryDemo } from './useGalleryDemo'
import styles from './ComponentGallery.module.css'

type SectionTitleProps = {
  number: string
  title: string
  caption: string
  id: string
}

function SectionTitle({ number, title, caption, id }: SectionTitleProps) {
  return (
    <div className={styles.sectionTitle}>
      <div>
        <span className={styles.sectionNumber}>{number}</span>
        <h2 id={id}>{title}</h2>
      </div>
      <span>{caption}</span>
    </div>
  )
}

const environmentOptions: readonly SelectOption[] = [
  { value: 'preview', label: 'プレビュー（Preview）' },
  { value: 'staging', label: '検証環境（Staging）' },
  { value: 'archived', label: 'アーカイブ（選択不可）', disabled: true },
  { value: 'production', label: '本番環境（Production）' },
]

export function ComponentGallery() {
  const [name, setName] = useState(initialFields.name)
  const [project, setProject] = useState(initialFields.project)
  const [message, setMessage] = useState(initialFields.message)
  const [environment, setEnvironment] = useState('preview')
  const demo = useGalleryDemo()
  const result = resultViews[demo.result]

  return (
    <div className={styles.gallery}>
      <div className={styles.foundations}>
        <Panel
          as="section"
          aria-labelledby="color-title"
          header={<SectionTitle id="color-title" number="01" title="Color system" caption="色に、役割を。" />}
        >
          <div className={styles.palette}>
            {palette.map(color => (
              <div className={styles.swatch} key={color.role}>
                <div className={[styles.color, styles[color.style]].join(' ')} aria-hidden="true" />
                <span>{color.role}</span>
                <small>{color.label}</small>
              </div>
            ))}
          </div>
          {buttonColors.map(color => (
            <div className={styles.roleColors} key={color.role} aria-label={color.role + 'の用途別カラー'}>
              <span>{color.role}</span>
              <span><i className={styles[color.surface]} aria-hidden="true" />面色</span>
              <span><i className={styles[color.border]} aria-hidden="true" />輪郭</span>
              <span><i className={styles[color.text]} aria-hidden="true" />文字</span>
            </div>
          ))}
          <p className={styles.note}>
            オレンジは主操作に。Secondaryは中立色の副操作です。<br />
            Neutralは背景・本文・境界の基調色。状態は色とことばで伝えます。
          </p>
        </Panel>
        <Panel
          as="section"
          aria-labelledby="type-title"
          header={<SectionTitle id="type-title" number="02" title="Typography" caption="日本語と、English。" />}
        >
          <div className={styles.typeSample}>
            <span aria-hidden="true">Aa</span>
            <div>
              <p>未来を、日常に。</p>
              <p>Built for everyday ideas.</p>
            </div>
          </div>
          <div className={styles.typeDetails}>
            <span>読みやすい本文、自然な字間。</span>
            <span>10:24 UTC / 0123456789</span>
          </div>
        </Panel>
      </div>

      <div className={styles.components}>
        <Panel
          as="section"
          aria-labelledby="button-title"
          header={<SectionTitle id="button-title" number="03" title="Buttons" caption="操作の優先度" />}
        >
          <p className={styles.sectionDescription}>次のアクションを、はっきりと。</p>
          <div className={styles.buttonRow}>
            <Button variant="primary" busy={demo.isSaving} busyLabel="保存中…" onClick={demo.save}>
              変更を保存 <span aria-hidden="true">→</span>
            </Button>
            <Button onClick={() => demo.select('preview')}>プレビュー</Button>
            <Button variant="danger" onClick={() => demo.select('delete')}>削除</Button>
          </div>
          <div className={styles.stateRow}>
            <div>
              <span className={styles.stateLabel}>DISABLED</span>
              <Button disabled>操作できません</Button>
            </div>
            <div>
              <span className={styles.stateLabel}>BUSY</span>
              <Button busy busyLabel="保存中…">保存</Button>
            </div>
          </div>
          <div className={styles.longButton}>
            <span className={styles.stateLabel}>LONG LABEL</span>
            <Button onClick={() => demo.select('longLabel')}>
              選択したすべての項目をプレビューする
            </Button>
          </div>
          <div className={styles.actionResult} role="status">
            <Status tone={result.tone}>{result.text}</Status>
          </div>
          <p className={styles.note}>Tabで移動、Enter / Spaceで操作。青緑の外枠が現在位置です。</p>
        </Panel>

        <Panel
          as="section"
          aria-labelledby="field-title"
          header={<SectionTitle id="field-title" number="04" title="Fields" caption="迷わず入力" />}
        >
          <div className={styles.fields}>
            <div className={styles.fieldPair}>
              <Field
                label="表示名"
                value={name}
                onChange={event => setName(event.target.value)}
                hint="日本語・英語のどちらも使えます。"
                autoComplete="off"
              />
              <Field
                label="プロジェクト名"
                value={project}
                onChange={event => setProject(event.target.value)}
                placeholder="例：日常のツール"
                error={project.trim() ? undefined : '名前を入力してください。'}
                autoComplete="off"
              />
            </div>
            <Field
              as="textarea"
              label="メッセージ"
              rows={3}
              value={message}
              onChange={event => setMessage(event.target.value)}
              hint="Enterで改行できます。この一覧では送信しません。"
            />
            <div className={styles.fieldPair}>
              <Field
                label="ワークスペースID"
                value="DK-0001"
                hint="システムが設定するIDです。この画面では変更できません。"
                disabled
              />
              <div className={styles.selectField}>
                <label id="gallery-select-label" htmlFor="gallery-select" className={styles.selectLabel}>
                  対象環境（Select）
                </label>
                <Select
                  id="gallery-select"
                  aria-labelledby="gallery-select-label"
                  options={environmentOptions}
                  value={environment}
                  onChange={setEnvironment}
                />
                <p className={styles.selectHint}>45度カットのリストボックス。無効項目やキーボード操作に対応。</p>
              </div>
            </div>
          </div>
        </Panel>
      </div>

      <div className={styles.details}>
        <section aria-labelledby="panel-title" className={styles.panelSection}>
          <div className={styles.panelSamples}>
            <Panel
              density="compact"
              header={<SectionTitle id="panel-title" number="05" title="Panels" caption="COMPACT / 16" />}
            >
              <h3>必要な情報を、近くに。</h3>
              <p>ログやツールに適した密度。小さな余白で、要点をまとめます。</p>
              <span className={styles.sampleId}>DK_ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789</span>
            </Panel>
            <Panel header={
              <div className={styles.sectionTitle}>
                <h3>Comfortable</h3>
                <span>余白 / 24</span>
              </div>
            }>
              <h3>ひと呼吸おける、余白。</h3>
              <p>本文や作品には、ゆとりを。長い文章も自然に折り返します。</p>
              <Button className={styles.panelAction} onClick={() => demo.select('panel')}>
                パネル内の操作 <span aria-hidden="true">↗</span>
              </Button>
            </Panel>
          </div>
        </section>
        <Panel
          as="section"
          aria-labelledby="status-title"
          header={<SectionTitle id="status-title" number="06" title="Status" caption="状態を、明確に。" />}
        >
          <ul className={styles.statusList}>
            {statusSamples.map(status => (
              <li key={status.tone}>
                <Status tone={status.tone}>{status.label}</Status>
                <span>{status.description}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <ControlLab />
    </div>
  )
}
