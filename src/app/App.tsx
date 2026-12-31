import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Button } from '../ui/Button/Button'
import { Select } from '../ui/Select/Select'
import type { SelectOption } from '../ui/Select/Select'
import { ComponentGallery } from '../preview/ComponentGallery/ComponentGallery'
import { ChatScreen } from '../features/chat/ChatScreen/ChatScreen'
import { chatScenarios, isChatScenario } from '../features/chat/chatTypes'
import { scenarioLabels } from '../features/chat/chatContent'
import { LogsScreen } from '../features/logs/LogsScreen/LogsScreen'
import { logsScenarios, isLogsScenario } from '../features/logs/logsTypes'
import { logsScenarioLabels } from '../features/logs/logsContent'
import { PortfolioScreen } from '../features/portfolio/PortfolioScreen/PortfolioScreen'
import { portfolioScenarios, isPortfolioScenario } from '../features/portfolio/portfolioTypes'
import { portfolioScenarioLabels } from '../features/portfolio/portfolioContent'
import {
  isPreviewScreen,
  isTheme,
  readPreviewLocation,
  readSavedTheme,
  readSystemDark,
  changePreviewUrl,
  subscribeToLocation,
  subscribeToSystemTheme,
  themeStorageKey,
} from './previewState'
import type { PreviewScreen, ThemePreference } from './previewState'
import styles from './App.module.css'

const readHref = () => window.location.href

const screenLabels: Record<PreviewScreen, string> = {
  components: '部品一覧',
  chat: 'チャット',
  logs: 'ログ・グラフ',
  portfolio: 'プロフィール・作品',
}

const screenOptions: readonly SelectOption<PreviewScreen>[] = [
  { value: 'components', label: screenLabels.components },
  { value: 'chat', label: screenLabels.chat },
  { value: 'logs', label: screenLabels.logs },
  { value: 'portfolio', label: screenLabels.portfolio },
]

const themeOptions: readonly SelectOption<ThemePreference>[] = [
  { value: 'dark', label: 'ダーク' },
  { value: 'light', label: 'ライト' },
  { value: 'system', label: 'OSに合わせる' },
]

