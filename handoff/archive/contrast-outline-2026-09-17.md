# P1 outline revision contrast results

Source: `src/styles/tokens.css`. Reproduce: `npm run check:contrast -- --report`.

Opaque sRGB, WCAG relative luminance, thresholds applied before rounding. This covers the listed P1 color pairs, not full WCAG conformance. Disabled boundaries and decorative dividers are excluded. Forced colors and focus geometry require browser inspection.

[Calculation reference](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

| Theme | Foreground | Background | Usage | Ratio | Minimum | Result |
|---|---|---|---|---|---|---|
| dark | --color-text #edf2f7 | --color-bg #101820 | Body / transparent secondary button in every state | 15.8877 | 4.5:1 | PASS |
| dark | --color-text #edf2f7 | --color-surface #18232f | Body / transparent secondary button in every state | 14.1217 | 4.5:1 | PASS |
| dark | --color-text #edf2f7 | --color-surface-raised #202f3d | Body / transparent secondary button in every state | 12.1433 | 4.5:1 | PASS |
| dark | --color-text-muted #b4c0ce | --color-bg #101820 | Supporting text / disabled label | 9.6901 | 4.5:1 | PASS |
| dark | --color-text-muted #b4c0ce | --color-surface #18232f | Supporting text / disabled label | 8.6130 | 4.5:1 | PASS |
| dark | --color-text-muted #b4c0ce | --color-surface-raised #202f3d | Supporting text / disabled label | 7.4064 | 4.5:1 | PASS |
| dark | --color-primary #ffaa66 | --color-bg #101820 | Transparent button label in every state | 9.5384 | 4.5:1 | PASS |
| dark | --color-primary #ffaa66 | --color-surface #18232f | Transparent button label in every state | 8.4782 | 4.5:1 | PASS |
| dark | --color-primary #ffaa66 | --color-surface-raised #202f3d | Transparent button label in every state | 7.2904 | 4.5:1 | PASS |
| dark | --color-danger #ff7585 | --color-bg #101820 | Transparent button label in every state | 6.9322 | 4.5:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface #18232f | Transparent button label in every state | 6.1616 | 4.5:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface-raised #202f3d | Transparent button label in every state | 5.2984 | 4.5:1 | PASS |
| dark | --color-success #9edbb5 | --color-bg #101820 | Label / status | 11.2937 | 4.5:1 | PASS |
| dark | --color-success #9edbb5 | --color-surface #18232f | Label / status | 10.0384 | 4.5:1 | PASS |
| dark | --color-warning #f2cf60 | --color-bg #101820 | Label / status | 11.8185 | 4.5:1 | PASS |
| dark | --color-warning #f2cf60 | --color-surface #18232f | Label / status | 10.5048 | 4.5:1 | PASS |
| dark | --color-info #76cfdf | --color-bg #101820 | Label / status | 10.0218 | 4.5:1 | PASS |
| dark | --color-info #76cfdf | --color-surface #18232f | Label / status | 8.9078 | 4.5:1 | PASS |
| dark | --color-on-primary #301a0a | --color-primary-surface #ff9b4f | Selected text | 7.8677 | 4.5:1 | PASS |
| dark | --color-control-border #8394a6 | --color-bg #101820 | Control boundary / focus against surrounding surface | 5.7532 | 3:1 | PASS |
| dark | --color-control-border #8394a6 | --color-surface #18232f | Control boundary / focus against surrounding surface | 5.1137 | 3:1 | PASS |
| dark | --color-control-border #8394a6 | --color-surface-raised #202f3d | Control boundary / focus against surrounding surface | 4.3973 | 3:1 | PASS |
| dark | --color-primary #ffaa66 | --color-bg #101820 | Control boundary / focus against surrounding surface | 9.5384 | 3:1 | PASS |
| dark | --color-primary #ffaa66 | --color-surface #18232f | Control boundary / focus against surrounding surface | 8.4782 | 3:1 | PASS |
| dark | --color-primary #ffaa66 | --color-surface-raised #202f3d | Control boundary / focus against surrounding surface | 7.2904 | 3:1 | PASS |
| dark | --color-danger #ff7585 | --color-bg #101820 | Control boundary / focus against surrounding surface | 6.9322 | 3:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface #18232f | Control boundary / focus against surrounding surface | 6.1616 | 3:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface-raised #202f3d | Control boundary / focus against surrounding surface | 5.2984 | 3:1 | PASS |
| dark | --color-focus #76cfdf | --color-bg #101820 | Control boundary / focus against surrounding surface | 10.0218 | 3:1 | PASS |
| dark | --color-focus #76cfdf | --color-surface #18232f | Control boundary / focus against surrounding surface | 8.9078 | 3:1 | PASS |
| dark | --color-focus #76cfdf | --color-surface-raised #202f3d | Control boundary / focus against surrounding surface | 7.6599 | 3:1 | PASS |
| light | --color-text #202a35 | --color-bg #f4f6f8 | Body / transparent secondary button in every state | 13.4240 | 4.5:1 | PASS |
| light | --color-text #202a35 | --color-surface #ffffff | Body / transparent secondary button in every state | 14.5428 | 4.5:1 | PASS |
| light | --color-text #202a35 | --color-surface-raised #edf1f5 | Body / transparent secondary button in every state | 12.8126 | 4.5:1 | PASS |
| light | --color-text-muted #526171 | --color-bg #f4f6f8 | Supporting text / disabled label | 5.8615 | 4.5:1 | PASS |
| light | --color-text-muted #526171 | --color-surface #ffffff | Supporting text / disabled label | 6.3500 | 4.5:1 | PASS |
| light | --color-text-muted #526171 | --color-surface-raised #edf1f5 | Supporting text / disabled label | 5.5945 | 4.5:1 | PASS |
| light | --color-primary #96500b | --color-bg #f4f6f8 | Transparent button label in every state | 5.6201 | 4.5:1 | PASS |
| light | --color-primary #96500b | --color-surface #ffffff | Transparent button label in every state | 6.0885 | 4.5:1 | PASS |
| light | --color-primary #96500b | --color-surface-raised #edf1f5 | Transparent button label in every state | 5.3642 | 4.5:1 | PASS |
| light | --color-danger #b52242 | --color-bg #f4f6f8 | Transparent button label in every state | 5.9239 | 4.5:1 | PASS |
| light | --color-danger #b52242 | --color-surface #ffffff | Transparent button label in every state | 6.4176 | 4.5:1 | PASS |
| light | --color-danger #b52242 | --color-surface-raised #edf1f5 | Transparent button label in every state | 5.6541 | 4.5:1 | PASS |
| light | --color-success #32664e | --color-bg #f4f6f8 | Label / status | 6.1612 | 4.5:1 | PASS |
| light | --color-success #32664e | --color-surface #ffffff | Label / status | 6.6748 | 4.5:1 | PASS |
| light | --color-warning #775e00 | --color-bg #f4f6f8 | Label / status | 5.7258 | 4.5:1 | PASS |
| light | --color-warning #775e00 | --color-surface #ffffff | Label / status | 6.2030 | 4.5:1 | PASS |
| light | --color-info #116c7c | --color-bg #f4f6f8 | Label / status | 5.6026 | 4.5:1 | PASS |
| light | --color-info #116c7c | --color-surface #ffffff | Label / status | 6.0695 | 4.5:1 | PASS |
| light | --color-on-primary #301a0a | --color-primary-surface #ff9b4f | Selected text | 7.8677 | 4.5:1 | PASS |
| light | --color-control-border #667788 | --color-bg #f4f6f8 | Control boundary / focus against surrounding surface | 4.2517 | 3:1 | PASS |
| light | --color-control-border #667788 | --color-surface #ffffff | Control boundary / focus against surrounding surface | 4.6061 | 3:1 | PASS |
| light | --color-control-border #667788 | --color-surface-raised #edf1f5 | Control boundary / focus against surrounding surface | 4.0581 | 3:1 | PASS |
| light | --color-primary #96500b | --color-bg #f4f6f8 | Control boundary / focus against surrounding surface | 5.6201 | 3:1 | PASS |
| light | --color-primary #96500b | --color-surface #ffffff | Control boundary / focus against surrounding surface | 6.0885 | 3:1 | PASS |
| light | --color-primary #96500b | --color-surface-raised #edf1f5 | Control boundary / focus against surrounding surface | 5.3642 | 3:1 | PASS |
| light | --color-danger #b52242 | --color-bg #f4f6f8 | Control boundary / focus against surrounding surface | 5.9239 | 3:1 | PASS |
| light | --color-danger #b52242 | --color-surface #ffffff | Control boundary / focus against surrounding surface | 6.4176 | 3:1 | PASS |
| light | --color-danger #b52242 | --color-surface-raised #edf1f5 | Control boundary / focus against surrounding surface | 5.6541 | 3:1 | PASS |
| light | --color-focus #116c7c | --color-bg #f4f6f8 | Control boundary / focus against surrounding surface | 5.6026 | 3:1 | PASS |
| light | --color-focus #116c7c | --color-surface #ffffff | Control boundary / focus against surrounding surface | 6.0695 | 3:1 | PASS |
| light | --color-focus #116c7c | --color-surface-raised #edf1f5 | Control boundary / focus against surrounding surface | 5.3474 | 3:1 | PASS |
