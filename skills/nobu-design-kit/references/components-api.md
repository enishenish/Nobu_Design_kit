# Component API & Snippets

All 12 components are exported from `'design-kit'` and accept standard HTML attributes (including `ref` and `className`) via React 19 `ComponentProps<...>` (or explicit typed props for `Select`).

## `Button`
- **Props**: `variant?: 'primary' | 'secondary' | 'danger'` (default `'secondary'`), `appearance?: 'outlined' | 'quiet'` (default `'outlined'`), `busy?: boolean`, `busyLabel?: string` (default `'処理中…'`), plus `ComponentProps<'button'>`.
```tsx
<Button variant="primary" busy={isSaving} onClick={save}>保存</Button>
<Button appearance="quiet" onClick={cancel}>閉じる</Button>
```

## `Panel`
- **Props**: `density?: 'compact' | 'comfortable'` (default `'comfortable'`), `header?: ReactNode`, `as?: 'div' | 'section'`, plus `ComponentProps<'div' | 'section'>`.
```tsx
<Panel as="section" density="comfortable" header={<h2>設定</h2>}>
  <p>本文</p>
</Panel>
```

## `Field`
- **Props**: `label: string`, `hint?: string`, `error?: string`, `as?: 'input' | 'textarea'`, plus `ComponentProps<'input' | 'textarea'>`.
```tsx
<Field label="表示名" value={name} onChange={e => setName(e.target.value)} hint="日英対応" />
<Field as="textarea" rows={3} label="メモ" value={note} onChange={e => setNote(e.target.value)} />
```

## `Select`
- **Props**: `options: readonly SelectOption<T>[]` (`{ value, label, disabled? }`), `value: T`, `onChange: (value: T) => void`, `id?: string`, `name?: string`, `placeholder?: string`, `disabled?: boolean`, `invalid?: boolean`, `className?: string`, `aria-label` / `aria-labelledby` / `aria-describedby`, `ref?: Ref<HTMLButtonElement>`. Renders a 45-degree chamfered trigger and portal listbox (`role="listbox"`) with keyboard navigation, auto-flip placement, and `forced-colors` support across all OSes/browsers.
```tsx
<Select
  id="theme-select"
  aria-labelledby="theme-select-label"
  options={[{ value: 'dark', label: 'ダーク' }, { value: 'light', label: 'ライト' }]}
  value={theme}
  onChange={setTheme}
/>
```

## `ControlFrame`
- **Props**: `ComponentProps<'span'>`. Wraps native controls like `<select>` with the 4px chamfered frame and solid disabled state. For single-select dropdown `<select>` elements, it also aligns the chevron inset across Windows/macOS automatically (`forced-colors` restores the native arrow)—do not add custom `appearance: none` or duplicate arrows in consumer CSS.
```tsx
<ControlFrame>
  <select value={theme} onChange={e => setTheme(e.target.value)}>
    <option value="dark">ダーク</option>
    <option value="light">ライト</option>
  </select>
</ControlFrame>
```

## `Status`
- **Props**: `tone?: 'success' | 'warning' | 'danger' | 'info' | 'neutral'` (default `'neutral'`), plus `ComponentProps<'span'>`.
```tsx
<Status tone="success">接続済み</Status>
```

## `Bracket`
- **Props**: `ComponentProps<'span'>`. Renders subtle left/right `[` `]` bracket geometry controlled via `--bracket-edge`, `--bracket-height`, `--bracket-leg`, `--bracket-side`, `--bracket-shine`.

## `Checkbox`
- **Props**: `label: ReactNode`, `indeterminate?: boolean`, `boxClassName?: string`, plus `Omit<ComponentProps<'input'>, 'type'>`.
```tsx
<Checkbox checked={enabled} indeterminate={partial} onChange={e => setEnabled(e.target.checked)} label="通知を有効にする" />
```

## `Radio`
- **Props**: `label: ReactNode`, `detail?: ReactNode`, plus `Omit<ComponentProps<'input'>, 'type'>`.
```tsx
<Radio name="rate" value="48k" checked={rate === '48k'} onChange={() => setRate('48k')} label="標準" detail="160 kbps" />
```

## `Switch`
- **Props**: `label: ReactNode`, `onLabel?: string` (default `'ON'`), `offLabel?: string` (default `'OFF'`), `locked?: boolean`, plus `Omit<ComponentProps<'input'>, 'type' | 'role'>`.
```tsx
<Switch checked={noiseCancel} onChange={e => setNoiseCancel(e.target.checked)} label="ノイズ除去" />
```

## `Slider`
- **Props**: `label: string`, `value: number`, `min?: number`, `max?: number`, `step?: number`, `unit?: string` (default `'%'`), `valueDisplay?: string`, `showTicks?: boolean`, `tickLabels?: readonly string[]`, plus `Omit<ComponentProps<'input'>, 'type' | 'value'>`.
```tsx
<Slider label="出力レベル" value={level} min={0} max={100} onChange={e => setLevel(Number(e.target.value))} />
```

## `Progress`
- **Props**: `value: number`, `max?: number` (default `100`), `label: string`, `statusText?: string`, `complete?: boolean`, `showPercent?: boolean` (default `true`), plus `ComponentProps<'div'>`.
```tsx
<Progress label="書き出し進捗" value={64} statusText="処理中" />
```
