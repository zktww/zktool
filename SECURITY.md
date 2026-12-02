# Security Policy

## 隐私与安全模型

`zktool` 是一个纯静态、纯前端运行的开发者工具站（部署产物仅为静态 `dist/` 目录，无后端存储服务）：

- **本地处理**：JSON/YAML/SQL 格式化、Base64/URL 编解码、AES-256-GCM 加解密（Web Crypto API + PBKDF2）、RSA/ECDSA/Ed25519 密钥对生成、X.509 证书解析、图片压缩与 EXIF 抹除等全部在本地浏览器内存中完成，不向服务器上传用户输入。
- **敏感工具草稿隔离**：普通工具默认将输入草稿保存在本机 `localStorage` 以防误刷新丢失；但涉及凭证或隐私输入的工具（`jwt-decoder`、`aes-tool`、`curl-parser`、`docker-compose-converter`、`id-card-checker`）默认关闭草稿持久化与一键分享，必须由用户在当前会话显式勾选授权后才允许写入本机存储，且密码/验签密钥字段通过 `data-zk-off` 永久排除在草稿与 `#zk=` 分享链接之外。
- **富文本与 SVG 渲染净化**：Markdown 预览等渲染输出均在本地对危险脚本标签与内联事件属性做净化处理。

## 报告安全漏洞

如果你在本项目中发现了安全或隐私问题（例如 XSS 注入、敏感字段意外写入 `localStorage` / URL hash、加密实现缺陷等）：

1. **请勿在公开 Issue 中直接贴出可利用的攻击载荷（PoC）**。
2. 请优先通过 GitHub 仓库的 **[Private Vulnerability Reporting](https://github.com/zktww/zktool/security/advisories/new)** 私密提交报告，并附上受影响的工具路径、浏览器环境与复现步骤。
3. 维护者会在确认问题后尽快修复并发布说明。
