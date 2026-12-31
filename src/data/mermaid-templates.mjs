// Localized labels share the same diagram structure so edits stay in sync.
export const mermaidTemplates = [
    {
        slug: 'login-sequence',
        'zh-CN': ['登录时序图', '免费 Mermaid 登录鉴权时序图模板：用 sequenceDiagram alt 分支清晰对比浏览器登录请求在凭据校验通过（创建会话并下发 Cookie）与凭据错误（直接返回 401 拒绝）两种结果，支持一键打开在线编辑器修改与导出高清 PNG/SVG。', '试着在成功分支中加入一次会话过期检查，再从浏览器发起第二个请求。'],
        en: ['Login sequence diagram', 'Show both outcomes of a sign-in request: valid credentials create a session, while a rejected request returns without creating one.', 'Try adding a second browser request that checks whether the session has expired.'],
        diagram: (en = false) => `sequenceDiagram
    participant B as ${en ? 'Browser' : '浏览器'}
    participant A as ${en ? 'Auth service' : '认证服务'}
    participant S as ${en ? 'Session store' : '会话存储'}
    B->>A: POST /login
    alt ${en ? 'Credentials valid' : '凭据正确'}
        A->>S: ${en ? 'Create session' : '创建会话'}
        S-->>A: ${en ? 'Session ID' : '会话标识'}
        A-->>B: 200 OK + Set-Cookie
    else ${en ? 'Credentials invalid' : '凭据错误'}
        A-->>B: 401 Unauthorized
    end`
    },
    {
        slug: 'ci-cd-release',
        'zh-CN': ['CI/CD 发布流程', '免费在线 Mermaid CI/CD 持续集成与持续交付流程图（flowchart TD）模板：清晰描绘从代码提交触发流水线、自动化测试质量门禁拦截、构建制品包、生产环境部署到上线后健康检查失败自动回滚的标准发布闭环，支持一键在浏览器编辑器中修改节点文案并导出高清无损 SVG 或 PNG 图片。', '如果生产部署需要人工审批，在构建和部署之间插入审批节点，而不是放在回滚之后。'],
        en: ['CI/CD release pipeline', 'Trace a commit through release. Failed tests stop the pipeline before deployment; a failed production health check rolls back the release.', 'To model manual approval, insert a review step between the build and deployment nodes.'],
        diagram: (en = false) => `flowchart TD
    A[${en ? 'Push commit' : '提交代码'}] --> B{${en ? 'Tests pass?' : '测试通过？'}}
    B -->|${en ? 'No' : '否'}| C[${en ? 'Stop release' : '停止发布'}]
    B -->|${en ? 'Yes' : '是'}| D[${en ? 'Build artifact' : '构建产物'}]
    D --> E[${en ? 'Deploy to production' : '部署到生产环境'}]
    E --> F{${en ? 'Healthy?' : '健康检查通过？'}}
    F -->|${en ? 'No' : '否'}| G[${en ? 'Roll back' : '回滚上一版本'}]
    F -->|${en ? 'Yes' : '是'}| H[${en ? 'Mark release complete' : '标记发布完成'}]`
    },
    {
        slug: 'agent-tool-call',
        'zh-CN': ['AI Agent 工具调用', '免费在线 Mermaid AI Agent 大模型工具调用（Function Calling）时序图模板：以天气查询为例完整拆解应用提问、模型规划工具调用、服务端校验入参合法性、执行工具回传结果并汇总回答的闭环，直观展示参数缺失时的安全拦截分支，支持一键在线编辑并导出高清 SVG 或 PNG。', '把天气查询换成库存查询，并在工具超时时添加一个返回错误的分支。'],
        en: ['AI agent tool call', 'Follow a weather lookup: the model proposes a tool call, the app validates its arguments, and the tool returns data. Invalid arguments never reach the tool.', 'Swap the weather lookup for an inventory check, then add a branch for a tool timeout.'],
        diagram: (en = false) => `sequenceDiagram
    participant A as ${en ? 'Application' : '应用'}
    participant M as ${en ? 'Model' : '模型'}
    participant T as ${en ? 'Weather tool' : '天气工具'}
    A->>M: ${en ? 'Ask for the weather' : '询问天气'}
    M-->>A: get_weather(city)
    alt ${en ? 'Valid city' : '城市参数有效'}
        A->>T: get_weather(city)
        T-->>A: ${en ? 'Temperature' : '返回温度'}
        A->>M: ${en ? 'Provide tool result' : '提供工具结果'}
        M-->>A: ${en ? 'Summarize forecast' : '总结天气'}
    else ${en ? 'Missing city' : '缺少城市'}
        A-->>A: ${en ? 'Ask user for a city' : '请用户补充城市'}
    end`
    }
];
export const templatePaths = mermaidTemplates.map(t => 'templates/mermaid/' + t.slug + '/');
