import { useEffect, useRef, useState } from 'react'
import { Button } from '../../ui/Button/Button'
import { Checkbox } from '../../ui/Checkbox/Checkbox'
import { Panel } from '../../ui/Panel/Panel'
import { Progress } from '../../ui/Progress/Progress'
import { Radio } from '../../ui/Radio/Radio'
import { Slider } from '../../ui/Slider/Slider'
import { Switch } from '../../ui/Switch/Switch'
import styles from './ControlLab.module.css'

const waveHeights = [3, 5, 9, 6, 11, 17, 22, 14, 8, 5, 10, 15, 8, 4, 7, 11, 7, 4, 6, 3] as const

const bitrateOptions = [
  { value: '96', label: '軽量', rate: '96' },
  { value: '160', label: '標準', rate: '160' },
  { value: '320', label: '高音質', rate: '320' },
] as const

export function ControlLab() {
  const [micChecked, setMicChecked] = useState(true)
  const [systemChecked, setSystemChecked] = useState(false)
  const [bitrate, setBitrate] = useState('160')
  const [denoise, setDenoise] = useState(true)
  const [autoAdjust, setAutoAdjust] = useState(false)
  const [level, setLevel] = useState(40)
  const [progressValue, setProgressValue] = useState(64)
  const [running, setRunning] = useState(false)

  const frameRef = useRef<number | null>(null)
  const startTimeRef = useRef(0)
  const startValueRef = useRef(64)

  const allChecked = micChecked && systemChecked
  const someChecked = (micChecked || systemChecked) && !allChecked
  const litWaveCount = Math.round((level / 100) * waveHeights.length)

  useEffect(() => {
    if (!running) return
    const msPerPercent = 135
    const step = (now: number) => {
      const elapsed = Math.max(0, now - startTimeRef.current)
      const next = Math.min(100, startValueRef.current + elapsed / msPerPercent)
      setProgressValue(next)
      if (next < 100) {
        frameRef.current = requestAnimationFrame(step)
      } else {
        frameRef.current = null
        setRunning(false)
      }
    }
    frameRef.current = requestAnimationFrame(step)
    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current)
        frameRef.current = null
      }
    }
  }, [running])

  function toggleExport() {
    if (running) {
      setRunning(false)
      return
    }
    const baseValue = progressValue >= 100 ? 0 : progressValue
    if (progressValue >= 100) {
      setProgressValue(0)
    }
    startValueRef.current = baseValue
    startTimeRef.current = performance.now()
    setRunning(true)
  }

  const complete = progressValue >= 100
  const statusText = complete ? '書き出し完了' : running ? '書き出し中' : '一時停止中'
  const actionVerb = complete ? '再実行' : running ? '一時停止' : '再開'
  const actionArrow = complete ? '↻' : running ? '' : '→'

  return (
    <Panel
      as="section"
      aria-labelledby="controls-lab-title"
      className={styles.panel}
      header={
        <div className={styles.header}>
          <div className={styles.titleRow}>
            <span className={styles.sectionNumber}>07</span>
            <h2 id="controls-lab-title" className={styles.title}>Controls</h2>
          </div>
          <span className={styles.wave} aria-hidden="true">
            {waveHeights.map((height, index) => (
              <span
                key={index}
                className={index < litWaveCount ? styles.waveLit : styles.waveBar}
                style={{ height: `${String(height)}px` }}
              />
            ))}
          </span>
          <span className={styles.caption}>サウンド設定（括弧と光のライン）</span>
        </div>
      }
    >
      <div className={styles.container}>
        <div className={styles.selection}>
          <div role="group" aria-label="音源を複数選択" className={styles.group}>
            <h3 className={styles.groupHeading}>
              <span className={styles.groupTag}>Checkbox</span>
              <span>音源</span>
            </h3>
            <div className={styles.groupList}>
              <Checkbox
                label="すべて選択"
                checked={allChecked}
                indeterminate={someChecked}
                onChange={event => {
                  const next = event.target.checked
                  setMicChecked(next)
                  setSystemChecked(next)
                }}
              />
              <div className={styles.childRow}>
                <Checkbox
                  label="マイク"
                  checked={micChecked}
                  onChange={event => setMicChecked(event.target.checked)}
                />
              </div>
              <div className={styles.childRow}>
                <Checkbox
                  label="システム音"
                  checked={systemChecked}
                  onChange={event => setSystemChecked(event.target.checked)}
                />
              </div>
            </div>
          </div>

          <div role="radiogroup" aria-orientation="vertical" aria-label="音質を1つ選択" className={styles.group}>
            <h3 className={styles.groupHeading}>
              <span className={styles.groupTag}>Radio</span>
              <span>音質</span>
            </h3>
            <div className={styles.groupList}>
              {bitrateOptions.map(option => (
                <Radio
                  key={option.value}
                  name="controls-bitrate"
                  value={option.value}
                  checked={bitrate === option.value}
                  onChange={() => setBitrate(option.value)}
                  label={option.label}
                  detail={`${option.rate} kbps`}
                />
              ))}
            </div>
          </div>

          <div role="group" aria-label="音声処理" className={styles.switchesGroup}>
            <h3 className={styles.groupHeading}>
              <span className={styles.groupTag}>Switch</span>
              <span>音声処理</span>
            </h3>
            <div className={styles.switchList}>
              <Switch
                label="ノイズ除去"
                checked={denoise}
                onChange={event => setDenoise(event.target.checked)}
              />
              <Switch
                label="自動補正"
                checked={autoAdjust}
                onChange={event => setAutoAdjust(event.target.checked)}
              />
              <Switch
                label="空間音響"
                checked
                locked
                readOnly
              />
            </div>
          </div>
        </div>

        <div className={styles.volume}>
          <Slider
            label="出力レベル"
            value={level}
            min={0}
            max={100}
            step={1}
            unit="%"
            onChange={event => setLevel(Number(event.target.value))}
          />
        </div>

        <div className={styles.export}>
          <div className={styles.job}>
            <Progress
              label="音声の書き出し"
              value={progressValue}
              statusText={statusText}
              complete={complete}
            />
          </div>
          <Button
            variant="primary"
            onClick={toggleExport}
            aria-label={`書き出しを${actionVerb}`}
            className={styles.exportButton}
          >
            {actionVerb}
            {actionArrow && <span aria-hidden="true">{actionArrow}</span>}
          </Button>
        </div>
      </div>
    </Panel>
  )
}
