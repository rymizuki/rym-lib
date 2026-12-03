---
'@rym-lib/nakadachi-adapter-react-router': patch
---

依存の `react-router` を `^7.18.5` に上げた。7.0.0〜7.18.4 には high の脆弱性（GHSA-2rq8-3rm6-2w8f・GHSA-qhgm-jj2j-75wj）がある。peerDependencies は `^7.18.2` のまま。