export function App() {
  const href = useSyncExternalStore(subscribeToLocation, readHref)
  const systemDark = useSyncExternalStore(subscribeToSystemTheme, readSystemDark)
  const [savedTheme, setSavedTheme] = useState(readSavedTheme)
  const [resetKey, setResetKey] = useState(0)
  const [notice, setNotice] = useState('')
  const location = readPreviewLocation(href)
  const mainRef = useRef<HTMLElement>(null)
  const viewKey = `${location.activeScreen}/${location.scenario}/${location.channelId}`
  const previousView = useRef(viewKey)
  const preference = location.theme ?? savedTheme ?? 'system'
  const theme = preference === 'system' ? (systemDark ? 'dark' : 'light') : preference

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    const background = getComputedStyle(document.documentElement).getPropertyValue('--color-bg').trim()
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background)
  }, [theme])

  useLayoutEffect(() => {
    if (previousView.current === viewKey) return
    previousView.current = viewKey
    if (!document.activeElement || document.activeElement === document.body) {
      mainRef.current?.focus({ preventScroll: true })
    }
  }, [viewKey])

  function changeTheme(value: ThemePreference) {
    setSavedTheme(value)
    changePreviewUrl({ type: 'theme', value })
    try {
      localStorage.setItem(themeStorageKey, value)
      setNotice('テーマを変更しました。入力内容は保持されています。')
    } catch {
      setNotice('テーマを変更しました。このブラウザーでは設定を保存できません。')
    }
  }

  function resetData() {
    setResetKey(key => key + 1)
    changePreviewUrl({ type: 'reset', theme: preference })
    setNotice('データと入力を初期状態に戻しました。テーマは維持しています。')
  }

  const chatScenario = isChatScenario(location.scenario) ? location.scenario : 'default'
  const logsScenario = isLogsScenario(location.scenario) ? location.scenario : 'default'
  const portfolioScenario = isPortfolioScenario(location.scenario) ? location.scenario : 'default'
  const activeScenarioLabel = location.activeScreen === 'logs'
    ? logsScenarioLabels[logsScenario]
    : location.activeScreen === 'portfolio'
      ? portfolioScenarioLabels[portfolioScenario]
      : scenarioLabels[chatScenario]

  return (
    <div className={styles.app}>
      <a
        className={styles.skipLink}
        href="#main-content"
        onClick={event => {
          event.preventDefault()
          const main = mainRef.current
          main?.focus({ preventScroll: true })
          main?.scrollIntoView({ behavior: 'instant', block: 'start' })
        }}
      >
        本文へ移動
      </a>
      <header className={styles.header}>
        <div className={styles.identity}>
          <span className={styles.mark} aria-hidden="true">//</span>
          <span>DESIGN KIT</span>
          <span className={styles.version}>v{__APP_VERSION__}</span>
        </div>
        <span className={styles.headerNote}>日常のツールに、少しの未来を。</span>
        <span className={styles.themeLabel}>
          <span aria-hidden="true">◐</span> {theme === 'dark' ? 'DARK' : 'LIGHT'}
        </span>
      </header>

      <main ref={mainRef} id="main-content" tabIndex={-1} className={styles.main}>
        {location.activeScreen === 'chat' ? (
          <div className={styles.chatIntro}>
            <div>
              <p className={styles.eyebrow}>CONVERSATIONS / CHAT</p>
              <h1>会話を、つなぐ。</h1>
            </div>
            <p>架空の会話で、読みやすさと使い心地を確認。</p>
          </div>
        ) : location.activeScreen === 'logs' ? (
          <div className={styles.chatIntro}>
            <div>
              <p className={styles.eyebrow}>OBSERVABILITY / LOGS &amp; SERIES</p>
              <h1>記録と変化を、見比べる。</h1>
            </div>
            <p>独立したサンプルログと時系列データで、検索・絞り込み・グラフを確認。</p>
          </div>
        ) : location.activeScreen === 'portfolio' ? null : (
          <div className={styles.intro}>
            <div>
              <p className={styles.eyebrow}>FOUNDATIONS / COMPONENT LIBRARY</p>
              <h1>使うための、<span>デザイン。</span></h1>
              <p className={styles.description}>
                読みやすく、迷わず、心地よく。<br />
                チャットから作品まで、ひとつのデザイン言語で。
              </p>
            </div>
            <dl className={styles.summary}>
              <div><dt>共通部品</dt><dd>12</dd></div>
              <div><dt>テーマ</dt><dd>02</dd></div>
              <div><dt>デザイン仕様</dt><dd>0.3</dd></div>
            </dl>
          </div>
        )}

        <section className={styles.settings} aria-labelledby="settings-title">
          <div className={styles.settingsHeading}>
            <h2 id="settings-title">確認用設定</h2>
            <span>{screenLabels[location.activeScreen]} / {activeScenarioLabel}</span>
          </div>
          <div className={styles.settingsControls}>
            <div className={styles.themeControl}>
              <label id="screen-select-label" htmlFor="screen-select">画面</label>
              <Select
                id="screen-select"
                aria-labelledby="screen-select-label"
                className={styles.themeSelectFrame}
                options={screenOptions}
                value={location.activeScreen}
                onChange={value => {
                  if (isPreviewScreen(value)) {
                    changePreviewUrl({ type: 'screen', value })
                    setNotice('')
                  }
                }}
              />
            </div>
            {location.activeScreen !== 'components' && (
              <div className={styles.themeControl}>
                <label id="scenario-select-label" htmlFor="scenario-select">シナリオ</label>
                <Select
                  id="scenario-select"
                  aria-labelledby="scenario-select-label"
                  className={styles.themeSelectFrame}
                  options={
                    location.activeScreen === 'logs'
                      ? logsScenarios.map(scenario => ({ value: scenario, label: logsScenarioLabels[scenario] }))
                      : location.activeScreen === 'portfolio'
                        ? portfolioScenarios.map(scenario => ({ value: scenario, label: portfolioScenarioLabels[scenario] }))
                        : chatScenarios.map(scenario => ({ value: scenario, label: scenarioLabels[scenario] }))
                  }
                  value={
                    location.activeScreen === 'logs'
                      ? logsScenario
                      : location.activeScreen === 'portfolio'
                        ? portfolioScenario
                        : chatScenario
                  }
                  onChange={value => {
                    if (location.activeScreen === 'logs' && isLogsScenario(value)) {
                      changePreviewUrl({ type: 'scenario', value })
                      setNotice('')
                    } else if (location.activeScreen === 'portfolio' && isPortfolioScenario(value)) {
                      changePreviewUrl({ type: 'scenario', value })
                      setNotice('')
                    } else if (location.activeScreen === 'chat' && isChatScenario(value)) {
                      changePreviewUrl({ type: 'scenario', value })
                      setNotice('')
                    }
                  }}
                />
              </div>
            )}
            <div className={styles.themeControl}>
              <label id="theme-select-label" htmlFor="theme-select">テーマ</label>
              <Select
                id="theme-select"
                aria-labelledby="theme-select-label"
                className={styles.themeSelectFrame}
                options={themeOptions}
                value={preference}
                onChange={value => {
                  if (isTheme(value)) changeTheme(value)
                }}
              />
            </div>
            <Button className={styles.resetButton} onClick={resetData}>
              データをリセット <span aria-hidden="true">↺</span>
            </Button>
          </div>
        </section>
        <p className={styles.notice} role="status">
          {notice || (location.activeScreen === 'chat'
            ? 'テーマを変えても下書きは保持されます。シナリオ変更やリセットで会話を初期化します。'
            : location.activeScreen === 'logs'
              ? 'テーマを変えても検索・絞り込み・系列選択は保持されます。シナリオ変更やリセットで初期化します。'
              : location.activeScreen === 'portfolio'
                ? 'テーマを変えてもタグ選択や詳細の開閉状態は保持されます。シナリオ変更やリセットで初期化します。'
                : '各部品は実際に操作できます。テーマを切り替えて比較してください。')}
        </p>
        {location.messages.length > 0 && (
          <div className={styles.urlNotice} role="status">
            {location.messages.map(message => <p key={message}>{message}</p>)}
          </div>
        )}

        {location.activeScreen === 'chat'
          ? (
            <ChatScreen
              key={`chat/${chatScenario}/${String(resetKey)}`}
              scenario={chatScenario}
              channelId={location.channelId}
              onChannelChange={value => changePreviewUrl({ type: 'channel', value })}
            />
          )
          : location.activeScreen === 'logs'
            ? <LogsScreen key={`logs/${logsScenario}/${String(resetKey)}`} scenario={logsScenario} />
            : location.activeScreen === 'portfolio'
              ? <PortfolioScreen key={`portfolio/${portfolioScenario}/${String(resetKey)}`} scenario={portfolioScenario} />
              : <ComponentGallery key={`components/${String(resetKey)}`} />}
        <footer className={styles.footer}>
          <span>DESIGN KIT <span className={styles.footerDivider}>/</span> 小さな規則で、つながる体験。</span>
          <span>ローカルのデザイン・操作サンプル</span>
        </footer>
      </main>
    </div>
  )
}
