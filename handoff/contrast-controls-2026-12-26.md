# UI color contrast results

Source: `src/styles/tokens.css`. Reproduce: `npm run check:contrast`. To save a new report, use `npm run check:contrast -- --report <new-file.md>`; existing files are not overwritten.

sRGB alpha compositing: tint × opacity + underlying surface × (1 − opacity). Contrast uses unrounded composite channels; displayed composite HEX is rounded. Thresholds are applied before rounding. Hover and keyboard focus use the same tint. This covers the listed UI color pairs, not full WCAG conformance. Unread badges include the underlying quiet channel hover/pressed tint. Disabled button boundaries, decorative chevrons and dividers are excluded; disabled field checks are project readability targets. Forced colors and focus geometry require browser inspection.

[Calculation reference](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

| Theme | Foreground | Background | Usage | Ratio | Minimum | Result |
|---|---|---|---|---|---|---|
| dark | --color-text #edf2f7 | --color-bg #0c1518 | Body | 16.4114 | 4.5:1 | PASS |
| dark | --color-text #edf2f7 | --color-surface #162226 | Body | 14.4431 | 4.5:1 | PASS |
| dark | --color-text #edf2f7 | --color-surface-raised #1e2c31 | Body | 12.7720 | 4.5:1 | PASS |
| dark | --color-text-muted #b4c0ce | --color-bg #0c1518 | Supporting text / disabled label | 10.0096 | 4.5:1 | PASS |
| dark | --color-text-muted #b4c0ce | --color-surface #162226 | Supporting text / disabled label | 8.8091 | 4.5:1 | PASS |
| dark | --color-text-muted #b4c0ce | --color-surface-raised #1e2c31 | Supporting text / disabled label | 7.7898 | 4.5:1 | PASS |
| dark | --color-primary #ffaa66 | --color-bg #0c1518 | Role label | 9.8529 | 4.5:1 | PASS |
| dark | --color-primary #ffaa66 | --color-surface #162226 | Role label | 8.6712 | 4.5:1 | PASS |
| dark | --color-primary #ffaa66 | --color-surface-raised #1e2c31 | Role label | 7.6679 | 4.5:1 | PASS |
| dark | --color-danger #ff7585 | --color-bg #0c1518 | Role label | 7.1607 | 4.5:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface #162226 | Role label | 6.3019 | 4.5:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface-raised #1e2c31 | Role label | 5.5727 | 4.5:1 | PASS |
| dark | --color-success #9edbb5 | --color-bg #0c1518 | Label / status | 11.6661 | 4.5:1 | PASS |
| dark | --color-success #9edbb5 | --color-surface #162226 | Label / status | 10.2669 | 4.5:1 | PASS |
| dark | --color-warning #f2cf60 | --color-bg #0c1518 | Label / status | 12.2081 | 4.5:1 | PASS |
| dark | --color-warning #f2cf60 | --color-surface #162226 | Label / status | 10.7439 | 4.5:1 | PASS |
| dark | --color-info #76cfdf | --color-bg #0c1518 | Label / status | 10.3522 | 4.5:1 | PASS |
| dark | --color-info #76cfdf | --color-surface #162226 | Label / status | 9.1106 | 4.5:1 | PASS |
| dark | --color-on-primary #301a0a | --color-primary-surface #ff9b4f | Selected text | 7.8677 | 4.5:1 | PASS |
| dark | --color-control-border #8394a6 | --color-bg #0c1518 | Control boundary / focus against surrounding surface | 5.9429 | 3:1 | PASS |
| dark | --color-control-border #8394a6 | --color-surface #162226 | Control boundary / focus against surrounding surface | 5.2301 | 3:1 | PASS |
| dark | --color-control-border #8394a6 | --color-surface-raised #1e2c31 | Control boundary / focus against surrounding surface | 4.6250 | 3:1 | PASS |
| dark | --color-primary-border #ffaa66 | --color-bg #0c1518 | Control boundary / focus against surrounding surface | 9.8529 | 3:1 | PASS |
| dark | --color-primary-border #ffaa66 | --color-surface #162226 | Control boundary / focus against surrounding surface | 8.6712 | 3:1 | PASS |
| dark | --color-primary-border #ffaa66 | --color-surface-raised #1e2c31 | Control boundary / focus against surrounding surface | 7.6679 | 3:1 | PASS |
| dark | --color-secondary-border #8394a6 | --color-bg #0c1518 | Control boundary / focus against surrounding surface | 5.9429 | 3:1 | PASS |
| dark | --color-secondary-border #8394a6 | --color-surface #162226 | Control boundary / focus against surrounding surface | 5.2301 | 3:1 | PASS |
| dark | --color-secondary-border #8394a6 | --color-surface-raised #1e2c31 | Control boundary / focus against surrounding surface | 4.6250 | 3:1 | PASS |
| dark | --color-danger #ff7585 | --color-bg #0c1518 | Control boundary / focus against surrounding surface | 7.1607 | 3:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface #162226 | Control boundary / focus against surrounding surface | 6.3019 | 3:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface-raised #1e2c31 | Control boundary / focus against surrounding surface | 5.5727 | 3:1 | PASS |
| dark | --color-focus #76cfdf | --color-bg #0c1518 | Control boundary / focus against surrounding surface | 10.3522 | 3:1 | PASS |
| dark | --color-focus #76cfdf | --color-surface #162226 | Control boundary / focus against surrounding surface | 9.1106 | 3:1 | PASS |
| dark | --color-focus #76cfdf | --color-surface-raised #1e2c31 | Control boundary / focus against surrounding surface | 8.0564 | 3:1 | PASS |
| dark | --color-text #edf2f7 | --color-field-disabled-surface #283a40 | Disabled field badge / value | 10.5369 | 4.5:1 | PASS |
| dark | --color-text-muted #b4c0ce | --color-field-disabled-surface #283a40 | Disabled field badge / value | 6.4266 | 4.5:1 | PASS |
| dark | --color-control-border #8394a6 | --color-field-disabled-surface #283a40 | Disabled field solid boundary (project readability target) | 3.8156 | 3:1 | PASS |
| dark | --color-control-bracket-subtle #c28c62 | --color-bg #0c1518 | Bracket switch active edge | 6.3564 | 3:1 | PASS |
| dark | --color-control-bracket-subtle #c28c62 | --color-surface #162226 | Bracket switch active edge | 5.5941 | 3:1 | PASS |
| dark | --color-control-bracket-subtle #c28c62 | --color-surface-raised #1e2c31 | Bracket switch active edge | 4.9468 | 3:1 | PASS |
| dark | --color-control-thumb-off #d3e1ea | --color-bg #0c1518 | Switch off-state indicator | 13.8440 | 3:1 | PASS |
| dark | --color-control-thumb-off #d3e1ea | --color-surface #162226 | Switch off-state indicator | 12.1836 | 3:1 | PASS |
| dark | --color-control-thumb-off #d3e1ea | --color-surface-raised #1e2c31 | Switch off-state indicator | 10.7739 | 3:1 | PASS |
| dark | --color-control-mark #ffe2bb | --color-bg #0c1518 | Bracket checkbox mark | 14.8299 | 4.5:1 | PASS |
| dark | --color-control-mark #ffe2bb | --color-surface #162226 | Bracket checkbox mark | 13.0513 | 4.5:1 | PASS |
| dark | --color-control-mark #ffe2bb | --color-surface-raised #1e2c31 | Bracket checkbox mark | 11.5412 | 4.5:1 | PASS |
| light | --color-text #202a35 | --color-bg #f4f6f8 | Body | 13.4240 | 4.5:1 | PASS |
| light | --color-text #202a35 | --color-surface #ffffff | Body | 14.5428 | 4.5:1 | PASS |
| light | --color-text #202a35 | --color-surface-raised #edf1f5 | Body | 12.8126 | 4.5:1 | PASS |
| light | --color-text-muted #526171 | --color-bg #f4f6f8 | Supporting text / disabled label | 5.8615 | 4.5:1 | PASS |
| light | --color-text-muted #526171 | --color-surface #ffffff | Supporting text / disabled label | 6.3500 | 4.5:1 | PASS |
| light | --color-text-muted #526171 | --color-surface-raised #edf1f5 | Supporting text / disabled label | 5.5945 | 4.5:1 | PASS |
| light | --color-primary #96500b | --color-bg #f4f6f8 | Role label | 5.6201 | 4.5:1 | PASS |
| light | --color-primary #96500b | --color-surface #ffffff | Role label | 6.0885 | 4.5:1 | PASS |
| light | --color-primary #96500b | --color-surface-raised #edf1f5 | Role label | 5.3642 | 4.5:1 | PASS |
| light | --color-danger #b52242 | --color-bg #f4f6f8 | Role label | 5.9239 | 4.5:1 | PASS |
| light | --color-danger #b52242 | --color-surface #ffffff | Role label | 6.4176 | 4.5:1 | PASS |
| light | --color-danger #b52242 | --color-surface-raised #edf1f5 | Role label | 5.6541 | 4.5:1 | PASS |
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
| light | --color-primary-border #c76312 | --color-bg #f4f6f8 | Control boundary / focus against surrounding surface | 3.7121 | 3:1 | PASS |
| light | --color-primary-border #c76312 | --color-surface #ffffff | Control boundary / focus against surrounding surface | 4.0215 | 3:1 | PASS |
| light | --color-primary-border #c76312 | --color-surface-raised #edf1f5 | Control boundary / focus against surrounding surface | 3.5431 | 3:1 | PASS |
| light | --color-secondary-border #667788 | --color-bg #f4f6f8 | Control boundary / focus against surrounding surface | 4.2517 | 3:1 | PASS |
| light | --color-secondary-border #667788 | --color-surface #ffffff | Control boundary / focus against surrounding surface | 4.6061 | 3:1 | PASS |
| light | --color-secondary-border #667788 | --color-surface-raised #edf1f5 | Control boundary / focus against surrounding surface | 4.0581 | 3:1 | PASS |
| light | --color-danger #b52242 | --color-bg #f4f6f8 | Control boundary / focus against surrounding surface | 5.9239 | 3:1 | PASS |
| light | --color-danger #b52242 | --color-surface #ffffff | Control boundary / focus against surrounding surface | 6.4176 | 3:1 | PASS |
| light | --color-danger #b52242 | --color-surface-raised #edf1f5 | Control boundary / focus against surrounding surface | 5.6541 | 3:1 | PASS |
| light | --color-focus #116c7c | --color-bg #f4f6f8 | Control boundary / focus against surrounding surface | 5.6026 | 3:1 | PASS |
| light | --color-focus #116c7c | --color-surface #ffffff | Control boundary / focus against surrounding surface | 6.0695 | 3:1 | PASS |
| light | --color-focus #116c7c | --color-surface-raised #edf1f5 | Control boundary / focus against surrounding surface | 5.3474 | 3:1 | PASS |
| light | --color-text #202a35 | --color-field-disabled-surface #d5dee5 | Disabled field badge / value | 10.6711 | 4.5:1 | PASS |
| light | --color-text-muted #526171 | --color-field-disabled-surface #d5dee5 | Disabled field badge / value | 4.6594 | 4.5:1 | PASS |
| light | --color-control-border #667788 | --color-field-disabled-surface #d5dee5 | Disabled field solid boundary (project readability target) | 3.3798 | 3:1 | PASS |
| light | --color-control-bracket-subtle #b56522 | --color-bg #f4f6f8 | Bracket switch active edge | 3.9973 | 3:1 | PASS |
| light | --color-control-bracket-subtle #b56522 | --color-surface #ffffff | Bracket switch active edge | 4.3305 | 3:1 | PASS |
| light | --color-control-bracket-subtle #b56522 | --color-surface-raised #edf1f5 | Bracket switch active edge | 3.8153 | 3:1 | PASS |
| light | --color-control-thumb-off #4a5c6d | --color-bg #f4f6f8 | Switch off-state indicator | 6.3705 | 3:1 | PASS |
| light | --color-control-thumb-off #4a5c6d | --color-surface #ffffff | Switch off-state indicator | 6.9014 | 3:1 | PASS |
| light | --color-control-thumb-off #4a5c6d | --color-surface-raised #edf1f5 | Switch off-state indicator | 6.0803 | 3:1 | PASS |
| light | --color-control-mark #96500b | --color-bg #f4f6f8 | Bracket checkbox mark | 5.6201 | 4.5:1 | PASS |
| light | --color-control-mark #96500b | --color-surface #ffffff | Bracket checkbox mark | 6.0885 | 4.5:1 | PASS |
| light | --color-control-mark #96500b | --color-surface-raised #edf1f5 | Bracket checkbox mark | 5.3642 | 4.5:1 | PASS |
| dark | --color-button-primary-text #ffaa66 | --color-bg + primary-surface × 0.08 #1f201c | primary normal label | 8.7424 | 4.5:1 | PASS |
| dark | --color-primary-border #ffaa66 | --color-bg + primary-surface × 0.08 #1f201c | primary normal inner boundary | 8.7424 | 3:1 | PASS |
| dark | --color-button-primary-text #ffaa66 | --color-surface + primary-surface × 0.08 #292c29 | primary normal label | 7.5595 | 4.5:1 | PASS |
| dark | --color-primary-border #ffaa66 | --color-surface + primary-surface × 0.08 #292c29 | primary normal inner boundary | 7.5595 | 3:1 | PASS |
| dark | --color-button-primary-text #ffaa66 | --color-surface-raised + primary-surface × 0.08 #303533 | primary normal label | 6.6580 | 4.5:1 | PASS |
| dark | --color-primary-border #ffaa66 | --color-surface-raised + primary-surface × 0.08 #303533 | primary normal inner boundary | 6.6580 | 3:1 | PASS |
| dark | --color-button-primary-text #ffaa66 | --color-bg + primary-surface × 0.16 #332a21 | primary hover label | 7.4658 | 4.5:1 | PASS |
| dark | --color-primary-border #ffaa66 | --color-bg + primary-surface × 0.16 #332a21 | primary hover inner boundary | 7.4658 | 3:1 | PASS |
| dark | --color-button-primary-text #ffaa66 | --color-surface + primary-surface × 0.16 #3b352d | primary hover label | 6.4305 | 4.5:1 | PASS |
| dark | --color-primary-border #ffaa66 | --color-surface + primary-surface × 0.16 #3b352d | primary hover inner boundary | 6.4305 | 3:1 | PASS |
| dark | --color-button-primary-text #ffaa66 | --color-surface-raised + primary-surface × 0.16 #423e36 | primary hover label | 5.6868 | 4.5:1 | PASS |
| dark | --color-primary-border #ffaa66 | --color-surface-raised + primary-surface × 0.16 #423e36 | primary hover inner boundary | 5.6868 | 3:1 | PASS |
| dark | --color-button-primary-text #ffaa66 | --color-bg + primary-surface × 0.22 #413224 | primary pressed label | 6.5155 | 4.5:1 | PASS |
| dark | --color-primary-border #ffaa66 | --color-bg + primary-surface × 0.22 #413224 | primary pressed inner boundary | 6.5155 | 3:1 | PASS |
| dark | --color-button-primary-text #ffaa66 | --color-surface + primary-surface × 0.22 #493d2f | primary pressed label | 5.6368 | 4.5:1 | PASS |
| dark | --color-primary-border #ffaa66 | --color-surface + primary-surface × 0.22 #493d2f | primary pressed inner boundary | 5.6368 | 3:1 | PASS |
| dark | --color-button-primary-text #ffaa66 | --color-surface-raised + primary-surface × 0.22 #504438 | primary pressed label | 5.0193 | 4.5:1 | PASS |
| dark | --color-primary-border #ffaa66 | --color-surface-raised + primary-surface × 0.22 #504438 | primary pressed inner boundary | 5.0193 | 3:1 | PASS |
| dark | --color-button-secondary-text #edf2f7 | --color-bg + secondary-surface × 0.08 #161f23 | secondary normal label | 14.8517 | 4.5:1 | PASS |
| dark | --color-secondary-border #8394a6 | --color-bg + secondary-surface × 0.08 #161f23 | secondary normal inner boundary | 5.3781 | 3:1 | PASS |
| dark | --color-button-secondary-text #edf2f7 | --color-surface + secondary-surface × 0.08 #1f2b30 | secondary normal label | 12.8783 | 4.5:1 | PASS |
| dark | --color-secondary-border #8394a6 | --color-surface + secondary-surface × 0.08 #1f2b30 | secondary normal inner boundary | 4.6635 | 3:1 | PASS |
| dark | --color-button-secondary-text #edf2f7 | --color-surface-raised + secondary-surface × 0.08 #26343a | secondary normal label | 11.3585 | 4.5:1 | PASS |
| dark | --color-secondary-border #8394a6 | --color-surface-raised + secondary-surface × 0.08 #26343a | secondary normal inner boundary | 4.1131 | 3:1 | PASS |
| dark | --color-button-secondary-text #edf2f7 | --color-bg + secondary-surface × 0.16 #1f292f | secondary hover label | 13.1246 | 4.5:1 | PASS |
| dark | --color-secondary-border #8394a6 | --color-bg + secondary-surface × 0.16 #1f292f | secondary hover inner boundary | 4.7527 | 3:1 | PASS |
| dark | --color-button-secondary-text #edf2f7 | --color-surface + secondary-surface × 0.16 #27343a | secondary hover label | 11.3303 | 4.5:1 | PASS |
| dark | --color-secondary-border #8394a6 | --color-surface + secondary-surface × 0.16 #27343a | secondary hover inner boundary | 4.1029 | 3:1 | PASS |
| dark | --color-button-secondary-text #edf2f7 | --color-surface-raised + secondary-surface × 0.16 #2e3d44 | secondary hover label | 10.0266 | 4.5:1 | PASS |
| dark | --color-secondary-border #8394a6 | --color-surface-raised + secondary-surface × 0.16 #2e3d44 | secondary hover inner boundary | 3.6308 | 3:1 | PASS |
| dark | --color-button-secondary-text #edf2f7 | --color-bg + secondary-surface × 0.22 #263137 | secondary pressed label | 11.8226 | 4.5:1 | PASS |
| dark | --color-secondary-border #8394a6 | --color-bg + secondary-surface × 0.22 #263137 | secondary pressed inner boundary | 4.2812 | 3:1 | PASS |
| dark | --color-button-secondary-text #edf2f7 | --color-surface + secondary-surface × 0.22 #2e3b42 | secondary pressed label | 10.2312 | 4.5:1 | PASS |
| dark | --color-secondary-border #8394a6 | --color-surface + secondary-surface × 0.22 #2e3b42 | secondary pressed inner boundary | 3.7049 | 3:1 | PASS |
| dark | --color-button-secondary-text #edf2f7 | --color-surface-raised + secondary-surface × 0.22 #34434b | secondary pressed label | 9.1036 | 4.5:1 | PASS |
| dark | --color-secondary-border #8394a6 | --color-surface-raised + secondary-surface × 0.22 #34434b | secondary pressed inner boundary | 3.2966 | 3:1 | PASS |
| dark | --color-danger #ff7585 | --color-bg + danger × 0.04 #16191c | danger normal label | 6.8462 | 4.5:1 | PASS |
| dark | --color-danger #ff7585 | --color-bg + danger × 0.04 #16191c | danger normal inner boundary | 6.8462 | 3:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface + danger × 0.04 #1f252a | danger normal label | 5.9772 | 4.5:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface + danger × 0.04 #1f252a | danger normal inner boundary | 5.9772 | 3:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface-raised + danger × 0.04 #272f34 | danger normal label | 5.2763 | 4.5:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface-raised + danger × 0.04 #272f34 | danger normal inner boundary | 5.2763 | 3:1 | PASS |
| dark | --color-danger #ff7585 | --color-bg + danger × 0.08 #1f1d21 | danger hover label | 6.4879 | 4.5:1 | PASS |
| dark | --color-danger #ff7585 | --color-bg + danger × 0.08 #1f1d21 | danger hover inner boundary | 6.4879 | 3:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface + danger × 0.08 #29292e | danger hover label | 5.6344 | 4.5:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface + danger × 0.08 #29292e | danger hover inner boundary | 5.6344 | 3:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface-raised + danger × 0.08 #303238 | danger hover label | 4.9734 | 4.5:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface-raised + danger × 0.08 #303238 | danger hover inner boundary | 4.9734 | 3:1 | PASS |
| dark | --color-danger #ff7585 | --color-bg + danger × 0.12 #292125 | danger pressed label | 6.0983 | 4.5:1 | PASS |
| dark | --color-danger #ff7585 | --color-bg + danger × 0.12 #292125 | danger pressed inner boundary | 6.0983 | 3:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface + danger × 0.12 #322c31 | danger pressed label | 5.2822 | 4.5:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface + danger × 0.12 #322c31 | danger pressed inner boundary | 5.2822 | 3:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface-raised + danger × 0.12 #39353b | danger pressed label | 4.6696 | 4.5:1 | PASS |
| dark | --color-danger #ff7585 | --color-surface-raised + danger × 0.12 #39353b | danger pressed inner boundary | 4.6696 | 3:1 | PASS |
| dark | --color-text-muted #b4c0ce | --color-bg + control-border × 0.03 #10191c | disabled normal label | 9.6721 | 4.5:1 | PASS |
| dark | --color-text-muted #b4c0ce | --color-surface + control-border × 0.03 #19252a | disabled normal label | 8.4541 | 4.5:1 | PASS |
| dark | --color-text-muted #b4c0ce | --color-surface-raised + control-border × 0.03 #212f35 | disabled normal label | 7.4627 | 4.5:1 | PASS |
| light | --color-button-primary-text #202a35 | --color-bg + primary-surface × 0.08 #f5efea | primary normal label | 12.7324 | 4.5:1 | PASS |
| light | --color-primary-border #c76312 | --color-bg + primary-surface × 0.08 #f5efea | primary normal inner boundary | 3.5209 | 3:1 | PASS |
| light | --color-button-primary-text #202a35 | --color-surface + primary-surface × 0.08 #fff7f1 | primary normal label | 13.7295 | 4.5:1 | PASS |
| light | --color-primary-border #c76312 | --color-surface + primary-surface × 0.08 #fff7f1 | primary normal inner boundary | 3.7966 | 3:1 | PASS |
| light | --color-button-primary-text #202a35 | --color-surface-raised + primary-surface × 0.08 #eeeae8 | primary normal label | 12.1852 | 4.5:1 | PASS |
| light | --color-primary-border #c76312 | --color-surface-raised + primary-surface × 0.08 #eeeae8 | primary normal inner boundary | 3.3696 | 3:1 | PASS |
| light | --color-button-primary-text #202a35 | --color-bg + primary-surface × 0.16 #f6e7dd | primary hover label | 12.0728 | 4.5:1 | PASS |
| light | --color-primary-border #c76312 | --color-bg + primary-surface × 0.16 #f6e7dd | primary hover inner boundary | 3.3385 | 3:1 | PASS |
| light | --color-button-primary-text #202a35 | --color-surface + primary-surface × 0.16 #ffefe3 | primary hover label | 12.9542 | 4.5:1 | PASS |
| light | --color-primary-border #c76312 | --color-surface + primary-surface × 0.16 #ffefe3 | primary hover inner boundary | 3.5822 | 3:1 | PASS |
| light | --color-button-primary-text #202a35 | --color-surface-raised + primary-surface × 0.16 #f0e3da | primary hover label | 11.5870 | 4.5:1 | PASS |
| light | --color-primary-border #c76312 | --color-surface-raised + primary-surface × 0.16 #f0e3da | primary hover inner boundary | 3.2042 | 3:1 | PASS |
| light | --color-button-primary-text #202a35 | --color-bg + primary-surface × 0.22 #f6e2d3 | primary pressed label | 11.5989 | 4.5:1 | PASS |
| light | --color-primary-border #c76312 | --color-bg + primary-surface × 0.22 #f6e2d3 | primary pressed inner boundary | 3.2075 | 3:1 | PASS |
| light | --color-button-primary-text #202a35 | --color-surface + primary-surface × 0.22 #ffe9d8 | primary pressed label | 12.3975 | 4.5:1 | PASS |
| light | --color-primary-border #c76312 | --color-surface + primary-surface × 0.22 #ffe9d8 | primary pressed inner boundary | 3.4283 | 3:1 | PASS |
| light | --color-button-primary-text #202a35 | --color-surface-raised + primary-surface × 0.22 #f1ded0 | primary pressed label | 11.1573 | 4.5:1 | PASS |
| light | --color-primary-border #c76312 | --color-surface-raised + primary-surface × 0.22 #f1ded0 | primary pressed inner boundary | 3.0853 | 3:1 | PASS |
| light | --color-button-secondary-text #202a35 | --color-bg + secondary-surface × 0.08 #e9ecef | secondary normal label | 12.2432 | 4.5:1 | PASS |
| light | --color-secondary-border #667788 | --color-bg + secondary-surface × 0.08 #e9ecef | secondary normal inner boundary | 3.8777 | 3:1 | PASS |
| light | --color-button-secondary-text #202a35 | --color-surface + secondary-surface × 0.08 #f3f4f5 | secondary normal label | 13.2143 | 4.5:1 | PASS |
| light | --color-secondary-border #667788 | --color-surface + secondary-surface × 0.08 #f3f4f5 | secondary normal inner boundary | 4.1853 | 3:1 | PASS |
| light | --color-button-secondary-text #202a35 | --color-surface-raised + secondary-surface × 0.08 #e2e7ec | secondary normal label | 11.7118 | 4.5:1 | PASS |
| light | --color-secondary-border #667788 | --color-surface-raised + secondary-surface × 0.08 #e2e7ec | secondary normal inner boundary | 3.7094 | 3:1 | PASS |
| light | --color-button-secondary-text #202a35 | --color-bg + secondary-surface × 0.16 #dde2e6 | secondary hover label | 11.1291 | 4.5:1 | PASS |
| light | --color-secondary-border #667788 | --color-bg + secondary-surface × 0.16 #dde2e6 | secondary hover inner boundary | 3.5249 | 3:1 | PASS |
| light | --color-button-secondary-text #202a35 | --color-surface + secondary-surface × 0.16 #e7e9ec | secondary hover label | 11.9635 | 4.5:1 | PASS |
| light | --color-secondary-border #667788 | --color-surface + secondary-surface × 0.16 #e7e9ec | secondary hover inner boundary | 3.7891 | 3:1 | PASS |
| light | --color-button-secondary-text #202a35 | --color-surface-raised + secondary-surface × 0.16 #d7dde4 | secondary hover label | 10.6719 | 4.5:1 | PASS |
| light | --color-secondary-border #667788 | --color-surface-raised + secondary-surface × 0.16 #d7dde4 | secondary hover inner boundary | 3.3800 | 3:1 | PASS |
| light | --color-button-secondary-text #202a35 | --color-bg + secondary-surface × 0.22 #d5dadf | secondary pressed label | 10.3367 | 4.5:1 | PASS |
| light | --color-secondary-border #667788 | --color-bg + secondary-surface × 0.22 #d5dadf | secondary pressed inner boundary | 3.2739 | 3:1 | PASS |
| light | --color-button-secondary-text #202a35 | --color-surface + secondary-surface × 0.22 #dde1e5 | secondary pressed label | 11.0756 | 4.5:1 | PASS |
| light | --color-secondary-border #667788 | --color-surface + secondary-surface × 0.22 #dde1e5 | secondary pressed inner boundary | 3.5079 | 3:1 | PASS |
| light | --color-button-secondary-text #202a35 | --color-surface-raised + secondary-surface × 0.22 #cfd6dd | secondary pressed label | 9.9313 | 4.5:1 | PASS |
| light | --color-secondary-border #667788 | --color-surface-raised + secondary-surface × 0.22 #cfd6dd | secondary pressed inner boundary | 3.1455 | 3:1 | PASS |
| light | --color-danger #b52242 | --color-bg + danger × 0.04 #f1eef1 | danger normal label | 5.5613 | 4.5:1 | PASS |
| light | --color-danger #b52242 | --color-bg + danger × 0.04 #f1eef1 | danger normal inner boundary | 5.5613 | 3:1 | PASS |
| light | --color-danger #b52242 | --color-surface + danger × 0.04 #fcf6f7 | danger normal label | 6.0176 | 4.5:1 | PASS |
| light | --color-danger #b52242 | --color-surface + danger × 0.04 #fcf6f7 | danger normal inner boundary | 6.0176 | 3:1 | PASS |
| light | --color-danger #b52242 | --color-surface-raised + danger × 0.04 #ebe9ee | danger normal label | 5.3116 | 4.5:1 | PASS |
| light | --color-danger #b52242 | --color-surface-raised + danger × 0.04 #ebe9ee | danger normal inner boundary | 5.3116 | 3:1 | PASS |
| light | --color-danger #b52242 | --color-bg + danger × 0.08 #efe5e9 | danger hover label | 5.2144 | 4.5:1 | PASS |
| light | --color-danger #b52242 | --color-bg + danger × 0.08 #efe5e9 | danger hover inner boundary | 5.2144 | 3:1 | PASS |
| light | --color-danger #b52242 | --color-surface + danger × 0.08 #f9edf0 | danger hover label | 5.6348 | 4.5:1 | PASS |
| light | --color-danger #b52242 | --color-surface + danger × 0.08 #f9edf0 | danger hover inner boundary | 5.6348 | 3:1 | PASS |
| light | --color-danger #b52242 | --color-surface-raised + danger × 0.08 #e9e0e7 | danger hover label | 4.9839 | 4.5:1 | PASS |
| light | --color-danger #b52242 | --color-surface-raised + danger × 0.08 #e9e0e7 | danger hover inner boundary | 4.9839 | 3:1 | PASS |
| light | --color-danger #b52242 | --color-bg + danger × 0.12 #ecdde2 | danger pressed label | 4.8828 | 4.5:1 | PASS |
| light | --color-danger #b52242 | --color-bg + danger × 0.12 #ecdde2 | danger pressed inner boundary | 4.8828 | 3:1 | PASS |
| light | --color-danger #b52242 | --color-surface + danger × 0.12 #f6e4e8 | danger pressed label | 5.2692 | 4.5:1 | PASS |
| light | --color-danger #b52242 | --color-surface + danger × 0.12 #f6e4e8 | danger pressed inner boundary | 5.2692 | 3:1 | PASS |
| light | --color-danger #b52242 | --color-surface-raised + danger × 0.12 #e6d8e0 | danger pressed label | 4.6708 | 4.5:1 | PASS |
| light | --color-danger #b52242 | --color-surface-raised + danger × 0.12 #e6d8e0 | danger pressed inner boundary | 4.6708 | 3:1 | PASS |
| light | --color-text-muted #526171 | --color-bg + control-border × 0.03 #f0f2f5 | disabled normal label | 5.6647 | 4.5:1 | PASS |
| light | --color-text-muted #526171 | --color-surface + control-border × 0.03 #fafbfb | disabled normal label | 6.1284 | 4.5:1 | PASS |
| light | --color-text-muted #526171 | --color-surface-raised + control-border × 0.03 #e9edf2 | disabled normal label | 5.4111 | 4.5:1 | PASS |
| dark | --color-unread-text #edf2f7 | --color-surface + secondary normal + unread tint #27343a | Unread badge on normal channel | 11.3303 | 4.5:1 | PASS |
| dark | --color-text-muted #b4c0ce | --color-surface + primary normal #292c29 | Selected channel supporting text normal | 7.6798 | 4.5:1 | PASS |
| dark | --color-unread-text #edf2f7 | --color-surface + secondary hover + unread tint #36444c | Unread badge on hover channel | 8.9763 | 4.5:1 | PASS |
| dark | --color-text-muted #b4c0ce | --color-surface + primary hover #3b352d | Selected channel supporting text hover | 6.5328 | 4.5:1 | PASS |
| dark | --color-unread-text #edf2f7 | --color-surface + secondary pressed + unread tint #3c4952 | Unread badge on pressed channel | 8.2031 | 4.5:1 | PASS |
| dark | --color-text-muted #b4c0ce | --color-surface + primary pressed #493d2f | Selected channel supporting text pressed | 5.7265 | 4.5:1 | PASS |
| light | --color-unread-text #202a35 | --color-surface + secondary normal + unread tint #e7e9ec | Unread badge on normal channel | 11.9635 | 4.5:1 | PASS |
| light | --color-text-muted #526171 | --color-surface + primary normal #fff7f1 | Selected channel supporting text normal | 5.9948 | 4.5:1 | PASS |
| light | --color-unread-text #202a35 | --color-surface + secondary hover + unread tint #d2d7dc | Unread badge on hover channel | 10.0335 | 4.5:1 | PASS |
| light | --color-text-muted #526171 | --color-surface + primary hover #ffefe3 | Selected channel supporting text hover | 5.6563 | 4.5:1 | PASS |
| light | --color-unread-text #202a35 | --color-surface + secondary pressed + unread tint #cad0d6 | Unread badge on pressed channel | 9.3640 | 4.5:1 | PASS |
| light | --color-text-muted #526171 | --color-surface + primary pressed #ffe9d8 | Selected channel supporting text pressed | 5.4132 | 4.5:1 | PASS |
| dark | --chart-series-1 #5ec9d6 | --color-bg #0c1518 | Chart series line / marker / label | 9.5077 | 4.5:1 | PASS |
| dark | --chart-series-1 #5ec9d6 | --color-surface #162226 | Chart series line / marker / label | 8.3674 | 4.5:1 | PASS |
| dark | --chart-series-1 #5ec9d6 | --color-surface-raised #1e2c31 | Chart series line / marker / label | 7.3992 | 4.5:1 | PASS |
| dark | --chart-series-2 #e6b35c | --color-bg #0c1518 | Chart series line / marker / label | 9.6535 | 4.5:1 | PASS |
| dark | --chart-series-2 #e6b35c | --color-surface #162226 | Chart series line / marker / label | 8.4957 | 4.5:1 | PASS |
| dark | --chart-series-2 #e6b35c | --color-surface-raised #1e2c31 | Chart series line / marker / label | 7.5127 | 4.5:1 | PASS |
| dark | --chart-series-3 #b39ddb | --color-bg #0c1518 | Chart series line / marker / label | 7.7128 | 4.5:1 | PASS |
| dark | --chart-series-3 #b39ddb | --color-surface #162226 | Chart series line / marker / label | 6.7878 | 4.5:1 | PASS |
| dark | --chart-series-3 #b39ddb | --color-surface-raised #1e2c31 | Chart series line / marker / label | 6.0024 | 4.5:1 | PASS |
| light | --chart-series-1 #0e6b78 | --color-bg #f4f6f8 | Chart series line / marker / label | 5.7131 | 4.5:1 | PASS |
| light | --chart-series-1 #0e6b78 | --color-surface #ffffff | Chart series line / marker / label | 6.1893 | 4.5:1 | PASS |
| light | --chart-series-1 #0e6b78 | --color-surface-raised #edf1f5 | Chart series line / marker / label | 5.4529 | 4.5:1 | PASS |
| light | --chart-series-2 #8f5314 | --color-bg #f4f6f8 | Chart series line / marker / label | 5.6757 | 4.5:1 | PASS |
| light | --chart-series-2 #8f5314 | --color-surface #ffffff | Chart series line / marker / label | 6.1487 | 4.5:1 | PASS |
| light | --chart-series-2 #8f5314 | --color-surface-raised #edf1f5 | Chart series line / marker / label | 5.4172 | 4.5:1 | PASS |
| light | --chart-series-3 #5a43a8 | --color-bg #f4f6f8 | Chart series line / marker / label | 6.9155 | 4.5:1 | PASS |
| light | --chart-series-3 #5a43a8 | --color-surface #ffffff | Chart series line / marker / label | 7.4919 | 4.5:1 | PASS |
| light | --chart-series-3 #5a43a8 | --color-surface-raised #edf1f5 | Chart series line / marker / label | 6.6006 | 4.5:1 | PASS |
| dark | --color-control-mark #ffe2bb | --color-surface + wash × 0.1 #2d2f2a | Bracket checkbox mark on wash | 10.9037 | 4.5:1 | PASS |
| dark | --color-control-mark #ffe2bb | --color-surface-raised + wash × 0.1 #353834 | Bracket checkbox mark on wash | 9.6039 | 4.5:1 | PASS |
| light | --color-control-mark #96500b | --color-surface + wash × 0.11 #fbefe5 | Bracket checkbox mark on wash | 5.3804 | 4.5:1 | PASS |
| light | --color-control-mark #96500b | --color-surface-raised + wash × 0.11 #ebe2dc | Bracket checkbox mark on wash | 4.7789 | 4.5:1 | PASS |
