// ==UserScript==  
// @name         JavDB 增强助手
// @namespace    https://admin.com
// @version      2026.12.03-version23.0
// @description  JavDB 全站增强：① 深度汉化——繁简转换 + 内置谷歌翻译引擎（防缓存污染/并发限流/风控验证弹窗·新标签页验证·跨标签页联动恢复/残料二次翻译/季集转换），覆盖标题、资讯与关联列表；② 预览升级——DMM/FANZA 高画质预告片解析与一键画质切换、详情页长缩略图、封面就地播放、悬浮大图、大屏居中播放器；③ 浏览体验——自动关闭年龄验证、自动关闭应用推广横幅、会员封面修复、原标题显示、主题自适应复制按钮、分页优化与跳页、毛玻璃搜索栏、链接新窗口、弹窗打开详情、域名自动重写、503 自动重试；④ 数据管理——评论与磁链增强、相关清单绕过 VIP、已下载标记与管理、本地/WebDAV 备份；⑤ 演员档案——详情页女优信息三组标签速览、演员页双行资料卡，支持别名穿透与本地缓存，全功能可开关
// @author       admin
// @include      https://javdb*.com/*  
// @grant        GM_addStyle
// @grant        GM_info
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_xmlhttpRequest
// @grant        GM_addValueChangeListener
// @grant        GM_openInTab
// @connect      jdforrepam.com
// @connect      translate.googleapis.com
// @connect      google.com
// @connect      www.google.com
// @connect      127.0.0.1
// @connect      javstore.net
// @connect      api.dmm.com
// @connect      www.dmm.co.jp
// @connect      cc3001.dmm.co.jp
// @connect      special.dmm.co.jp
// @connect      ja.wikipedia.org
// @connect      *
// @run-at       document-start  
// @icon         
// ==/UserScript==
(function() {
    'use strict';
    // ==================== 配置管理 ====================
    // 用户脚本的默认配置
    const DEFAULT_CONFIG = {
        translation: true,           // 简体中文翻译（默认开启）
        autoClickAge: true,          // 自动关闭年龄验证（默认开启）
        hideBanner: true,            // 自动关闭应用推广横幅（默认开启，键名沿用 hideBanner 以兼容旧配置）
        purifyPage: true,             // 净化页面总开关
        instantPanelMinimized: false, // 即时面板是否最小化
        instantPanelMinStyle: 'collapse', // collapse=就地收起，edge=吸附侧边
        instantPanelPosition: { left: 20, bottom: 20 }, // 即时面板坐标
        instantPanelEdgeSide: 'right', // 侧边把手方向
        instantPanelEdgeY: 0.5,        // 侧边把手垂直位置比例
        hideVipItems: false,         // 隐藏会员专属菜单
        hideFooter: false,           // 隐藏页脚导航
        hideFloatButtons: false,     // 隐藏悬浮按钮
        hidePaymentLog: false,       // 隐藏支付记录
        hideVipLink: false,          // 隐藏"成为VIP"
        hideFeedback: false,         // 隐藏反馈入口
        hideTheporndude: false,      // 隐藏ThePornDude入口
        hideAISexyGirlfriend: false,      // 隐藏AI色色女友💋入口
        hideTopNavExtras: false,     // 隐藏顶部外部功能区
        hideSearchKeywords: false,   // 隐藏搜索区域热搜关键词
        hideMagnetSubmit: false,     // 隐藏提交磁链控件
        loadActressInfo: true,     // 加载女优信息（默认开启）
        copyButtons: true,          // 添加复制按钮（默认开启）
        fixVipCover: false,          // 修复会员专属封面
        showOriginTitle: true,      // 自动显示原标题（默认开启）
        paginationJump: true,        // 分页样式优化并添加跳转到指定页码（默认开启）
        beautifySearchBar: true,     // 搜索栏美化（默认开启）
        openNewTab: true,            // 全局链接新窗口打开（默认开启）
        linkRewrite: false,          // 链接重写到最新域名（目标域名从顶部域名栏自动获取，不再硬编码）
        customRewriteDomain: '',     // 自定义重写域名（优先级高于自动获取的域名，留空则用自动获取）
        retryButton: true,           // 显示重新翻译按钮（默认开启）
        translationStatusMarks: true, // Google 翻译状态分级标记
        msStatusLegendOpen: false,    // 翻译状态图例展开状态
        developerModeEnabled: false, // 开发者模式
        devUseNetworkDict: false,    // 使用网络词库
        devNetworkDictUrl: '',       // 网络词库 TXT URL
        devBlurCovers: false,        // 封面模糊处理
        autoReload503: true,         // 503错误页自动重载（默认开启）
        downloadMark: true,          // 已下载标记（默认开启）
        loadReviews: false,          // 查看评论信息（默认关闭）
        loadRelated: false,          // 相关清单增强（默认关闭）
        dialogOpenDetail: true,      // 弹窗方式打开页面（默认开启）
        hoverBigImg: true,           // 悬浮大图（默认开启）
        enableLoadScreenShot: true,  // 详情页加载长缩略图（默认开启）
        enableLoadPreviewVideo: true,// 更高画质预览视频-DMM/FANZA（默认开启）
        enableScreenSvg: true,       // 封面快捷按钮：长缩略图（默认开启）
        enableVideoSvg: true,        // 封面快捷按钮：预览视频（默认开启）
        videoQuality: 'hhb'          // 预览视频默认画质偏好
    };
    let config = Object.assign({}, DEFAULT_CONFIG);  
  
    // 加载配置
    function loadConfig() {
        const saved = GM_getValue('javdb_config', null);
        if (saved) {
            try {
                config = Object.assign({}, DEFAULT_CONFIG, JSON.parse(saved));
            } catch (e) {
                console.error('加载配置失败:', e);
            }
        }
        // 清理旧版本已废弃的网络净化规则配置。
        delete config.devUseNetworkHide;
        delete config.devNetworkHideUrl;
        // 读取持久化的"域名栏自动获取的最新域名"（跨页面共享，供链接重写与设置展示）
        try { detectedLatestDomain = GM_getValue(DETECTED_DOMAIN_KEY, '') || ''; } catch (e) {}
    }  
  
    // 保存配置
    function saveConfig() {
        delete config.devUseNetworkHide;
        delete config.devNetworkHideUrl;
        GM_setValue('javdb_config', JSON.stringify(config));
    }  
  
    // ==================== 链接重写功能 ====================
    // 目标域名不再硬编码：优先使用用户在设置中填写的自定义域名，
    // 其次使用从网站顶部域名栏(nav.sub-header)自动获取的最新域名（GM 存储持久化，跨页面共享）
    const DETECTED_DOMAIN_KEY = 'javdb_detected_domain';
    let detectedLatestDomain = '';

    // 规范化域名输入：去掉协议/路径/端口，只保留合法主机名（非法返回空串）
    function normalizeDomainInput(raw) {
        if (!raw) return '';
        let s = String(raw).trim().toLowerCase();
        s = s.replace(/^[a-z][a-z0-9+.-]*:\/\//, '').replace(/[\/?#].*$/, '').replace(/:\d+$/, '');
        return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(s) ? s : '';
    }

    // 从顶部域名栏解析最新域名。实际结构形如：
    // 🔥 官方App: app.javdb581.com / app.javdb582.com, 最新域名: javdb581.com / javdb582.com, 永久域名: javdb.com, ...
    function parseLatestDomainFromBar(bar) {
        if (!bar) return '';
        // 优先从链接 href 中提取带编号的最新域名（天然排除 app.* 子域名与永久域名 javdb.com）
        for (const a of bar.querySelectorAll('a[href]')) {
            try {
                const host = new URL(a.href, location.href).hostname.toLowerCase();
                if (/^javdb\d+\.[a-z0-9.-]+$/.test(host)) return host;
            } catch (e) {}
        }
        // 兜底：从"最新域名/最新網址"标签之后的文本里提取第一个 javdb 域名
        const seg = (bar.textContent || '').split(/最新(?:域名|網址|网址)[:：]?/)[1];
        if (seg) {
            const m = seg.match(/javdb\d*\.[a-z]{2,}(?:\.[a-z]{2,})?/i);
            if (m) return m[0].toLowerCase();
        }
        return '';
    }

    // 检测并持久化最新域名（无论重写开关是否开启都运行，供设置面板展示）
    function detectLatestDomain() {
        let domain = parseLatestDomainFromBar(document.querySelector('nav.sub-header'));
        // 兜底：网站在 body[data-domain] 上也声明了当前最新域名（域名栏被隐藏/移除时可用）
        if (!domain && document.body) {
            const bodyDomain = normalizeDomainInput(document.body.getAttribute('data-domain'));
            if (bodyDomain && bodyDomain !== 'javdb.com' && !bodyDomain.endsWith('.javdb.com')) {
                domain = bodyDomain;
            }
        }
        if (domain && domain !== detectedLatestDomain) {
            detectedLatestDomain = domain;
            try { GM_setValue(DETECTED_DOMAIN_KEY, domain); } catch (e) {}
            // 设置面板开着时实时刷新展示
            const view = document.getElementById('javdb-detected-domain');
            if (view) view.textContent = domain;
        }
        return detectedLatestDomain;
    }

    // 重写目标域名：用户自定义 > 域名栏自动获取
    function getRewriteTargetDomain() {
        const custom = normalizeDomainInput(config.customRewriteDomain);
        if (custom) return custom;
        return detectLatestDomain();
    }

    // 在 javdb.com 域名下，将所有指向 javdb.com 的链接替换为最新可用域名
    function rewriteLinksToTempDomain() {
        if (!config.linkRewrite) return;

        const permanentHost = 'javdb.com';

        // 如果当前域名不是永久域名，则不执行重写
        if (location.hostname !== permanentHost && !location.hostname.endsWith('.' + permanentHost)) {
            return;
        }

        // 替换链接的主函数（目标域名每次动态获取，域名栏加载完成后即可生效）
        const replaceLinks = () => {
            const tempHost = getRewriteTargetDomain();
            // 尚未获取到可用域名、或目标就是永久域名自身时不重写
            if (!tempHost || tempHost === permanentHost || tempHost.endsWith('.' + permanentHost)) return;
            document.querySelectorAll('a[href]').forEach(a => {
                try {
                    const url = new URL(a.href);
                    // 检查是否是目标域名（包括子域名）
                    if (url.hostname === permanentHost || url.hostname.endsWith('.' + permanentHost)) {
                        url.hostname = tempHost;
                        a.href = url.toString();

                        // 同时处理data-href属性（如果有）
                        if (a.hasAttribute('data-href')) {
                            const dataHref = a.getAttribute('data-href');
                            try {
                                const dataUrl = new URL(dataHref);
                                if (dataUrl.hostname === permanentHost || dataUrl.hostname.endsWith('.' + permanentHost)) {
                                    dataUrl.hostname = tempHost;
                                    a.setAttribute('data-href', dataUrl.toString());
                                }
                            } catch (e) {
                                // 忽略无法解析的data-href
                            }
                        }
                    }
                } catch (e) {
                    // 忽略无法解析的URL
                }
            });

            // 同时处理表单的action属性
            document.querySelectorAll('form[action]').forEach(form => {
                try {
                    const url = new URL(form.action, location.href);
                    if (url.hostname === permanentHost || url.hostname.endsWith('.' + permanentHost)) {
                        url.hostname = tempHost;
                        form.action = url.toString();
                    }
                } catch (e) {
                    // 忽略无法解析的URL
                }
            });
        };

        // 初次替换
        replaceLinks();

        // 监听动态内容变化（幂等，避免重复注册观察者）
        if (rewriteLinksToTempDomain._bound) return;
        rewriteLinksToTempDomain._bound = true;
        const observer = new MutationObserver((mutations) => {
            let shouldReplace = false;
            for (const mutation of mutations) {
                if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                    shouldReplace = true;
                    break;
                }
            }
            if (shouldReplace) {
                setTimeout(replaceLinks, 100); // 延迟执行确保新元素已完全加载
            }
        });

        observer.observe(document.documentElement, {
            childList: true,
            subtree: true
        });
    }

    // ==================== 全局链接新窗口打开 ====================
    // 例外：锚点、JS 伪链接、Rails 功能性链接(data-method)、分页（分页保持当前页跳转）
    function applyOpenInNewTab() {
        if (!config.openNewTab) return;

        // 🚀 分页链接一律当前页跳转（并清理之前可能误加的 _blank）
        document.querySelectorAll('nav.pagination a, a.pagination-link, a.pagination-previous, a.pagination-next').forEach(a => {
            if (a.getAttribute('target') === '_blank') {
                a.removeAttribute('target');
                a.removeAttribute('rel');
            }
        });

        document.querySelectorAll('a[href]').forEach(a => {
            const href = a.getAttribute('href') || '';
            if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;
            if (a.hasAttribute('data-method')) return;
            // 跳过底部分页区域
            if (a.closest('nav.pagination')) return;
            // 🚀 弹窗方式打开页面开启时，仅「封面图片」点击会被弹窗拦截；
            // 标题/日期等其他位置的链接一律不干预，正常设置 _blank（新窗口打开功能保持生效）
            if (!a.getAttribute('target')) {
                a.setAttribute('target', '_blank');
                a.setAttribute('rel', 'noopener noreferrer');
            }
        });
    }

    // 搜索行为新窗口打开（拦截检索按钮 + 回车），与分页的当前页跳转形成对照
    function hookSearchOpenNewTab() {
        if (!config.openNewTab) return;

        const doSearchNewTab = () => {
            const input = document.getElementById('video-search');
            const select = document.getElementById('search-type');
            const q = input ? input.value.trim() : '';
            if (!q) return false;
            const f = select ? select.value : ((input && input.getAttribute('data-type')) || 'all');
            window.open(`${location.origin}/search?q=${encodeURIComponent(q)}&f=${f}`, '_blank');
            return true;
        };

        // 拦截「检索」按钮点击（捕获阶段，抢先于网站自带的当前页跳转逻辑）
        document.addEventListener('click', (e) => {
            if (!(e.target.closest && e.target.closest('#search-submit'))) return;
            if (doSearchNewTab()) {
                e.preventDefault();
                e.stopPropagation();
            }
        }, true);

        // 拦截搜索框回车快捷搜索
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter') return;
            const input = e.target && e.target.closest ? e.target.closest('#video-search') : null;
            if (!input) return;
            if (doSearchNewTab()) {
                e.preventDefault();
                e.stopPropagation();
            }
        }, true);
    }

    // ==================== 第三方评论功能 ====================
    const JD_API_HOST = "https://jdforrepam.com";

    // 跟进 JAV-JHS 3.3.6.035：使用设备注册 + HMAC-SHA256 请求签名。
    const jdApiSigner = new class {
        constructor() {
            this.initRegisterDeviceId = "zgderkluz0";
            this.initRegisterDeviceSecret = "e1184d85e8e82e466ecc6d6932462eeae0ef6856f15288222234d107b1f812b6";
            this.textEncoder = new TextEncoder();
            this.appMetadata = {
                app_channel: "official",
                app_version: "1.9.44",
                app_version_number: "10944",
                platform: "android",
                system_version: "13",
                device_model: "Pixel 6",
                device_name: "Pixel"
            };
            this.deviceUuid = this.createDeviceUuid();
            this._deviceCache = null;
            this._devicePromise = null;
        }
        bytesToHex(buf) {
            let hex = "";
            for (const byte of new Uint8Array(buf)) hex += byte.toString(16).padStart(2, "0");
            return hex;
        }
        createDeviceUuid() {
            if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") {
                return globalThis.crypto.randomUUID();
            }
            return this.bytesToHex(crypto.getRandomValues(new Uint8Array(16)).buffer);
        }
        async digestSha256Hex(text) {
            const encoded = this.textEncoder.encode(text);
            const hashBuffer = await crypto.subtle.digest("SHA-256", encoded);
            return this.bytesToHex(hashBuffer);
        }
        async createHmacHex(secret, canonical) {
            const keyBytes = this.textEncoder.encode(secret);
            const payloadBytes = this.textEncoder.encode(canonical);
            const imported = await crypto.subtle.importKey("raw", keyBytes, {
                name: "HMAC",
                hash: "SHA-256"
            }, false, ["sign"]);
            const rawSig = await crypto.subtle.sign("HMAC", imported, payloadBytes);
            return this.bytesToHex(rawSig);
        }
        createRandomNonce() {
            return this.bytesToHex(crypto.getRandomValues(new Uint8Array(16)).buffer);
        }
        async sign({ method, path, query = "", body = "", secret, deviceId }) {
            const ts = String(Math.floor(Date.now() / 1000));
            const nonce = this.createRandomNonce();
            const bodyHash = await this.digestSha256Hex(body ?? "");
            const canonical = [
                "JD2",
                method.toUpperCase(),
                path,
                query,
                bodyHash,
                ts,
                nonce,
                deviceId
            ].join("\n");
            const sign = await this.createHmacHex(secret, canonical);
            return {
                "X-JD-Ts": ts,
                "X-JD-Nonce": nonce,
                "X-JD-Sign": sign
            };
        }
        _normalizeDevice(data) {
            if (!data || typeof data !== "object") return null;
            const source = data.data?.device ?? data.data ?? data.device ?? data;
            if (!source || typeof source !== "object") return null;
            const device_id = String(source.device_id || source.id || "").trim();
            const device_secret = String(source.device_secret || source.secret || "").trim();
            return device_id && device_secret ? { device_id, device_secret } : null;
        }
        async registerDevice() {
            const url = JD_API_HOST + "/api/v2/devices";
            const signHeaders = await this.sign({
                method: "POST",
                path: "/api/v2/devices",
                query: "",
                body: "",
                secret: this.initRegisterDeviceSecret,
                deviceId: this.initRegisterDeviceId
            });
            const response = await requestJdApi("POST", url, {
                ...signHeaders,
                "X-JD-Key": this.initRegisterDeviceId,
                "Accept": "application/json",
                "Accept-Language": "zh-CN",
                "Content-Type": "application/x-www-form-urlencoded"
            }, "");
            const device = this._normalizeDevice(response);
            if (response?.success === false || !device) {
                throw new Error("[JavDB 签名] 设备注册失败: " +
                    String(response?.action || response?.message || "响应缺少 device_id / device_secret"));
            }
            this._deviceCache = device;
            try {
                localStorage.setItem("jhs_appDeviceData", JSON.stringify(device));
            } catch (_) {}
            return device;
        }
        async getDeviceInfo(forceRefresh = false) {
            if (!forceRefresh) {
                if (this._deviceCache) return this._deviceCache;
                let cached = null;
                try {
                    const raw = localStorage.getItem("jhs_appDeviceData");
                    cached = raw ? JSON.parse(raw) : null;
                } catch (_) {}
                cached = this._normalizeDevice(cached);
                if (cached) {
                    this._deviceCache = cached;
                    return cached;
                }
            }
            if (!this._devicePromise) {
                this._devicePromise = this.registerDevice().finally(() => {
                    this._devicePromise = null;
                });
            }
            return this._devicePromise;
        }
        async buildRequest({ method = "GET", url, needToken = true } = {}) {
            const device = await this.getDeviceInfo();
            if (!device?.device_id || !device?.device_secret) {
                throw new Error("无法获取有效的设备信息");
            }

            const requestUrl = new URL(url);
            const params = new URLSearchParams(requestUrl.searchParams);
            for (const [key, value] of Object.entries(this.appMetadata)) {
                if (!params.has(key)) params.set(key, String(value));
            }
            if (!params.has("device_uuid")) params.set("device_uuid", this.deviceUuid);
            params.sort();

            const normalizedMethod = method.toUpperCase();
            const requestBody = normalizedMethod === "POST" ? params.toString() : "";
            if (normalizedMethod === "POST") {
                requestUrl.search = "";
            } else {
                requestUrl.search = params.toString();
            }

            const headers = {
                ...await this.sign({
                    method: normalizedMethod,
                    path: requestUrl.pathname,
                    query: requestUrl.search.slice(1),
                    body: requestBody,
                    secret: device.device_secret,
                    deviceId: device.device_id
                }),
                "X-JD-Device": device.device_id,
                "Accept": "application/json",
                "Accept-Language": "zh-CN"
            };
            if (normalizedMethod === "POST") {
                headers["Content-Type"] = "application/x-www-form-urlencoded";
            }
            const token = needToken ? localStorage.getItem("jhs_appAuthorization") : null;
            if (token) headers.Authorization = "Bearer " + token;

            return {
                url: requestUrl.href,
                headers,
                body: normalizedMethod === "POST" ? requestBody : undefined
            };
        }
        clearDevice() {
            this._deviceCache = null;
            try {
                localStorage.removeItem("jhs_appDeviceData");
                localStorage.removeItem("jhs_jdsignature");
                localStorage.removeItem("javdb_review_ts");
                localStorage.removeItem("javdb_review_sign");
            } catch (_) {}
        }
    };

    // GM_xmlhttpRequest JSON 请求封装，同时保留 HTTP 状态以便在设备签名过期时重试。
    function requestJdApi(method, url, headers = {}, data) {
        return new Promise((resolve, reject) => {
            GM_xmlhttpRequest({
                method,
                url,
                headers,
                data,
                responseType: "text",
                onload: response => {
                    let payload = null;
                    try {
                        payload = JSON.parse(response.responseText || "{}");
                    } catch (error) {
                        const parseError = new Error("API 响应解析失败");
                        parseError.status = response.status;
                        parseError.cause = error;
                        reject(parseError);
                        return;
                    }
                    if (response.status >= 200 && response.status < 300) {
                        resolve(payload);
                    } else {
                        const requestError = new Error("API 请求失败: HTTP " + response.status);
                        requestError.status = response.status;
                        requestError.data = payload;
                        reject(requestError);
                    }
                },
                onerror: () => reject(new Error("API 网络请求失败")),
                ontimeout: () => reject(new Error("API 请求超时"))
            });
        });
    }

    async function requestSignedJdApi(url) {
        const send = async () => {
            const request = await jdApiSigner.buildRequest({ method: "GET", url });
            return requestJdApi("GET", request.url, request.headers, request.body);
        };
        try {
            return await send();
        } catch (error) {
            const action = error?.data?.action || error?.data?.error?.action || "";
            const deviceExpired = /DeviceExpired|device-expired/i.test(String(action));
            if (error && (error.status === 401 || error.status === 403 || deviceExpired)) {
                jdApiSigner.clearDevice();
                await jdApiSigner.getDeviceInfo(true);
                return send();
            }
            throw error;
        }
    }

    // 评论优先使用新版 JavDB App 分页接口；不可用时回退到 JavDB 网页分页。

    // 评论数据改为读取 JavDB 自身分页页面，避免继续依赖旧的 md5 签名评论接口。
    function requestJavDbReviewPage(url) {
        return new Promise((resolve, reject) => {
            GM_xmlhttpRequest({
                method: "GET",
                url,
                headers: { "X-Requested-With": "XMLHttpRequest" },
                responseType: "text",
                onload: response => {
                    if (response.status >= 200 && response.status < 300) {
                        resolve(response.responseText || "");
                    } else {
                        reject(new Error("请求评论页面失败: HTTP " + response.status));
                    }
                },
                onerror: () => reject(new Error("评论页面网络请求失败")),
                ontimeout: () => reject(new Error("评论页面请求超时"))
            });
        });
    }

    async function fetchReviews(movieId, page = 1, limit = 20) {
        if (!movieId) return [];
        const apiUrl = JD_API_HOST + "/api/v1/movies/" +
            encodeURIComponent(movieId) + "/reviews?page=" +
            encodeURIComponent(String(page)) + "&limit=" + encodeURIComponent(String(limit));
        try {
            const response = await requestSignedJdApi(apiUrl);
            const payload = response?.data ?? response;
            const nested = payload?.data ?? payload;
            const records = Array.isArray(nested?.reviews)
                ? nested.reviews
                : (Array.isArray(payload?.reviews) ? payload.reviews : null);
            if (!records) throw new Error("JavDB App 短评响应缺少 reviews 数组");
            return records.map(review => ({
                id: review.id == null ? "" : String(review.id),
                username: String(review.username || review.author || "匿名用户"),
                content: String(review.content ?? ""),
                score: Number(review.score) || 0,
                created_at: review.created_at || review.createdAt || null,
                likes_count: Number(review.likes_count ?? review.likes) || 0,
                liked: Boolean(review.liked)
            }));
        } catch (error) {
            console.warn("[JavDB 增强] App 短评接口不可用，回退网页分页：", error);
            return fetchReviewsFromWeb(movieId, page, limit);
        }
    }

    async function fetchReviewsFromWeb(movieId, page = 1, limit = 20) {
        if (!movieId) return [];

        const startIndex = (page - 1) * limit;
        const startWebPage = Math.floor(startIndex / 10) + 1;
        const endWebPage = Math.ceil((startIndex + limit) / 10);
        const webPages = [];
        for (let p = startWebPage; p <= endWebPage; p++) webPages.push(p);

        const readSessionPage = key => {
            try {
                const raw = sessionStorage.getItem(key);
                if (!raw) return null;
                const parsed = JSON.parse(raw);
                return Array.isArray(parsed) ? parsed : null;
            } catch (_) {
                return null;
            }
        };

        const pageMap = new Map();
        const missingPages = [];
        for (const p of webPages) {
            const cached = readSessionPage("web_reviews_page_" + movieId + "_" + p);
            if (cached && cached.length) pageMap.set(p, cached);
            else missingPages.push(p);
        }

        if (missingPages.length) {
            const javDbBase = window.location.origin.replace(/\/+$/, "");
            const fetchedPages = await Promise.all(missingPages.map(async p => {
                const html = await requestJavDbReviewPage(
                    javDbBase + "/v/" + encodeURIComponent(movieId) + "/reviews/lastest?page=" + p
                );
                const doc = new DOMParser().parseFromString(html, "text/html");
                const list = [];

                doc.querySelectorAll("dl.review-items > dt.review-item").forEach(item => {
                    const idMatch = (item.getAttribute("id") || "").match(/review-item-(\d+)/);
                    const title = item.querySelector(".review-title");
                    if (!title) return;

                    const titleClone = title.cloneNode(true);
                    titleClone.querySelectorAll(".report, .likes, .score-stars, .time").forEach(node => node.remove());

                    list.push({
                        id: idMatch ? Number(idMatch[1]) : (item.getAttribute("id") || ""),
                        username: titleClone.textContent.replace(/\u00a0/g, " ").trim(),
                        content: (item.querySelector(".content")?.textContent || "").trim(),
                        score: title.querySelectorAll(".score-stars > i.icon-star:not(.gray)").length,
                        created_at: (title.querySelector(".time")?.textContent || "").trim(),
                        likes_count: parseInt(title.querySelector(".likes .likes-count")?.textContent || "0", 10) || 0,
                        liked: false
                    });
                });

                if (list.length) {
                    try {
                        sessionStorage.setItem("web_reviews_page_" + movieId + "_" + p, JSON.stringify(list));
                    } catch (_) {}
                }
                return [p, list];
            }));
            fetchedPages.forEach(([p, list]) => pageMap.set(p, list));
        }

        const seen = new Set();
        const offset = startIndex - 10 * (startWebPage - 1);
        return webPages.flatMap(p => pageMap.get(p) || []).filter(item => {
            if (!item.id || seen.has(item.id)) return false;
            seen.add(item.id);
            return true;
        }).slice(offset, offset + limit);
    }

    // ---------- 辅助：HTML 转义，防止评论内容破坏结构 ----------
    function escapeHtml(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // ---------- 辅助：文本归一化（去掉所有空白字符，用于比对重合评论） ----------
    function normalizeText(s) {
        return (s || '').replace(/\s+/g, '').trim();
    }

    // ---------- 生成追加评论节点：1:1 复刻原生短评结构，保证 UI 完全一致 ----------
    // ========== 4格缩进：函数定义 ==========
    function buildAppendedReviewItem(review) {
        // ========== 8格缩进：函数内部 ==========
        const dt = document.createElement('dt');
        dt.className = 'review-item ht-review-appended';
        const d = review.created_at ? new Date(review.created_at) : null;
        
        // ✅ 修复2：补全到秒级时间戳
        const time = d && !isNaN(d)
            ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
            : '';
        
        const score = Math.max(0, Math.min(5, review.score || 0));
        const stars = score ? `<span class="ht-stars" title="评分 ${score}">${'★'.repeat(score)}</span>` : '';
        const likes = review.likes_count || 0;
        const content = escapeHtml(review.content || '').replace(/\n/g, '<br>');
        
        dt.innerHTML = `
            <div class="review-title">
                <div class="likes is-pulled-right">
                    <button type="button" class="button is-small is-info ht-static-like" tabindex="-1" title="第三方点赞数（不可操作）">
                        <span class="label">赞</span>
                        <span class="likes-count">${likes}</span>
                    </button>
                </div>
                <span class="ht-review-user">${escapeHtml(review.username || '匿名用户')}</span>&nbsp;
                <span class="ht-third-tag">补充</span>
                ${stars}&nbsp;
                <span class="time">${time}</span>
            </div>
            <div class="content">
                <p>${content}</p>
            </div>
        `;
        return dt;
    }

    // ---------- 评论融合主函数：原生短评 × 第三方评论 无缝合并 ----------
    async function mergeThirdPartyReviews() {
        if (!config.loadReviews) return;
        if (!window.location.pathname.startsWith('/v/')) return;

        const reviewList = document.querySelector('#reviews dl.review-items, [data-movie-tab-target="reviews"] dl.review-items');
        if (!reviewList || reviewList.dataset.htReviewsMerged) return;

        const movieId = (window.location.pathname.match(/^\/v\/([a-zA-Z0-9]+)/) || [])[1];
        if (!movieId) return;

        let reviews = null;
        try {
            reviews = await fetchReviews(movieId, 1, 50);
        } catch (e) {
            console.warn('[JavDB 增强] 评论数据获取失败，保持原生样式:', e);
        }
        // 无论成功失败都打标记，避免每次 DOM 变动都发请求
        reviewList.dataset.htReviewsMerged = 'true';
        if (!reviews || reviews.length === 0) return;

        // 重合评论 → 原生评论补全完整用户名 + 精确时间戳（赞/举报按钮原样保留）
        const matched = new Set();
        reviewList.querySelectorAll('dt.review-item:not(.more):not(.ht-review-appended)').forEach(nativeEl => {
            const contentEl = nativeEl.querySelector('.content');
            const nativeContent = normalizeText(contentEl ? contentEl.textContent : '');
            if (!nativeContent) return;
            
            const hitIdx = reviews.findIndex((r, idx) => !matched.has(idx) && normalizeText(r.content) === nativeContent);
            if (hitIdx === -1) return;
            matched.add(hitIdx);
            
            const titleEl = nativeEl.querySelector('.review-title');
            if (!titleEl) return;
            
            // 补全完整用户名
            for (const node of titleEl.childNodes) {
                if (node.nodeType === Node.TEXT_NODE && node.nodeValue.trim()) {
                    node.nodeValue = (reviews[hitIdx].username || '匿名用户') + ' ';
                    break;
                }
            }
            
            // ✅ 修复2：补全原生评论的精确时间戳（YYYY-MM-DD HH:mm:ss）
            const timeEl = nativeEl.querySelector('.time');
            if (timeEl && reviews[hitIdx].created_at) {
                const d = new Date(reviews[hitIdx].created_at);
                if (!isNaN(d)) {
                    timeEl.textContent = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
                }
            }
        });

        // 融合③：网站没有的评论 → 追加到列表末尾（只显示赞的数据）
        reviews.forEach((r, idx) => {
            if (matched.has(idx)) return;
            reviewList.appendChild(buildAppendedReviewItem(r));
        });
    }

    // ==================== 相关清单增强功能 (独立标签版) ====================
    let relatedState = {
        movieId: null,
        page: 1,
        floorIndex: 1,
        loading: false,
        hasMore: true,
        loaded: false,
        loadedIds: new Set()          // 🚀 已加载清单 id，用于去重 / 判定越界重复
    };

    // 请求相关清单数据
    async function fetchRelatedLists(movieId, page = 1, limit = 20) {
        const url = JD_API_HOST + "/api/v1/lists/related?movie_id=" +
            encodeURIComponent(movieId) + "&page=" + page + "&limit=" + limit;
        const response = await requestSignedJdApi(url);
        return response && response.data ? response.data.lists || [] : [];
    }

    // 格式化日期：完整显示 年-月-日 时:分:秒
    function formatFullDateTime(dateStr) {
        if (!dateStr) return '未知';
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return '未知';
        const pad = n => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    }

    // 构建单个清单项的HTML
    function buildRelatedItemHTML(item, index) {
        const name = escapeHtml(item.name || '未命名清单');
        const movieCount = item.movies_count || 0;
        const collectionCount = item.collections_count || 0;
        const viewCount = item.views_count || 0;
        const createdAt = formatFullDateTime(item.created_at);
        const href = `/lists/${encodeURIComponent(item.id)}`;

        return `
        <div class="ht-related-item">
            <div class="ht-related-item-title">
                <span class="ht-related-index">#${index}</span>
                <a href="${href}" target="_blank" rel="noopener noreferrer">${name}</a>
            </div>
            <div class="ht-related-meta">
                <span>视频：${movieCount}</span>
                <span>收藏：${collectionCount}</span>
                <span>查看：${viewCount}</span>
                <span>创建：${createdAt}</span>
            </div>
        </div>`;
    }

    // 加载相关清单数据到独立容器
    
    // ==================== 女优信息加载 ====================
    // 同步 JAV-JHS ActressInfoPlugin：从日本维基百科抓取女优信息
    const JHS_ACTRESS_API_URL = "https://ja.wikipedia.org/wiki/";
    
    async function loadActressInfo() {
        if (!config.loadActressInfo) return;
        if (loadActressInfo._loaded) return;
        if (document.querySelector('.actress-info')) { loadActressInfo._loaded = true; return; }

        const path = window.location.pathname;
        const isStarPage = path.startsWith('/actors/') || !!document.querySelector('.actor-section-name');
        const isDetailPage = path.startsWith('/v/');
        if (!isStarPage && !isDetailPage) return;

        // 本功能专用样式：
        // 详情页上下两排（上排女优名、下排三组标签）；标签采用 JHS 同级尺寸(12px/26px)保证完整放下、清晰可读；
        // contain:inline-size 切断最小宽度向侧栏 flex 列的传导（杜绝右凸）；极窄面板时标签自动换行兜底，信息始终完整可见、无滚动条；
        // 演员页按 JHS 双行字段排布
        if (!loadActressInfo._styled) {
            loadActressInfo._styled = true;
            GM_addStyle(`
                .actress-info.ht-detail-row { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; contain: inline-size; overflow: hidden; }
                .actress-info .ht-name { max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                .actress-info .ht-tag-line { display: flex; flex-wrap: wrap; gap: 6px; max-width: 100%; }
                .actress-info .ht-tag-line .jhs-info-tag { margin: 0; font-size: 12px; height: 26px; line-height: 24px; padding: 0 8px; white-space: nowrap; }
                .ht-star-fields { font-size: 17px; font-weight: normal; margin-top: 5px; }
                .ht-star-fields .ht-star-row { display: flex; flex-wrap: wrap; margin-bottom: 10px; }
                .ht-star-fields .ht-star-row span { white-space: nowrap; }
                .ht-star-fields .ht-f300 { width: 300px; max-width: 100%; }
                .ht-star-fields .ht-f200 { width: 200px; max-width: 100%; }
            `);
        }

        const cacheKey = 'jhs_actress_info_cache_v2';
        const cacheData = (() => {
            try { return JSON.parse(localStorage.getItem(cacheKey)) || {}; }
            catch (e) { return {}; }
        })();
        const saveCache = () => {
            try { localStorage.setItem(cacheKey, JSON.stringify(cacheData)); } catch (e) {}
        };

        // 生日规范化：去掉"（24歳）"这类年龄附注与年月日前后的多余空格
        const cleanBirthday = raw => (raw || '')
            .replace(/[（(]\s*\d+\s*[歳岁]\s*[）)]/g, '')
            .replace(/\s*([年月日])\s*/g, '$1')
            .trim();

        // 三围规范化：统一为 "87 - 59 - 90cm"，保证带单位
        const withCm = raw => {
            let s = (raw || '').replace(/\s*cm\s*/gi, 'cm').trim();
            if (s && !/cm$/i.test(s)) s += 'cm';
            return s;
        };

        // 体重仅在包含实际数值时展示，兼容旧缓存中的“― lb”等无数据占位符。
        const cleanWeight = raw => {
            const value = String(raw || '').trim();
            return /\d+(?:\.\d+)?/u.test(value) ? value : '';
        };

        // 影片详情页：三组标签 ① 生日+年龄 ② 身高+体重 ③ 三围+罩杯（带 cm），下排完整显示
        const buildTags = info => {
            const birthday = cleanBirthday(info.birthday);
            const threeSize = withCm(info.threeSize);
            const weight = cleanWeight(info.weight);
            return [
                [birthday, info.age],
                [info.height, weight],
                [threeSize, info.braSize]
            ]
                .map(group => group.filter(Boolean).join(' '))
                .filter(Boolean)
                .map(text => `<span class="jhs-info-tag">${text}</span>`)
                .join('');
        };

        // 依次尝试名字/别名，命中一个即可（维基百科词条可能只存在于某个名下）
        const fetchFirstHit = async names => {
            for (const name of names) {
                if (!name) continue;
                if (cacheData[name]) return cacheData[name];
                try {
                    const info = await fetchActressInfo(name);
                    if (info) return info;
                } catch (e) {
                    console.warn(`[JavDB增强] 获取 ${name} 信息失败:`, e);
                }
            }
            return null;
        };

        if (isStarPage) {
            // ===== 演员详情页：按 JAV-JHS 截图样式双行显示（出生日期/年龄/身高 + 体重/三围/罩杯），三围带 cm =====
            const nameEl = document.querySelector('.actor-section-name');
            if (!nameEl) return;
            const names = [];
            const pushNames = text => text.split(/[,，]/).forEach(n => {
                n = n.trim();
                if (n && !names.includes(n)) names.push(n);
            });
            pushNames(nameEl.textContent.trim());
            // section-meta 里可能是旧艺名/别名；排除"共xx部影片"这类统计文字
            document.querySelectorAll('.section-meta').forEach(el => {
                const t = el.textContent.trim();
                if (t && !t.includes('影片')) pushNames(t);
            });
            if (!names.length) return;
            loadActressInfo._loaded = true;

            const info = await fetchFirstHit(names);
            if (info) names.forEach(n => { cacheData[n] = info; });
            saveCache();

            const html = info
                ? `<a class="actress-info" href="${info.url}" target="_blank">
                        <div class="ht-star-fields">
                            <div class="ht-star-row">
                                <span class="ht-f300">出生日期: ${cleanBirthday(info.birthday)}</span>
                                <span class="ht-f200">年龄: ${info.age}</span>
                                <span class="ht-f200">身高: ${info.height}</span>
                            </div>
                            <div class="ht-star-row">
                                <span class="ht-f300">体重: ${info.weight}</span>
                                <span class="ht-f200">三围: ${withCm(info.threeSize)}</span>
                                <span class="ht-f200">罩杯: ${info.braSize}</span>
                            </div>
                        </div>
                    </a>`
                : `<div class="actress-info" style="font-size: 14px; font-weight: normal; margin-top: 5px; color: #999;">暂无此演员信息</div>`;
            nameEl.parentElement.insertAdjacentHTML('beforeend', html);
            console.log(`[JavDB增强] 演员页信息加载${info ? '成功' : '失败（暂无信息）'}`);
            return;
        }

        // ===== 影片详情页：在"演員"栏后插入，上排女优名、下排三组标签完整显示 =====
        let nameList = [];

        // 选择器1: .actor-female
        const actors1 = document.querySelectorAll('.actor-female');
        if (actors1.length > 0) {
            nameList = Array.from(actors1).map(el => el.textContent.trim()).filter(n => n);
        }

        // 选择器2: span[onmouseover*="star_"] a
        if (nameList.length === 0) {
            const actors2 = document.querySelectorAll('span[onmouseover*="star_"] a');
            if (actors2.length > 0) {
                nameList = Array.from(actors2).map(el => el.textContent.trim()).filter(n => n);
            }
        }

        // 选择器3: 包含"演員"的 strong 标签附近的链接
        if (nameList.length === 0) {
            const strongs = Array.from(document.querySelectorAll('strong'));
            const actorLabel = strongs.find(el => el.textContent.includes('演員') || el.textContent.includes('演员'));
            if (actorLabel) {
                const parent = actorLabel.closest('.panel-block') || actorLabel.parentElement;
                if (parent) {
                    const links = parent.querySelectorAll('a[href*="/actors/"]');
                    if (links.length > 0) {
                        nameList = Array.from(links).map(el => el.textContent.trim()).filter(n => n);
                    }
                }
            }
        }

        if (nameList.length === 0) {
            console.log("[JavDB增强] 未找到演员列表");
            return;
        }

        loadActressInfo._loaded = true;
        let infoHtml = '';

        for (const name of nameList) {
            if (!name) continue;

            let info = cacheData[name];
            if (!info) {
                try {
                    info = await fetchActressInfo(name);
                    if (info) cacheData[name] = info;
                } catch (e) {
                    console.warn(`[JavDB增强] 获取 ${name} 信息失败:`, e);
                }
            }

            if (info) {
                infoHtml += `
                    <div class="panel-block actress-info ht-detail-row">
                        <strong class="ht-name"><span style="user-select: all">${name}</span>:</strong>
                        <a class="ht-tag-line" href="${info.url}" target="_blank">${buildTags(info)}</a>
                    </div>
                `;
            } else {
                infoHtml += `
                    <div class="panel-block actress-info">
                        <strong style="margin-right: 5px;"><span style="user-select: all">${name}</span>: </strong>
                        <a href="${JHS_ACTRESS_API_URL + encodeURIComponent(name)}" style="margin-left: 5px" target="_blank">暂无此演员信息</a>
                    </div>
                `;
            }
        }

        if (infoHtml) {
            // 在"演員"标签后插入
            const strongs = Array.from(document.querySelectorAll('strong'));
            const actorLabel = strongs.find(el => el.textContent.includes('演員') || el.textContent.includes('演员'));
            if (actorLabel) {
                const parent = actorLabel.closest('.panel-block') || actorLabel.parentElement;
                if (parent) {
                    parent.insertAdjacentHTML('afterend', infoHtml);
                    console.log(`[JavDB增强] 已加载 ${nameList.length} 位演员信息`);
                }
            }
        }

        saveCache();
    }
    async function fetchActressInfo(name) {
        if (!name) return null;
        if (name === "三上悠亞") name = "三上悠亜";

        const normalizeName = value => String(value || "")
            .normalize("NFKC")
            .replace(/[\s_]+/gu, "")
            .toLowerCase();
        const targetName = normalizeName(name);
        const cleanWikiText = element => {
            if (!element) return "";
            const clone = element.cloneNode(true);
            clone.querySelectorAll("style, script, sup.reference, [style]").forEach(node => {
                const style = node.getAttribute("style") || "";
                if (node.matches("style, script, sup.reference") || /display\s*:\s*none/i.test(style)) {
                    node.remove();
                }
            });
            return String(clone.textContent || "")
                .normalize("NFKC")
                .replace(/\[\s*(?:\d+|注\s*\d+)\s*\]/gu, " ")
                .replace(/\s+/gu, " ")
                .trim();
        };
        const fetchWikiPage = async url => {
            const html = await gmHttpGet(url);
            if (typeof html !== "string" || !html.trim()) return null;
            return new DOMParser().parseFromString(html, "text/html");
        };
        const decodeWikiSlug = url => {
            try {
                return decodeURIComponent(new URL(url).pathname.slice("/wiki/".length))
                    .normalize("NFKC");
            } catch (_) {
                return "";
            }
        };
        const stripActressSuffix = value => String(value || "")
            .normalize("NFKC")
            .replace(/[ _]*\(AV女優\)$/u, "")
            .trim();
        const isDisambiguationPage = doc =>
            !!doc.querySelector("#disambigbox, .dmbox, .mw-disambig") ||
            /曖昧さ回避|消歧义/.test((doc.body?.textContent || "").slice(0, 500));

        let url = JHS_ACTRESS_API_URL + encodeURIComponent(name);
        let doc = await fetchWikiPage(url);
        if (!doc) return null;

        // 消歧义页只接受唯一且名称完全匹配的 AV 女優词条，避免误取同名人物。
        if (isDisambiguationPage(doc)) {
            const root = doc.querySelector("#mw-content-text .mw-parser-output, #mw-content-text, #bodyContent, main") || doc.body;
            const candidates = new Set();
            if (root) {
                root.querySelectorAll("a[href]").forEach(anchor => {
                    if (anchor.closest(".navbox, .vertical-navbox, .reflist, .references, .catlinks")) return;
                    const href = anchor.getAttribute("href") || "";
                    if (!href || href.startsWith("#")) return;
                    let candidate;
                    try {
                        candidate = new URL(href, url);
                    } catch (_) {
                        return;
                    }
                    if (candidate.origin !== "https://ja.wikipedia.org" ||
                        !candidate.pathname.startsWith("/wiki/")) return;
                    const slug = decodeWikiSlug(candidate.href);
                    if (!/[ _]*\(AV女優\)$/u.test(slug)) return;
                    if (normalizeName(stripActressSuffix(slug)) !== targetName) return;
                    candidate.hash = "";
                    candidates.add(candidate.href);
                });
            }
            if (candidates.size !== 1) return null;
            url = Array.from(candidates)[0];
            doc = await fetchWikiPage(url);
            if (!doc || isDisambiguationPage(doc)) return null;
        }

        const rows = [];
        doc.querySelectorAll("table tr").forEach(row => {
            const th = row.querySelector(":scope > th") || row.querySelector("th");
            const td = row.querySelector(":scope > td") || row.querySelector("td");
            if (!th || !td) return;
            const label = cleanWikiText(th);
            const linkTitle = th.querySelector("a[title]")?.getAttribute("title") || "";
            const value = cleanWikiText(td);
            if (label || linkTitle) rows.push({ label: label + " " + linkTitle, value });
        });

        const slugName = stripActressSuffix(decodeWikiSlug(url));
        const headingName = stripActressSuffix(cleanWikiText(doc.querySelector("#firstHeading")));
        const aliases = rows
            .filter(row => /別名|芸名|旧名|旧芸名|愛称|本名/u.test(row.label))
            .flatMap(row => row.value.split(/[,，、/／;；\n]+/u))
            .map(value => value.trim())
            .filter(Boolean);
        const nameMatches = normalizeName(slugName) === targetName ||
            normalizeName(headingName) === targetName ||
            aliases.some(alias => normalizeName(alias) === targetName);
        const categories = Array.from(doc.querySelectorAll("#mw-normal-catlinks a"))
            .map(cleanWikiText);
        const isActressPage = /[ _]*\(AV女優\)$/u.test(decodeWikiSlug(url)) ||
            categories.some(category => /のAV女優$/u.test(category)) ||
            (nameMatches && !!doc.querySelector("table.infobox"));
        if (!nameMatches || !isActressPage) return null;

        let birthday = "";
        let age = "";
        let height = "";
        let weight = "";
        let threeSize = "";
        let braSize = "";
        let deceased = false;
        let ageFromBirthday = null;

        const isMissing = value =>
            !value || /^(?:[―\-—]+|不明|非公開|非公表|未公表|未公開|未知|暂无|暫無)$/u.test(value.trim());

        for (const row of rows) {
            const label = row.label;
            const value = row.value;
            if (!value) continue;

            if (/没年月日|死去|死亡日|命日/u.test(label)) {
                deceased = true;
                continue;
            }
            if (!birthday && (/誕生日|生年月日/u.test(label) || /誕生日/.test(label))) {
                birthday = value
                    .replace(/[（(]\s*(?:現在\s*)?\d{1,3}\s*[歳岁]\s*[)）]/gu, "")
                    .trim();
                if (/歳\s*没|岁\s*没|享年/u.test(value)) deceased = true;
                const inlineAge = value.match(/[（(]\s*(?:現在\s*)?(\d{1,3})\s*[歳岁]\s*[)）]/u);
                if (inlineAge && !deceased) {
                    const parsed = Number.parseInt(inlineAge[1], 10);
                    if (parsed >= 15 && parsed <= 99) ageFromBirthday = parsed;
                }
                continue;
            }
            if (!age && label.includes("現年齢")) {
                const match = value.match(/(\d{1,3})/u);
                if (match) {
                    const parsed = Number.parseInt(match[1], 10);
                    if (parsed >= 15 && parsed <= 99) age = parsed + "岁";
                }
                continue;
            }
            if (!height && (label.includes("身長") || /身長/.test(label))) {
                const matches = Array.from(value.matchAll(/(\d+(?:\.\d+)?)\s*cm\b/giu));
                if (matches.length) height = matches[matches.length - 1][1] + "cm";
                continue;
            }
            if (!weight && label.includes("体重")) {
                const parts = value.split("/").map(part => part.trim()).filter(Boolean);
                const current = parts.slice().reverse().find(part => /\d+(?:\.\d+)?\s*kg\b/iu.test(part)) ||
                    parts[parts.length - 1] || "";
                // 只接受包含实际数值的体重；“― lb”等仅有单位/占位符的内容视为缺失。
                if (!isMissing(current) && /\d+(?:\.\d+)?/u.test(current)) {
                    weight = /\bkg\b/iu.test(current) ? current.replace(/\s*kg\b/iu, " kg") : current;
                }
                continue;
            }
            if (!threeSize && label.includes("スリーサイズ")) {
                const normalized = value.replace(/\s*cm\b/giu, "").trim();
                if (!isMissing(normalized)) threeSize = normalized;
                continue;
            }
            if (!braSize && /ブラサイズ|カップサイズ|(?:^|\s)カップ(?:\s|$)/u.test(label)) {
                if (!isMissing(value)) braSize = value;
            }
        }

        if (!age && !deceased) {
            if (ageFromBirthday !== null) {
                age = ageFromBirthday + "岁";
            } else {
                const birthMatch = birthday.match(/(\d{4})\s*[年\-/.]\s*(\d{1,2})\s*[月\-/.]\s*(\d{1,2})\s*日?/u);
                if (birthMatch) {
                    const year = Number(birthMatch[1]);
                    const month = Number(birthMatch[2]);
                    const day = Number(birthMatch[3]);
                    const date = new Date(year, month - 1, day);
                    if (date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day) {
                        const now = new Date();
                        let years = now.getFullYear() - year;
                        if (now.getMonth() + 1 < month ||
                            (now.getMonth() + 1 === month && now.getDate() < day)) years--;
                        if (years >= 15 && years <= 99) age = years + "岁";
                    }
                }
            }
        }

        if (!braSize && threeSize) {
            const cupMatch = threeSize.match(/(?:^|\s)([A-O]\+?)\s*(?:カップ|cup)\b/iu);
            if (cupMatch) braSize = cupMatch[1].toUpperCase();
        }

        return birthday || age || height || weight || threeSize || braSize
            ? { birthday, age, height, weight, threeSize, braSize, url }
            : null;
    }

    async function loadRelatedData(container, append = false) {
        if (relatedState.loading) return;
        if (append && !relatedState.hasMore) return;     // 仅"加载更多"时拦截，首屏始终放行

        relatedState.loading = true;
        const targetPage = append ? relatedState.page + 1 : 1;   // 页码内聚计算，失败不跳页

        if (!append) {
            container.innerHTML = '<div class="ht-related-loading">正在加载相关清单...</div>';
            relatedState.loadedIds = new Set();          // 首屏重置去重集合
            relatedState.floorIndex = 1;
            relatedState.page = 1;
            relatedState.hasMore = true;
        } else {
            const loadMoreBtn = container.querySelector('.ht-related-load-more');
            if (loadMoreBtn) {
                loadMoreBtn.textContent = '加载中...';
                loadMoreBtn.disabled = true;
            }
        }

        try {
            const lists = await fetchRelatedLists(relatedState.movieId, targetPage, 20);
            if (!append) container.innerHTML = '';

            // 首屏空结果
            if (lists.length === 0 && targetPage === 1) {
                container.innerHTML = '<div class="ht-related-empty">暂无相关清单</div>';
                relatedState.hasMore = false;
                relatedState.loaded = true;
                return;
            }

            // 🚀 渲染：按 id 去重，跳过重复条目；统一插在按钮之前，保证按钮恒在末尾
            let added = 0;
            const anchor = container.querySelector('.ht-related-load-more');
            lists.forEach(item => {
                const id = String(item.id ?? '');
                if (id && relatedState.loadedIds.has(id)) return;   // 越界回吐的旧数据 → 丢弃
                if (id) relatedState.loadedIds.add(id);
                const html = buildRelatedItemHTML(item, relatedState.floorIndex);
                relatedState.floorIndex++;
                added++;
                if (anchor) anchor.insertAdjacentHTML('beforebegin', html);
                else container.insertAdjacentHTML('beforeend', html);
            });

            relatedState.page = targetPage;               // 请求成功才推进页码
            relatedState.loaded = true;

            // 🚀 终止判定：不满一页 或 本页全是重复 → 没有更多，移除按钮
            if (lists.length < 20 || added === 0) {
                relatedState.hasMore = false;
                const btn = container.querySelector('.ht-related-load-more');
                if (btn) btn.remove();
                if (!container.querySelector('.ht-related-end')) {
                    container.insertAdjacentHTML('beforeend',
                        '<div class="ht-related-empty ht-related-end">已加载全部清单</div>');
                }
            } else {
                const btn = container.querySelector('.ht-related-load-more');
                if (btn) {
                    btn.textContent = '加载更多清单';
                    btn.disabled = false;
                } else {
                    const nb = document.createElement('button');
                    nb.className = 'ht-related-load-more';
                    nb.textContent = '加载更多清单';
                    nb.addEventListener('click', () => loadRelatedData(container, true));  // 不再外部 page++
                    container.appendChild(nb);
                }
            }
        } catch (e) {
            console.warn('[JavDB 增强] 相关清单加载失败:', e);
            if (!append) {
                container.innerHTML = '<div class="ht-related-empty">加载失败，点击重试</div>';
                const retry = container.querySelector('.ht-related-empty');
                retry.style.cursor = 'pointer';
                retry.addEventListener('click', () => loadRelatedData(container, false));
            } else {
                const btn = container.querySelector('.ht-related-load-more');
                if (btn) {
                    btn.textContent = '加载失败，点击重试';
                    btn.disabled = false;
                }
            }
        } finally {
            relatedState.loading = false;
        }
    }

    // 🚀 核心主函数：在旁边创建一个全新的 Tab 和容器，彻底绕过原生 VIP 限制
    function initRelatedEnhancement() {
        if (!config.loadRelated) return;
        if (!window.location.pathname.startsWith('/v/')) return;

        const movieId = (window.location.pathname.match(/^\/v\/([a-zA-Z0-9]+)/) || [])[1];
        if (!movieId) return;

        // 防止重复初始化
        if (document.getElementById('ht-related-custom-tab')) return;

        // 1. 找到原生 Tab 列表 (通常在 .tabs ul)
        const tabList = document.querySelector('.tabs ul, [data-controller="movie-tab"] .tabs ul');
        if (!tabList) return;

        // 2. 创建我们的新 Tab (另起炉灶)
        const customLi = document.createElement('li');
        customLi.id = 'ht-related-custom-tab';
        customLi.className = 'ht-related-tab-li';
        customLi.innerHTML = `<a>📋 相关清单</a>`;
        tabList.appendChild(customLi);

        // 3. 创建独立的内容容器
        const tabContainer = tabList.closest('.tabs');
        const contentPanel = document.createElement('div');
        contentPanel.id = 'ht-related-content-panel';
        contentPanel.className = 'ht-related-content-panel';
        contentPanel.style.display = 'none';
        
        // 插入位置：tabs 容器之后
        if (tabContainer && tabContainer.parentNode) {
            tabContainer.parentNode.insertBefore(contentPanel, tabContainer.nextSibling);
        } else {
            document.body.appendChild(contentPanel); // 兜底
        }

        // 4. 初始化状态
        relatedState.movieId = movieId;
        relatedState.page = 1;
        relatedState.floorIndex = 1;
        relatedState.loading = false;
        relatedState.hasMore = true;
        relatedState.loaded = false;
        relatedState.loadedIds = new Set();      // 🚀 切换/刷新影片时清空去重集合

        // 辅助函数：显示我们的面板，隐藏原生面板
        function showRelatedPanel() {
            // 切换 Tab 激活状态
            tabList.querySelectorAll('li').forEach(li => li.classList.remove('is-active'));
            customLi.classList.add('is-active');

            // 隐藏原生内容 (短评、磁链等)
            document.querySelectorAll('#reviews, #magnets-content, [data-movie-tab-target="reviews"], [data-movie-tab-target="magnets"]').forEach(el => {
                el.style.display = 'none';
            });
            
            // 显示我们的面板
            contentPanel.style.display = 'block';

            // 加载数据
            if (!relatedState.loaded && !relatedState.loading) {
                loadRelatedData(contentPanel);
            }
        }

        // 辅助函数：隐藏我们的面板 (当用户点击其他原生 Tab 时)
        function hideRelatedPanel() {
            customLi.classList.remove('is-active');
            contentPanel.style.display = 'none';
            
            // 🚀 修复：恢复被我们隐藏的原生元素，让原生 Tab 切换逻辑正常工作
            // 只恢复 display 属性，不改变其他样式
            document.querySelectorAll('#reviews, #magnets-content, [data-movie-tab-target="reviews"], [data-movie-tab-target="magnets"]').forEach(el => {
                // 清除我们设置的 inline style，让原生 CSS 重新接管
                if (el.style.display === 'none') {
                    el.style.display = '';
                }
            });
        }

        // 5. 绑定点击事件
        customLi.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            showRelatedPanel();
        });

        // 6. 监听整个 Tab 区域的点击，如果点击的不是我们的 Tab，就隐藏我们的面板
        // 使用捕获阶段，确保在 JavDB 原生逻辑执行时，我们也能同步重置 UI
        document.addEventListener('click', (e) => {
            const target = e.target.closest('.tabs li');
            if (target && target !== customLi) {
                // 用户点击了原生 Tab (如短评、磁链)
                hideRelatedPanel();
            }
        }, true);
    }

    // ==================== 设置面板 ====================
    // 设置面板的CSS样式，支持暗色模式适配
    GM_addStyle(`
        .javdb-settings-panel {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: white;
            border-radius: 12px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.3);
            z-index: 10000;
            width: 500px;
            max-height: 80vh;
            overflow-y: auto;
            display: none;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
        }  
  
        .javdb-settings-panel.active {    
            display: block;    
        }    
  
        .javdb-settings-header {    
            padding: 20px;    
            border-bottom: 1px solid #e0e0e0;    
            display: flex;    
            justify-content: space-between;    
            align-items: center;    
        }    
  
        .javdb-settings-header h2 {    
            margin: 0;    
            font-size: 18px;    
            color: #333;    
        }    
  
        .javdb-settings-close {    
            background: none;    
            border: none;    
            font-size: 24px;    
            cursor: pointer;    
            color: #999;    
            padding: 0;    
            width: 30px;    
            height: 30px;    
            line-height: 30px;    
            text-align: center;    
        }    
  
        .javdb-settings-close:hover {    
            color: #333;    
        }    
  
        .javdb-settings-body {    
            padding: 20px;    
        }    
  
        .javdb-setting-item {
            padding: 12px 0;
            border-bottom: 1px solid #f0f0f0;
        }

        .javdb-setting-item:last-child {
            border-bottom: none;
        }

        /* 标题与开关同一行，垂直居中对齐，与描述行数彻底解耦 */
        .javdb-setting-head {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
        }

        .javdb-setting-label {
            font-size: 14px;
            color: #333;
            flex: 1;
            min-width: 0;
        }

        .javdb-setting-desc {
            font-size: 12px;
            color: #999;
            margin-top: 6px;
            line-height: 1.5;
        }
  
        .javdb-toggle {    
            position: relative;    
            width: 44px;    
            height: 24px;    
            background: #ccc;    
            border-radius: 12px;    
            cursor: pointer;    
            transition: background 0.3s;    
        }    
  
        .javdb-toggle.active {    
            background: #3273dc;    
        }    
  
        .javdb-toggle::after {    
            content: '';    
            position: absolute;    
            top: 2px;    
            left: 2px;    
            width: 20px;    
            height: 20px;    
            background: white;    
            border-radius: 50%;    
            transition: transform 0.3s;    
        }    
  
        .javdb-toggle.active::after {    
            transform: translateX(20px);    
        }    
  
        .javdb-settings-footer {    
            padding: 15px 20px;    
            border-top: 1px solid #e0e0e0;    
            display: flex;    
            justify-content: flex-end;    
            gap: 10px;    
        }    
  
        .javdb-btn {    
            padding: 8px 16px;    
            border-radius: 6px;    
            border: 1px solid #ddd;    
            background: white;    
            cursor: pointer;    
            font-size: 14px;    
            transition: all 0.2s;    
        }    
  
        .javdb-btn:hover {    
            background: #f5f5f5;    
        }    
  
        .javdb-btn-primary {    
            background: #3273dc;    
            color: white;    
            border-color: #3273dc;    
        }    
  
        .javdb-btn-primary:hover {    
            background: #2366d1;    
        }    
  
        .javdb-settings-trigger {    
            position: fixed;    
            right: 20px;    
            top: 80px;    
            background: #3273dc;    
            color: white;    
            border: none;    
            border-radius: 6px;    
            padding: 10px 15px;    
            font-size: 14px;    
            cursor: pointer;    
            z-index: 9998;    
            box-shadow: 0 2px 8px rgba(0,0,0,0.2);    
            transition: all 0.3s;    
        }    
  
        .javdb-settings-trigger:hover {    
            background: #2366d1;    
            transform: translateY(-2px);    
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);    
        }    
  
        .javdb-settings-overlay {    
            position: fixed;    
            top: 0;    
            left: 0;    
            right: 0;    
            bottom: 0;    
            background: rgba(0,0,0,0.5);    
            z-index: 9999;    
            display: none;    
        }    
  
        .javdb-settings-overlay.active {    
            display: block;    
        }    

        /* 禁用态的toggle开关（灰色不可点击，不改变实际状态） */
        .javdb-toggle.disabled {
            background: #e0e0e0 !important;
            cursor: not-allowed !important;
            opacity: 0.6;
        }

        .javdb-toggle.disabled::after {
            transform: translateX(0) !important;
            background: #bbb !important;
        }

        .javdb-setting-item.is-disabled .javdb-setting-label,
        .javdb-setting-item.is-disabled .javdb-setting-desc {
            color: #bbb !important;
        }

        /* 暗色模式 */    
        html[data-theme="dark"] .javdb-settings-panel {    
            background: #1e1e1e;    
        }    
  
        html[data-theme="dark"] .javdb-settings-header {    
            border-bottom-color: #333;    
        }    
  
        html[data-theme="dark"] .javdb-settings-header h2 {    
            color: #ddd;    
        }    
  
        html[data-theme="dark"] .javdb-setting-item {    
            border-bottom-color: #2a2a2a;    
        }    
  
        html[data-theme="dark"] .javdb-setting-label {    
            color: #ddd;    
        }    
  
        html[data-theme="dark"] .javdb-setting-desc {    
            color: #888;    
        }    
  
        html[data-theme="dark"] .javdb-settings-footer {    
            border-top-color: #333;    
        }    
  
        html[data-theme="dark"] .javdb-btn {    
            background: #2a2a2a;    
            border-color: #444;    
            color: #ddd;    
        }    
  
        html[data-theme="dark"] .javdb-btn:hover {    
            background: #333;    
        }    
  
        html[data-theme="dark"] .javdb-btn-primary {    
            background: #00bfa5;    
            color: #000;    
            border-color: #00bfa5;    
        }    
  
        html[data-theme="dark"] .javdb-btn-primary:hover {    
            background: #00d1b2;    
        }    
  
        html[data-theme="dark"] .javdb-settings-trigger {    
            background: #00bfa5;    
            color: #000;    
        }    
  
        html[data-theme="dark"] .javdb-settings-trigger:hover {    
            background: #00d1b2;    
        }
        
        html[data-theme="dark"] .javdb-toggle.disabled {
            background: #3a3a3a !important;
        }

        html[data-theme="dark"] .javdb-toggle.disabled::after {
            background: #555 !important;
        }

        html[data-theme="dark"] .javdb-setting-item.is-disabled .javdb-setting-label,
        html[data-theme="dark"] .javdb-setting-item.is-disabled .javdb-setting-desc {
            color: #555 !important;
        }

        /* 链接域名重写：当前获取域名展示框 + 自定义域名输入框 */
        .javdb-detected-domain {
            margin-top: 6px; padding: 8px 12px; border: 1px dashed #bbb; border-radius: 6px;
            font-size: 14px; font-family: Consolas, Menlo, monospace; word-break: break-all; color: #333;
        }
        html[data-theme="dark"] .javdb-detected-domain { background: #2a2a2a; border-color: #555; color: #ddd; }
        .javdb-domain-input {
            width: 100%; margin-top: 6px; box-sizing: border-box; padding: 8px 12px;
            border: 1px solid #ddd; border-radius: 6px; font-size: 14px; outline: none;
        }
        html[data-theme="dark"] .javdb-domain-input { background: #2a2a2a; border-color: #444; color: #ddd; }
        /* 链接域名重写子区块：内嵌于其开关项下方，仅开关开启时显示 */
        .javdb-domain-sub {
            margin: 10px 0 2px 0; padding: 10px 12px;
            border-left: 3px solid #00bfa5; border-radius: 0 8px 8px 0;
            background: rgba(0, 191, 165, 0.05);
        }
        html[data-theme="dark"] .javdb-domain-sub { background: rgba(0, 191, 165, 0.08); }
        
        /* 云备份管理弹窗样式 */
        .javdb-wd-manager-panel {
            position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
            background: white; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.3);
            z-index: 10001; width: 600px; max-height: 80vh; display: none; flex-direction: column;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
        }
        .javdb-wd-manager-panel.active { display: flex; }
        .wd-loading, .wd-empty { text-align: center; padding: 30px; color: #999; }
        .wd-file-list { max-height: 60vh !important; }
        
        /* 暗色模式适配 */
        html[data-theme="dark"] .javdb-wd-manager-panel { background: #1e1e1e; }
        html[data-theme="dark"] .javdb-wd-manager-panel .javdb-settings-header { border-bottom-color: #333; }
        html[data-theme="dark"] .javdb-wd-manager-panel h2 { color: #ddd; }

        /* 女优信息样式 */
        .jhs-actress-info { margin-top: 10px; padding: 10px; background: #f9f9f9; border-radius: 4px; }
        .jhs-actress-info-row { display: flex; flex-wrap: wrap; gap: 15px; margin-bottom: 8px; }
        .jhs-actress-info-item { font-size: 13px; color: #666; }
        .jhs-actress-info-item strong { color: #333; }
        .jhs-info-tag { background-color: #ecf5ff; display: inline-block; height: 28px; padding: 0 8px; line-height: 28px; font-size: 12px; color: #409eff; border: 1px solid #d9ecff; border-radius: 4px; box-sizing: border-box; white-space: nowrap; }
        .actress-info .jhs-info-tag { margin: 2px 4px 2px 0; }
        html[data-theme="dark"] .jhs-actress-info { background: #2a2a2a; }
        html[data-theme="dark"] .jhs-actress-info-item { color: #aaa; }
        html[data-theme="dark"] .jhs-actress-info-item strong { color: #ddd; }

    `);  
  
    // ==================== 即时控制面板辅助 ====================
    const PURIFY_ORIGINAL_DISPLAY_ATTR = 'data-javdb-purify-original-display';
    let instantTranslationGeneration = 0;
    const instantTranslatedElements = new Set();
    const instantTranslatedStates = new WeakMap();

    function isPurifyFeatureEnabled(key) {
        return config.purifyPage !== false && !!config[key];
    }

    function setInstantTranslatedAttribute(el, attribute, currentValue) {
        if (!el) return;
        let state = instantTranslatedStates.get(el);
        if (!state) {
            state = new Map();
            instantTranslatedStates.set(el, state);
        }
        let record = state.get(attribute);
        if (!record || currentValue !== record.output) {
            record = { original: currentValue, output: currentValue };
        }
        const translated = replaceWithMapping(record.original || '', translations);
        record.output = translated;
        state.set(attribute, record);
        instantTranslatedElements.add(el);
        if (translated !== currentValue) el.setAttribute(attribute, translated);
    }

    function setInstantTranslatedText(el, currentValue, translatedValue) {
        if (!el) return;
        let state = instantTranslatedStates.get(el);
        if (!state) {
            state = new Map();
            instantTranslatedStates.set(el, state);
        }
        let record = state.get('$text');
        if (!record || currentValue !== record.output) {
            record = { original: currentValue, output: currentValue };
        }
        record.output = translatedValue;
        state.set('$text', record);
        instantTranslatedElements.add(el);
        if (translatedValue !== currentValue) el.textContent = translatedValue;
    }

    function restoreInstantTranslatedAttributes() {
        instantTranslatedElements.forEach(el => {
            const state = instantTranslatedStates.get(el);
            if (!state) return;
            state.forEach((record, attribute) => {
                const current = attribute === '$text' ? el.textContent : el.getAttribute(attribute);
                if (current !== record.output) return;
                if (attribute === '$text') {
                    el.textContent = record.original == null ? '' : record.original;
                } else if (record.original == null) {
                    el.removeAttribute(attribute);
                } else {
                    el.setAttribute(attribute, record.original);
                }
            });
            state.clear();
        });
        instantTranslatedElements.clear();
    }

    function setPurifyElementsHidden(selector, hidden) {
        const targets = hidden
            ? document.querySelectorAll(selector)
            : document.querySelectorAll('[' + PURIFY_ORIGINAL_DISPLAY_ATTR + ']');
        targets.forEach(el => {
            if (hidden && el.matches(selector)) {
                if (!el.hasAttribute(PURIFY_ORIGINAL_DISPLAY_ATTR)) {
                    const original = [
                        el.style.getPropertyValue('display'),
                        el.style.getPropertyPriority('display')
                    ];
                    el.setAttribute(PURIFY_ORIGINAL_DISPLAY_ATTR, JSON.stringify(original));
                }
                el.style.setProperty('display', 'none', 'important');
            } else if (!hidden && el.matches(selector) && el.hasAttribute(PURIFY_ORIGINAL_DISPLAY_ATTR)) {
                let original = ['', ''];
                try { original = JSON.parse(el.getAttribute(PURIFY_ORIGINAL_DISPLAY_ATTR)); } catch (e) {}
                el.removeAttribute(PURIFY_ORIGINAL_DISPLAY_ATTR);
                el.style.removeProperty('display');
                if (original[0]) el.style.setProperty('display', original[0], original[1] || '');
            }
        });
    }

    let instantPurifyStyle = null;

    function applyInstantPurifyCss() {
        const styles = [];

        // 立即通过 CSS 隐藏应用推广横幅（彻底隐藏），防止刷新时短暂显示；同时自动点击其关闭按钮，让网站写入 30 天免打扰 cookie(hide_app_banner_v2)
        if (config.hideBanner) {
            styles.push("aside.app-banner, nav.app-desktop-banner { display: none !important; }");
        }

        // 立即通过 CSS 隐藏年龄验证弹窗（透明化、禁止用户交互），防止新开标签页时短暂显示
        if (config.autoClickAge) {
            styles.push("div.modal.is-active.over18-modal { opacity: 0 !important; pointer-events: none !important; }");
        }

        // 立即通过 CSS 隐藏会员专属控件相关清单、可播放、中字可播放（彻底隐藏），防止刷新时短暂显示
        if (isPurifyFeatureEnabled('hideVipItems')) {
            styles.push([
                'li[data-movie-tab-target="listTab"] { display: none !important; }',
                'li > a[href*="?f=playable"] { display: none !important; }',
                'a.button.is-small[href*="vft=4"][href*="vst=3"] { display: none !important; }',
                'a.button.is-small[href*="vft=5"][href*="vst=3"] { display: none !important; }',
                '/* LTX 破解属 VIP 功能，一并隐藏 */',
                'a.button.is-small[href*="vft=7"][href*="vst=3"] { display: none !important; }',
                'a.button.is-small[href*="vft=6"]:not([href*="vst"]) { display: none !important; }'
            ].join('\n'));
        }

        // 当「评论与磁链增强」开启时，隐藏“更多短评需VIP或App查看”控件；开启会员控件净化时也一并隐藏
        if (config.loadReviews || isPurifyFeatureEnabled('hideVipItems')) {
            styles.push('dt.review-item.more.has-text-link { display: none !important; }');
        }

        // 立即通过 CSS 隐藏页脚导航栏（彻底隐藏），防止刷新时短暂显示
        if (isPurifyFeatureEnabled('hideFooter')) {
            styles.push('nav#footer.navbar { display: none !important; }');
        }

        // 立即通过 CSS 隐藏右下角悬浮按钮"磁链下载"、"TOP"（彻底隐藏），防止刷新时短暂显示
        if (isPurifyFeatureEnabled('hideFloatButtons')) {
            styles.push('div.float-buttons { display: none !important; }');
        }

        // 立即通过 CSS 隐藏支付记录链接（彻底隐藏），防止刷新时短暂显示
        if (isPurifyFeatureEnabled('hidePaymentLog')) {
            styles.push('a[href="/users/transaction_logs"] { display: none !important; }');
        }

        // 立即通过 CSS 隐藏成为VIP及其前缀逗号和空格（彻底隐藏），防止刷新时短暂显示
        if (isPurifyFeatureEnabled('hideVipLink')) {
            styles.push('a[href="/plans"]{display:none!important}');
        }

        // 立即通过 CSS 隐藏顶部"反馈"入口（彻底隐藏），防止刷新时短暂显示
        if (isPurifyFeatureEnabled('hideFeedback')) {
            styles.push('a[href="/feedbacks/new"] { display: none !important; }');
        }

        // 立即通过 CSS 隐藏顶部"ThePornDude"入口（彻底隐藏），防止刷新时短暂显示
        if (isPurifyFeatureEnabled('hideTheporndude')) {
            styles.push('a[href="https://theporndude.com/zh"] { display: none !important; }');
        }

        // 立即通过 CSS 隐藏顶部"AI色色女友💋"入口（彻底隐藏），防止刷新时短暂显示
        if (isPurifyFeatureEnabled('hideAISexyGirlfriend')) {
            document.querySelectorAll('a.navbar-item').forEach(a => {
                if ((a.textContent || '').includes('AI色色女友')) {
                    a.setAttribute('data-javdb-purify-ai-link', 'true');
                } else if (a.hasAttribute('data-javdb-purify-ai-link')) {
                    a.removeAttribute('data-javdb-purify-ai-link');
                }
            });
        } else {
            document.querySelectorAll('a.navbar-item[data-javdb-purify-ai-link]').forEach(a => {
                a.removeAttribute('data-javdb-purify-ai-link');
            });
        }
        styles.push('[data-javdb-purify-ai-link="true"] { display: none !important; }');

        // 立即通过 CSS 隐藏顶部全局条和磁链页顶部功能区（彻底隐藏），防止刷新时短暂显示
        if (isPurifyFeatureEnabled('hideTopNavExtras')) {
            styles.push([
                '/* 顶部全局条：域名、App、公告 */',
                'nav.sub-header { display: none !important; }',
                '/* 磁链页顶部功能区：官方App/加入TG频道推广按钮 */',
                'div.top-meta { display: none !important; }'
            ].join('\n'));
        }

        // 立即通过 CSS 隐藏搜索栏下方的热搜关键词区域（彻底隐藏），防止刷新时短暂显示
        if (isPurifyFeatureEnabled('hideSearchKeywords')) {
            styles.push('div.search-recent-keywords { display: none !important; }');
        }

        // 立即通过 CSS 隐藏提交磁链控件（彻底隐藏），防止刷新时短暂显示
        if (isPurifyFeatureEnabled('hideMagnetSubmit')) {
            styles.push([
                'div.submit-magnet { display: none !important; }',
                'button[data-target="modal-submit-magnet"] { display: none !important; }',
                'a.navbar-item[href="/users/magnet_submissions"] { display: none !important; }'
            ].join('\n'));
        }

        const css = styles.join('\n');
        if (!instantPurifyStyle) {
            instantPurifyStyle = document.createElement('style');
            instantPurifyStyle.id = 'javdb-instant-purify-css';
        }
        if (instantPurifyStyle.textContent !== css) instantPurifyStyle.textContent = css;
        const host = document.head || document.documentElement;
        if (host && instantPurifyStyle.parentNode !== host) host.appendChild(instantPurifyStyle);
    }

    function applyInstantPurifySettings() {
        applyInstantPurifyCss();
        setPurifyElementsHidden(
            'nav.sub-header, div.top-meta',
            isPurifyFeatureEnabled('hideTopNavExtras')
        );
        setPurifyElementsHidden(
            'div.search-recent-keywords',
            isPurifyFeatureEnabled('hideSearchKeywords')
        );
        setPurifyElementsHidden(
            'button[data-target="modal-submit-magnet"]',
            isPurifyFeatureEnabled('hideMagnetSubmit')
        );
        setPurifyElementsHidden(
            'a[href="/plans"]',
            isPurifyFeatureEnabled('hideVipLink')
        );

        setupVipLinkObserver();
    }

    function restoreInstantTranslations() {
        const restoreTextNodes = node => {
            if (!node) return;
            if (node.nodeType === Node.TEXT_NODE) {
                if (node.__javdbTranslationOriginal !== undefined &&
                    node.nodeValue === node.__javdbTranslationOutput) {
                    node.nodeValue = node.__javdbTranslationOriginal;
                }
                delete node.__javdbTranslationOriginal;
                delete node.__javdbTranslationOutput;
                return;
            }
            Array.from(node.childNodes || []).forEach(restoreTextNodes);
        };
        restoreTextNodes(document.body);
        restoreInstantTranslatedAttributes();

        document.querySelectorAll('.ms-title-wrapper, .ms-info-wrapper').forEach(wrapper => {
            const original = wrapper.previousElementSibling;
            if (original && original.style && original.style.display === 'none') {
                original.style.display = '';
            }
            wrapper.remove();
        });

        document.querySelectorAll('.ms-translated-text[data-ms-original-text]').forEach(span => {
            span.replaceWith(document.createTextNode(span.dataset.msOriginalText || ''));
        });

        // 清理本轮翻译标记，重新开启汉化时允许再次排队。
        document.querySelectorAll('[data-ms-translated], [data-ms-protected], [data-javdb-ms-status], [data-javdb-ms-done]').forEach(el => {
            el.removeAttribute('data-ms-translated');
            el.removeAttribute('data-ms-protected');
            el.removeAttribute('data-javdb-ms-done');
            setMsTranslationStatus(el, null);
        });
    }

    // 创建设置面板
    function createSettingsPanel() {
        const overlay = document.createElement('div');
        overlay.className = 'javdb-settings-overlay';  
  
        const panel = document.createElement('div');    
        panel.className = 'javdb-settings-panel';    
  
        const settingsConfig = [        
            { key: 'autoClickAge', label: '自动关闭年龄验证', desc: '自动点击"是,我已满18岁"按钮' },                        
            { key: 'hideBanner', label: '自动关闭应用推广横幅', desc: '自动点击底部APP下载推广横幅的关闭按钮' },
            { key: 'loadActressInfo', label: '加载女优信息', desc: '在详情页显示女优的生日、年龄、身高、体重、三围等信息（来源：日本维基百科）' },
            { key: 'copyButtons', label: '添加复制按钮', desc: '为标题、系列等添加复制按钮' },
            { key: 'fixVipCover', label: '修复会员封面', desc: '将会员专属封面恢复为普通封面' },    
            { key: 'showOriginTitle', label: '自动显示原标题', desc: '自动显示影片原标题' },    
            { key: 'paginationJump', label: '分页样式优化', desc: '为分页样式优化并添加跳转到指定页码功能' },    
            { key: 'beautifySearchBar', label: '搜索栏美化', desc: '毛玻璃质感搜索栏，独立圆角与主题自适应' },
            { key: 'openNewTab', label: '新窗口打开链接', desc: '影片/演员等链接及"搜索"在新窗口打开；底部分页保持当前页跳转，防标签页爆炸' },
            { key: 'linkRewrite', label: '链接域名重写', desc: '在 javdb.com 页面将链接重写为顶部域名栏获取的最新域名（开启后可在下方自定义域名，自定义优先）' },    
            { key: 'retryButton', label: '显示重试按钮', desc: '显示手动重新翻译按钮（依赖「简体中文翻译」开关）' },
            { key: 'autoReload503', label: '503自动重载', desc: '检测到"503 Service Temporarily Unavailable"错误页时自动重载重试（限次防死循环）' },
            { key: 'downloadMark', label: '已下载标记', desc: '列表页封面添加✓标记按钮，并提供已下载列表（查看/添加/编辑/删除）' },
            { key: 'loadReviews', label: '评论与磁链增强', desc: '补全原生短评用户名&具体发表时间、补充更多短评，并对磁链列表进行卡片化排版美化' },
            { key: 'loadRelated', label: '相关清单增强', desc: '在短评旁创建独立"相关清单"标签，通过API加载清单列表，支持分页加载' },
            { key: 'dialogOpenDetail', label: '弹窗方式打开页面', desc: '仅点击列表页「封面图片」时以居中弹窗(iframe)打开详情页；点击标题/日期等其他位置不受干预，Ctrl/⌘+点击仍在新标签页打开' },
            { key: 'hoverBigImg', label: '悬浮大图', desc: '鼠标悬停封面（影片列表/资讯卡片）时，浮动显示高清大图预览' },
            { key: 'enableLoadScreenShot', label: '加载长缩略图', desc: '影片详情页预览区首位插入 javstore 长缩略图，失败可重试' },
            { key: 'enableLoadPreviewVideo', label: '更高画质预览视频', desc: '解析 DMM/FANZA 预告片源替换详情页原生低画质预览视频，并提供画质切换按钮（DMM域名需可访问日本IP）' },
            { key: 'enableScreenSvg', label: '封面快捷按钮：长缩略图', desc: '列表页封面右下角添加按钮，点击全屏查看该番号长缩略图' },
            { key: 'enableVideoSvg', label: '封面快捷按钮：播放预览视频', desc: '列表页封面右下角添加按钮，点击就地播放 DMM 高画质预告片，再点切回封面' },
        ];    

        // 画质下拉框
        const videoQualityOptionsHtml = QUALITY_OPTIONS.filter(q => q.canSelect).map(q =>
            `<option value="${q.quality}" ${config.videoQuality === q.quality ? 'selected' : ''}>${q.text}</option>`).join('');
        const showVideoQualitySection = true;

        // 🔗 链接域名重写：展示当前自动获取到的最新域名 + 自定义域名（优先级更高）
        const detectedDomainText = detectedLatestDomain || '暂未获取到（打开任意页面后自动从顶部域名栏获取）';
        const customDomainValue = String(config.customRewriteDomain || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

        panel.innerHTML = `
            <div class="javdb-settings-header">
                <h2>⚙️ JavDB 增强助手设置</h2>
                <button class="javdb-settings-close">×</button>
            </div>
            <div class="javdb-settings-body">
                ${settingsConfig.map(item => {
                    const isRetry = item.key === 'retryButton';
                    const disabled = isRetry && !config.translation;
                    return `
                    <div class="javdb-setting-item ${disabled ? 'is-disabled' : ''}" data-key="${item.key}">
                        <div class="javdb-setting-head">
                            <span class="javdb-setting-label">${item.label}</span>
                            <div class="javdb-toggle ${config[item.key] ? 'active' : ''} ${disabled ? 'disabled' : ''}" data-key="${item.key}"></div>
                        </div>
                        <div class="javdb-setting-desc">${item.desc}</div>
                        ${item.key === 'linkRewrite' ? `
                        <div class="javdb-domain-sub" id="javdb-domain-rewrite-block"${config.linkRewrite ? '' : ' style="display: none;"'}>
                            <div class="javdb-setting-desc" style="margin-top: 0;">当前获取到的域名（自动从网站顶部域名栏 nav.sub-header 获取）</div>
                            <div id="javdb-detected-domain" class="javdb-detected-domain">${detectedDomainText}</div>
                            <div class="javdb-setting-desc" style="margin-top: 10px;">自定义域名（优先级高于自动获取的域名，留空则使用自动获取）</div>
                            <input type="text" id="javdb-custom-domain" class="javdb-domain-input" placeholder="如 javdb581.com，留空使用自动获取的域名" value="${customDomainValue}">
                        </div>` : ''}
                    </div>`;
                }).join('')}

            </div>
            ${showVideoQualitySection ? `
            <div class="javdb-settings-section">
                <h3>🎬 预览视频设置</h3>
                <div class="javdb-setting-item" style="margin-bottom: 0;">
                    <div class="javdb-setting-head">
                        <span class="javdb-setting-label">默认画质偏好</span>
                    </div>
                    <div class="javdb-setting-desc">解析 DMM/FANZA 预告片源时优先选择的画质，不可用时自动降级到次高可用画质</div>
                    <select id="javdb-video-quality" class="javdb-input" style="width: 100%; margin-top: 6px;">
                        ${videoQualityOptionsHtml}
                    </select>
                </div>
            </div>` : ''}
            <div class="javdb-settings-section">
                <h3>💾 数据备份与恢复</h3>
                <p>包含：功能开关设置、已下载标记列表（含链接/系列）</p>
                <div style="display: flex; gap: 10px; margin-bottom: 15px;">
                    <button class="javdb-btn" id="javdb-export-btn">📥 导出本地备份</button>
                    <button class="javdb-btn" id="javdb-import-btn">📤 导入本地备份</button>
                    <input type="file" id="javdb-import-file" accept=".json" style="display: none;">
                </div>
                
                <h4>☁️ WebDAV 云备份</h4>
                <div style="display: flex; flex-direction: column; gap: 8px;">
                    <input type="text" class="javdb-input" id="webdav-url" placeholder="WebDAV 地址 (如 https://dav.jianguoyun.com/dav/)">
                    <div style="display: flex; gap: 8px;">
                        <input type="text" class="javdb-input" id="webdav-user" placeholder="用户名">
                        <input type="password" class="javdb-input" id="webdav-pass" placeholder="密码">
                    </div>
                    <input type="text" class="javdb-input" id="webdav-dir" placeholder="备份目录 (默认 JavDB 增强助手-数据备份，可留空)">
                    <div style="display: flex; gap: 10px;">
                        <button class="javdb-btn javdb-btn-primary" id="webdav-upload-btn">上传到 WebDAV</button>
                        <button class="javdb-btn" id="webdav-manage-btn">查看云记录</button>
                        <button class="javdb-btn" id="webdav-save-cfg-btn">保存配置</button>
                    </div>
                    <p style="font-size: 11px; color: #999; margin-top: 5px;">* 若 WebDAV 请求失败，请检查网络、账号密码，或确认脚本头部已添加 @connect 您的 WebDAV 域名。</p>
                </div>
            </div>
            <div class="javdb-settings-footer">    
                <button class="javdb-btn" id="javdb-reset-btn">恢复默认</button>    
                <button class="javdb-btn javdb-btn-primary" id="javdb-save-btn">保存并刷新</button>    
            </div>    
        `;    
  
        document.body.appendChild(overlay);    
        document.body.appendChild(panel);    
  
        // 事件绑定    
        overlay.onclick = () => {    
            panel.classList.remove('active');    
            overlay.classList.remove('active');    
        };    
  
        panel.querySelector('.javdb-settings-close').onclick = () => {    
            panel.classList.remove('active');    
            overlay.classList.remove('active');    
        };    
  
        // 更新重试按钮的禁用视觉状态（不改变实际配置值）
        function updateRetryButtonDisabledState(panelEl) {
            const retryToggle = panelEl.querySelector('.javdb-toggle[data-key="retryButton"]');
            const retryRow = panelEl.querySelector('.javdb-setting-item[data-setting-key="retryButton"]');
            if (!retryToggle || !retryRow) return;
            if (!config.translation) {
                retryToggle.classList.add('disabled');
                retryRow.classList.add('is-disabled');
            } else {
                retryToggle.classList.remove('disabled');
                retryRow.classList.remove('is-disabled');
            }
        }

        panel.querySelectorAll('.javdb-toggle').forEach(toggle => {
            toggle.onclick = function() {
                const key = this.getAttribute('data-key');
                // 禁用状态下不允许点击
                if (this.classList.contains('disabled')) return;
                this.classList.toggle('active');
                config[key] = this.classList.contains('active');
                // 切换翻译开关时联动更新重试按钮视觉状态
                if (key === 'translation') {
                    updateRetryButtonDisabledState(panel);
                    renderMsTranslationStats();
                }
                if (key === 'translationStatusMarks') {
                    refreshMsStatusDecorations();
                }
                // 切换链接域名重写开关时联动显隐其域名配置子区块
                if (key === 'linkRewrite') {
                    const domainBlock = panel.querySelector('#javdb-domain-rewrite-block');
                    if (domainBlock) domainBlock.style.display = config.linkRewrite ? '' : 'none';
                }
            };
        });

        // 初始化时执行一次联动状态更新
        updateRetryButtonDisabledState(panel);
  
        panel.querySelector('#javdb-reset-btn').onclick = () => {    
            if (confirm('确定要恢复默认设置吗？')) {    
                config = Object.assign({}, DEFAULT_CONFIG);    
                saveConfig();    
                location.reload();    
            }    
        };    
  
        panel.querySelector('#javdb-save-btn').onclick = () => {
            const devDictUrl = panel.querySelector('#javdb-dev-net-dict-url');
            if (devDictUrl) config.devNetworkDictUrl = devDictUrl.value.trim();
            // 读取预览视频默认画质偏好（区块渲染时该下拉框一定存在，做 null 防御）
            const vqSel = panel.querySelector('#javdb-video-quality');
            if (vqSel && vqSel.value) config.videoQuality = vqSel.value;
            // 读取自定义重写域名（优先级高于域名栏自动获取；留空则使用自动获取）
            const domainInput = panel.querySelector('#javdb-custom-domain');
            if (domainInput) {
                const rawDomain = domainInput.value.trim();
                const normalizedDomain = normalizeDomainInput(rawDomain);
                if (rawDomain && !normalizedDomain && config.linkRewrite) {
                    alert('自定义域名格式不正确，请填写形如 javdb581.com 的域名（无需 http:// 前缀或路径）');
                    return;
                }
                config.customRewriteDomain = normalizedDomain;
            }
            saveConfig();    
            alert('设置已保存！页面将刷新以应用新设置。');    
            location.reload();    
        };
        
        // --- 备份功能事件绑定（防 null 安全版） ---
        const getVal = (id, def = '') => {
            const el = panel.querySelector(id);
            return el ? el.value : def;
        };
        const setVal = (id, v) => {
            const el = panel.querySelector(id);
            if (el) el.value = v;
        };

        panel.querySelector('#javdb-export-btn').onclick = exportBackup;
        panel.querySelector('#javdb-import-btn').onclick = () => panel.querySelector('#javdb-import-file').click();
        panel.querySelector('#javdb-import-file').onchange = (e) => {
            if (e.target.files.length > 0) importBackup(e.target.files[0]);
        };

        // 回显已保存的 WebDAV 配置
        const wdCfg = loadWebDavConfig();
        setVal('#webdav-url', wdCfg.url || '');
        setVal('#webdav-user', wdCfg.user || '');
        setVal('#webdav-pass', wdCfg.pass || '');
        setVal('#webdav-dir', wdCfg.dir || ''); // 输入框保持留空，默认名仅作内部兜底

        panel.querySelector('#webdav-save-cfg-btn').onclick = () => {
            saveWebDavConfig({
                url: getVal('#webdav-url'),
                user: getVal('#webdav-user'),
                pass: getVal('#webdav-pass'),
                dir: getVal('#webdav-dir')
            });
            alert('WebDAV 配置已保存');
        };

        panel.querySelector('#webdav-upload-btn').onclick = async () => {
            const url = getVal('#webdav-url');
            const user = getVal('#webdav-user');
            const pass = getVal('#webdav-pass');
            const dir = getVal('#webdav-dir') || 'JavDB 增强助手-数据备份';
            const file = getBackupFileName(); // 强制自动生成带时间的文件名，不再支持自定义
            if (!url || !user || !pass) return alert('请填写完整的 WebDAV 信息');

            const btn = panel.querySelector('#webdav-upload-btn');
            btn.disabled = true; btn.textContent = '上传中...';
            try {
                await uploadToWebDav(url, dir, file, getBackupData(), user, pass);
                alert('上传成功！');
                refreshWebDavManagerList(); // 云记录窗口开着时实时刷新列表
            } catch (e) {
                alert('上传失败: ' + e.message);
            } finally {
                btn.disabled = false; btn.textContent = '上传到 WebDAV';
            }
        };

        panel.querySelector('#webdav-manage-btn').onclick = async () => {
            const url = getVal('#webdav-url');
            const user = getVal('#webdav-user');
            const pass = getVal('#webdav-pass');
            const dir = getVal('#webdav-dir') || 'JavDB 增强助手-数据备份';
            if (!url || !user || !pass) return alert('请先填写并保存完整的 WebDAV 信息');
            
            // 打开云备份管理弹窗
            showWebDavManager(url, user, pass, dir);
        };
  
        return { panel, overlay };    
    }  

    // 云备份管理器状态（记录当前连接信息，供实时刷新使用）
    let wdManagerState = null;

    // 云备份管理弹窗逻辑
    async function showWebDavManager(url, user, pass, dir) {
        wdManagerState = { url, user, pass, dir };

        let overlay = document.getElementById('wd-manager-overlay');
        let panel = document.getElementById('wd-manager-panel');
        
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'wd-manager-overlay';
            overlay.className = 'javdb-settings-overlay active';
            
            panel = document.createElement('div');
            panel.id = 'wd-manager-panel';
            panel.className = 'javdb-wd-manager-panel active';
            
            document.body.appendChild(overlay);
            document.body.appendChild(panel);
            
            overlay.onclick = () => {
                overlay.classList.remove('active');
                panel.classList.remove('active');
            };
        } else {
            overlay.classList.add('active');
            panel.classList.add('active');
        }
        
        panel.innerHTML = `
            <div class="javdb-settings-header">
                <h2>☁️ 云备份记录 (${dir})</h2>
                <div style="display: flex; gap: 6px; align-items: center;">
                    <button class="javdb-btn wd-refresh-btn" title="刷新列表" style="padding: 2px 10px;">🔄</button>
                    <button class="javdb-settings-close wd-close">×</button>
                </div>
            </div>
            <div class="javdb-settings-body wd-list-container" style="flex: 1; overflow-y: auto;">
                <div class="wd-loading">正在检查目录并加载文件列表...</div>
                <ul class="watched-list wd-file-list"></ul>
                <div class="wd-empty" style="display:none;">该目录下暂无备份文件</div>
            </div>
        `;
        
        panel.querySelector('.wd-close').onclick = () => {
            overlay.classList.remove('active');
            panel.classList.remove('active');
        };
        panel.querySelector('.wd-refresh-btn').onclick = () => refreshWebDavManagerList();
        
        await refreshWebDavManagerList();
    }

    // 刷新云备份列表（上传成功后自动调用；窗口未打开时自动跳过）
    async function refreshWebDavManagerList() {
        const panel = document.getElementById('wd-manager-panel');
        // 仅当窗口存在且处于打开状态时才刷新
        if (!panel || !wdManagerState || !panel.classList.contains('active')) return;
        
        const { url, user, pass, dir } = wdManagerState;
        const listEl = panel.querySelector('.wd-file-list');
        const loadingEl = panel.querySelector('.wd-loading');
        const emptyEl = panel.querySelector('.wd-empty');
        if (!listEl || !loadingEl || !emptyEl) return;
        
        // 重置 UI 状态
        listEl.innerHTML = '';
        emptyEl.style.display = 'none';
        loadingEl.style.display = 'block';
        loadingEl.textContent = '正在加载文件列表...';
        loadingEl.style.color = '';
        
        try {
            await ensureWebDavDir(url, dir, user, pass);
            const files = await listWebDavFiles(url, dir, user, pass);
            loadingEl.style.display = 'none';
            
            if (files.length === 0) {
                emptyEl.style.display = 'block';
                return;
            }
            
            files.forEach(file => {
                const li = document.createElement('li');
                li.className = 'watched-item';
                li.innerHTML = `
                    <div style="display: flex; justify-content: space-between; width: 100%; align-items: center;">
                        <div style="flex: 1; min-width: 0;">
                            <div class="watched-code" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${file.name}">${file.name}</div>
                            <div class="watched-info-row" style="margin-top: 4px;">
                                <span>📅 ${file.timeStr}</span>
                                <span>📦 ${(file.size / 1024).toFixed(1)} KB</span>
                            </div>
                        </div>
                        <div class="watched-actions">
                            <button class="javdb-btn javdb-btn-primary wd-restore-btn">恢复</button>
                            <button class="javdb-btn wd-delete-btn" style="color: #f14668; border-color: #f14668;">删除</button>
                        </div>
                    </div>
                `;
                
                li.querySelector('.wd-restore-btn').onclick = async () => {
                    if (!confirm(`确定要从云端恢复 "${file.name}" 吗？当前配置将被覆盖。`)) return;
                    const btn = li.querySelector('.wd-restore-btn');
                    btn.disabled = true; btn.textContent = '恢复中...';
                    try {
                        const text = await downloadFromWebDav(url, dir, file.name, user, pass);
                        applyBackupData(JSON.parse(text));
                        alert('恢复成功！页面将刷新。');
                        location.reload();
                    } catch (e) {
                        alert('恢复失败: ' + e.message);
                        btn.disabled = false; btn.textContent = '恢复';
                    }
                };
                
                li.querySelector('.wd-delete-btn').onclick = async () => {
                    if (!confirm(`确定要从云端永久删除 "${file.name}" 吗？此操作不可逆！`)) return;
                    const btn = li.querySelector('.wd-delete-btn');
                    btn.disabled = true; btn.textContent = '删除中...';
                    try {
                        await deleteWebDavFile(url, dir, file.name, user, pass);
                        li.remove();
                        if (listEl.children.length === 0) emptyEl.style.display = 'block';
                    } catch (e) {
                        alert('删除失败: ' + e.message);
                        btn.disabled = false; btn.textContent = '删除';
                    }
                };
                
                listEl.appendChild(li);
            });
        } catch (e) {
            loadingEl.textContent = '加载失败: ' + e.message;
            loadingEl.style.color = '#f14668';
        }
    }

    // 创建设置触发按钮
    function createSettingsTrigger(panel, overlay) {
        const trigger = document.createElement('button');
        trigger.className = 'javdb-settings-trigger';
        trigger.textContent = '⚙️ 设置';
        trigger.onclick = () => {
            panel.classList.add('active');
            overlay.classList.add('active');
        };
        document.body.appendChild(trigger);
    }  
  
    // ==================== 即时生效控制面板（结构与交互对齐 linshi3） ====================
    function createInstantPanel() {
        if (document.getElementById('javdb-instant-panel')) return;

        // 将此处空 SVG 替换为自己的 SVG；点击头部左侧图标可进入关于界面。
        const JAVDB_PANEL_LOGO_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"></svg>';
        const panelStyle = document.createElement('style');
        panelStyle.id = 'javdb-instant-panel-style';
        panelStyle.textContent = [
            '#javdb-instant-panel{position:fixed;z-index:999999;left:20px;bottom:20px;width:300px;user-select:none;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}',
            '#javdb-instant-panel #ht-card{border-radius:20px;overflow:hidden;border:1.5px solid rgba(245,169,184,.30);box-shadow:0 28px 56px rgba(0,0,0,.60),0 0 0 1px rgba(255,255,255,.07),inset 0 1px 0 rgba(255,255,255,.12);background:linear-gradient(160deg,rgba(12,22,58,.97),rgba(5,10,30,.98));backdrop-filter:blur(28px);-webkit-backdrop-filter:blur(28px);}',
            '#javdb-instant-panel #ht-trans-stripe{height:5px;background:linear-gradient(90deg,#5BCEFA 0%,#5BCEFA 20%,#F5A9B8 20%,#F5A9B8 40%,#fff 40%,#fff 60%,#F5A9B8 60%,#F5A9B8 80%,#5BCEFA 80%,#5BCEFA 100%);opacity:.92;}',
            '#javdb-instant-panel #ht-header{cursor:move;padding:14px 16px 13px;display:flex;align-items:center;gap:11px;border-bottom:1px solid rgba(245,169,184,.18);background:linear-gradient(135deg,rgba(91,206,250,.22),rgba(245,169,184,.18) 55%,rgba(255,255,255,.08));}',
            '#javdb-instant-panel #ht-logo{flex-shrink:0;width:38px;height:38px;border-radius:10px;overflow:hidden;background:#fff;border:1.5px solid rgba(245,169,184,.40);box-shadow:0 2px 10px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;transition:box-shadow .2s,border-color .2s;}',
            '#javdb-instant-panel #ht-logo:hover{border-color:rgba(91,206,250,.60);box-shadow:0 2px 14px rgba(91,206,250,.35);}',
            '#javdb-instant-panel #ht-logo svg,#javdb-instant-panel #ht-logo img{width:100%;height:100%;display:block;object-fit:cover;}',
            '#javdb-instant-panel #ht-title-wrap{flex:1;min-width:0;}',
            '#javdb-instant-panel #ht-title{font-size:13px;font-weight:800;background:linear-gradient(90deg,#5BCEFA,#c8e8ff 40%,#F5A9B8);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;letter-spacing:.02em;line-height:1.2;white-space:nowrap;}',
            '#javdb-instant-panel #ht-subtitle{font-size:10px;color:rgba(245,169,184,.50);line-height:1.3;margin-top:2px;letter-spacing:.03em;}',
            '#javdb-instant-panel #ht-minimize-btn{flex-shrink:0;width:24px;height:24px;border-radius:50%;background:rgba(91,206,250,.10);border:1.5px solid rgba(91,206,250,.28);display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:11px;line-height:1;color:rgba(91,206,250,.70);transition:background .2s,color .2s,border-color .2s,box-shadow .2s;margin-right:2px;}',
            '#javdb-instant-panel #ht-minimize-btn:hover{background:rgba(91,206,250,.28);border-color:rgba(91,206,250,.70);color:#fff;box-shadow:0 0 10px rgba(91,206,250,.45);}',
            '#javdb-instant-panel #ht-grip{flex-shrink:0;display:grid;grid-template-columns:repeat(2,4px);gap:3px;opacity:.28;}',
            '#javdb-instant-panel #ht-grip span{display:block;width:3px;height:3px;border-radius:50%;background:rgba(245,169,184,.80);}',
            '#javdb-instant-panel #ht-collapsible{display:flex;flex-direction:column;min-height:0;overflow:hidden;transition:max-height .32s cubic-bezier(.4,0,.2,1),opacity .28s cubic-bezier(.4,0,.2,1);max-height:calc(100vh - 110px);opacity:1;}',
            '#javdb-instant-panel #ht-collapsible.minimized{max-height:0;opacity:0;}',
            '#javdb-instant-panel #ht-body{flex:1 1 auto;min-height:0;max-height:none;padding:11px 13px;overflow-y:auto;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:rgba(91,206,250,.30) transparent;}',
            '#javdb-instant-panel .ht-row{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:13px;margin-bottom:5px;transition:background .2s;cursor:default;}',
            '#javdb-instant-panel .ht-row:last-child{margin-bottom:0;}',
            '#javdb-instant-panel .ht-row:hover{background:rgba(91,206,250,.06);}',
            '#javdb-instant-panel .ht-icon{flex-shrink:0;width:32px;height:32px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:15px;transition:background .25s;}',
            '#javdb-instant-panel .ht-icon-on-t{background:linear-gradient(135deg,rgba(91,206,250,.30),rgba(91,206,250,.12));}',
            '#javdb-instant-panel .ht-icon-off-t{background:rgba(255,255,255,.07);}',
            '#javdb-instant-panel .ht-icon-on-h{background:linear-gradient(135deg,rgba(245,169,184,.30),rgba(245,169,184,.12));}',
            '#javdb-instant-panel .ht-icon-off-h{background:rgba(255,255,255,.07);}',
            '#javdb-instant-panel .ht-label-wrap{flex:1;min-width:0;}',
            '#javdb-instant-panel .ht-label{font-size:13px;font-weight:700;line-height:1.2;transition:color .25s;}',
            '#javdb-instant-panel .ht-label-on{color:rgba(255,255,255,.93);}',
            '#javdb-instant-panel .ht-label-off{color:rgba(255,255,255,.30);}',
            '#javdb-instant-panel .ht-desc{font-size:10.5px;color:rgba(245,169,184,.38);line-height:1.3;margin-top:1px;}',
            '#javdb-instant-panel .ht-toggle{flex-shrink:0;position:relative;width:44px;height:25px;cursor:pointer;}',
            '#javdb-instant-panel .ht-toggle input{opacity:0;width:0;height:0;position:absolute;}',
            '#javdb-instant-panel .ht-slider{position:absolute;inset:0;border-radius:999px;transition:background .3s,box-shadow .3s;}',
            '#javdb-instant-panel .ht-slider-on-t{background:linear-gradient(90deg,#5BCEFA,#a8d8f0);box-shadow:0 0 12px rgba(91,206,250,.55);}',
            '#javdb-instant-panel .ht-slider-on-h{background:linear-gradient(90deg,#F5A9B8,#f0c0cc);box-shadow:0 0 12px rgba(245,169,184,.55);}',
            '#javdb-instant-panel .ht-slider-off{background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.14);}',
            '#javdb-instant-panel .ht-thumb{position:absolute;top:3.5px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 5px rgba(0,0,0,.40);transition:left .25s cubic-bezier(.34,1.56,.64,1);}',
            '#javdb-instant-panel .ht-thumb-on{left:22px;}',
            '#javdb-instant-panel .ht-thumb-off{left:3px;}',
            '#javdb-instant-panel .ht-dev-switch{display:block;flex-shrink:0;position:relative;width:44px;height:25px;margin:0;padding:0;border:0;border-radius:999px;background:transparent;appearance:none;-webkit-appearance:none;cursor:pointer;}',
            '#javdb-instant-panel .ht-dev-switch:focus-visible{outline:2px solid rgba(91,206,250,.85);outline-offset:3px;}',
            '#javdb-instant-panel .ht-dev-switch .ht-slider{display:block;}',
            '#javdb-instant-panel #ht-footer{flex-shrink:0;margin:2px 13px 13px;padding:8px 13px;border-radius:11px;background:linear-gradient(135deg,rgba(91,206,250,.06),rgba(245,169,184,.06));border:1px solid rgba(245,169,184,.12);display:flex;align-items:center;justify-content:space-between;}',
            '#javdb-instant-panel #ht-status{display:flex;align-items:center;gap:7px;font-size:10.5px;color:rgba(255,255,255,.42);}',
            '#javdb-instant-panel #ht-dot{width:7px;height:7px;border-radius:50%;transition:background .3s,box-shadow .3s;}',
            '#javdb-instant-panel #ht-dot.active{background:#5BCEFA;box-shadow:0 0 8px rgba(91,206,250,.90);animation:ht-pulse 2s infinite;}',
            '#javdb-instant-panel #ht-dot.inactive{background:rgba(255,255,255,.18);}',
            '@keyframes ht-pulse{0%,100%{opacity:1;}50%{opacity:.35;}}',
            '#javdb-instant-panel #ht-hint{font-size:10px;color:rgba(245,169,184,.30);}',
            '#javdb-instant-panel #ht-about{display:none;flex:1 1 auto;min-height:0;padding:28px 20px 20px;text-align:center;height:auto;overflow-y:auto;box-sizing:border-box;}',
            '#javdb-instant-panel #ht-about.visible{display:flex;flex-direction:column;align-items:center;justify-content:center;}',
            '#javdb-instant-panel #ht-about-logo{width:56px;height:56px;border-radius:14px;overflow:hidden;background:#fff;border:1.5px solid rgba(245,169,184,.45);margin-bottom:14px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 18px rgba(91,206,250,.25),0 4px 14px rgba(0,0,0,.30);}',
            '#javdb-instant-panel #ht-about-logo svg,#javdb-instant-panel #ht-about-logo img{width:100%;height:100%;object-fit:cover;}',
            '#javdb-instant-panel #ht-about-name{font-size:15px;font-weight:800;background:linear-gradient(90deg,#5BCEFA,#c8e8ff 40%,#F5A9B8);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;line-height:1.3;margin-bottom:3px;}',
            '#javdb-instant-panel #ht-about-ver{font-size:10px;color:rgba(245,169,184,.45);letter-spacing:.04em;margin-bottom:16px;}',
            '#javdb-instant-panel .ht-about-divider{width:60%;height:1px;background:linear-gradient(90deg,transparent,rgba(245,169,184,.25),transparent);margin-bottom:16px;}',
            '#javdb-instant-panel #ht-about-author{font-size:12px;font-weight:700;color:rgba(255,255,255,.80);margin-bottom:16px;letter-spacing:.02em;}',
            '#javdb-instant-panel #ht-about-link{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:8px 24px;border-radius:9px;border:1.5px solid rgba(91,206,250,.30);background:linear-gradient(135deg,rgba(91,206,250,.08),rgba(245,169,184,.08));color:#5BCEFA;font-size:11px;font-weight:700;text-decoration:none;transition:all .25s;letter-spacing:.02em;}',
            '#javdb-instant-panel #ht-about-link:hover{border-color:rgba(91,206,250,.60);background:linear-gradient(135deg,rgba(91,206,250,.20),rgba(245,169,184,.15));color:#fff;box-shadow:0 0 14px rgba(91,206,250,.30);transform:translateY(-1px);}',
            '#javdb-instant-panel #ht-about-link:before{content:"🔗";font-size:10px;}',
            '#javdb-instant-panel #ht-about-back{margin-top:18px;font-size:10px;color:rgba(255,255,255,.25);cursor:pointer;transition:color .2s;letter-spacing:.03em;}',
            '#javdb-instant-panel #ht-about-back:hover{color:rgba(245,169,184,.70);}',
            '#javdb-instant-panel .ht-action-btn{flex-shrink:0;color:#5BCEFA;border:1px solid rgba(91,206,250,.55);background:linear-gradient(180deg,rgba(91,206,250,.32),rgba(91,206,250,.12));box-shadow:inset 0 1px 0 rgba(255,255,255,.18);padding:5px 12px;font-size:11px;font-weight:800;line-height:1;border-radius:9px;cursor:pointer;letter-spacing:.02em;transition:transform .18s,box-shadow .18s,background .18s,color .18s,filter .18s;}',
            '#javdb-instant-panel .ht-action-btn:hover{color:#fff;transform:translateY(-1px);box-shadow:inset 0 1px 0 rgba(255,255,255,.24),0 5px 16px rgba(91,206,250,.34);}',
            '#javdb-instant-panel .jip-purify-item{padding:9px 2px;border-bottom:1px solid rgba(180,205,255,.09);}',
            '#javdb-instant-panel .jip-purify-item .ht-row{min-height:0;padding:0;border:0;}',
            '#javdb-instant-panel .jip-purify-item.is-disabled{opacity:.42;}',
            '#javdb-instant-panel .jip-note{color:rgba(207,220,245,.48);font-size:9px;line-height:1.5;margin-bottom:7px;}',
            '#javdb-instant-panel .jip-view-title{display:flex;align-items:center;gap:8px;padding:2px 0 9px;color:#dff5ff;font-size:12px;font-weight:800;}',
            '#javdb-instant-panel .jip-view-title button{border:0;color:#9bdcf8;background:transparent;font-size:12px;cursor:pointer;padding:3px 6px 3px 0;}',
            '#javdb-instant-panel .jip-dev-options{display:none;width:100%;box-sizing:border-box;margin-top:10px;padding:10px 6px 4px;border-top:1px solid rgba(91,206,250,.2);}',
            '#javdb-instant-panel .jip-dev-options.open{display:block;}',
            '#javdb-instant-panel .jip-dev-options .ht-row{padding:8px 0;}',
            '#javdb-instant-panel .jip-dev-options .ht-icon{font-size:16px;background:rgba(91,206,250,.2);color:#5BCEFA;}',
            '#javdb-instant-panel .jip-dev-options .ht-label-wrap{margin-left:8px;}',
            '#javdb-instant-panel .jip-url-row{opacity:.5;pointer-events:none;margin-bottom:10px;padding-left:34px;}',
            '#javdb-instant-panel .jip-url-row.enabled{opacity:1;pointer-events:auto;}',
            '#javdb-instant-panel .jip-url-row input{width:100%;box-sizing:border-box;padding:6px;border-radius:4px;border:1px solid #5BCEFA;background:rgba(0,0,0,.3);color:#fff;font-size:12px;}',
            '#javdb-instant-panel .jip-url-row button{margin-top:5px;width:100%;padding:6px;border-radius:4px;border:0;background:#999;color:#444;font-weight:bold;cursor:not-allowed;}',
            '#javdb-instant-panel .jip-url-row button:enabled{background:#5BCEFA;color:#000;cursor:pointer;}',
            '#javdb-instant-panel #ht-st-box{position:relative;margin-top:10px;padding:11px 11px 12px;border-radius:14px;overflow:hidden;background:radial-gradient(120% 90% at 8% -10%,rgba(91,206,250,.20),transparent 60%),radial-gradient(110% 90% at 100% 0%,rgba(245,169,184,.18),transparent 62%),linear-gradient(168deg,#0C1533 0%,#080E24 62%,#0A1130 100%);border:1px solid rgba(150,196,255,.16);box-shadow:0 10px 26px rgba(3,6,20,.55),inset 0 1px 0 rgba(255,255,255,.10),inset 0 -14px 26px rgba(91,206,250,.05);}',
            '#javdb-instant-panel #ht-st-head{position:relative;display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px;}',
            '#javdb-instant-panel #ht-st-head .ht-st-h{font-size:11px;font-weight:800;letter-spacing:.06em;background:linear-gradient(90deg,#5BCEFA,#fff 55%,#F5A9B8);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;}',
            '#javdb-instant-panel .ht-st-tools{display:flex;gap:5px;flex-shrink:0;}',
            '#javdb-instant-panel .ht-st-pill{font-size:9.5px;font-weight:700;line-height:1;padding:4px 8px;border-radius:999px;cursor:pointer;color:#9BDCFA;background:linear-gradient(180deg,rgba(91,206,250,.20),rgba(91,206,250,.07));border:1px solid rgba(91,206,250,.34);box-shadow:inset 0 1px 0 rgba(255,255,255,.14);transition:color .18s,background .18s,border-color .18s,transform .18s;}',
            '#javdb-instant-panel .ht-st-pill:hover{color:#fff;border-color:rgba(91,206,250,.75);transform:translateY(-1px);}',
            '#javdb-instant-panel .ht-st-pill.on{color:#08122C;background:linear-gradient(180deg,#8FDCFF,#5BCEFA);border-color:#8FDCFF;}',
            '#javdb-instant-panel #ht-st-bar{position:relative;height:5px;border-radius:999px;margin-bottom:9px;overflow:hidden;background:rgba(255,255,255,.07);box-shadow:inset 0 1px 2px rgba(0,0,0,.45);}',
            '#javdb-instant-panel #ht-st-bar-fill{display:block;height:100%;width:0;border-radius:999px;background:linear-gradient(90deg,#5BCEFA,#fff 52%,#F5A9B8);box-shadow:0 0 10px rgba(91,206,250,.55);transition:width .45s cubic-bezier(.4,0,.2,1);}',
            '#javdb-instant-panel #ht-st-bar.busy:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);animation:ht-st-sheen 1.5s linear infinite;}',
            '@keyframes ht-st-sheen{0%{transform:translateX(-100%);}100%{transform:translateX(100%);}}',
            '@keyframes ht-st-spin{to{transform:rotate(360deg);}}',
            '#javdb-instant-panel #ht-st-chips{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;align-items:stretch;}',
            '#javdb-instant-panel .ht-chip{height:40px;min-width:0;box-sizing:border-box;margin:0;padding:0;float:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:10px;line-height:1;cursor:default;background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.10);box-shadow:inset 0 1px 0 rgba(255,255,255,.12);transition:transform .2s,box-shadow .2s,border-color .2s,background .2s;}',
            '#javdb-instant-panel .ht-chip:hover{transform:translateY(-2px);}',
            '#javdb-instant-panel .ht-chip i{font-style:normal;font-size:9px;line-height:1;width:auto;font-family:inherit;font-variant-emoji:text;opacity:.85;}',
            '#javdb-instant-panel .ht-chip b{font-size:13px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:.01em;}',
            '#javdb-instant-panel .ht-chip-done{color:#D6EEFF;border-color:rgba(91,206,250,.42);background:linear-gradient(180deg,rgba(91,206,250,.26),rgba(245,169,184,.16));box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 3px 12px rgba(91,206,250,.16);}',
            '#javdb-instant-panel .ht-chip-work{color:rgba(214,238,255,.55);}',
            '#javdb-instant-panel .ht-chip-work.busy{color:#8FDCFF;border-color:rgba(91,206,250,.70);box-shadow:inset 0 1px 0 rgba(255,255,255,.20),0 0 14px rgba(91,206,250,.35);}',
            '#javdb-instant-panel .ht-chip-work.busy i{display:inline-block;animation:ht-st-spin .9s linear infinite;}',
            '#javdb-instant-panel .ht-chip-fail{color:rgba(255,196,206,.55);}',
            '#javdb-instant-panel .ht-chip-fail.alert{color:#FFB3C0;border-color:rgba(255,107,129,.72);background:linear-gradient(180deg,rgba(255,107,129,.30),rgba(255,107,129,.10));box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 0 14px rgba(255,107,129,.32);}',
            '#javdb-instant-panel .ht-chip-same{color:rgba(255,255,255,.48);}',
            '#javdb-instant-panel #ht-st-actions{display:grid;grid-template-columns:1fr;gap:6px;margin-top:8px;}',
            '#javdb-instant-panel #ht-st-actions button{height:32px;margin:0;padding:0 6px;float:none;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-family:inherit;font-size:10.5px;font-weight:800;line-height:1;border-radius:9px;cursor:pointer;letter-spacing:.02em;transition:transform .18s,box-shadow .18s,background .18s,color .18s,filter .18s;}',
            '#javdb-instant-panel #ht-retry-btn{color:#FFC2CC;border:1px solid rgba(255,107,129,.55);background:linear-gradient(180deg,rgba(255,107,129,.32),rgba(255,107,129,.12));box-shadow:inset 0 1px 0 rgba(255,255,255,.18);}',
            '#javdb-instant-panel #ht-retry-btn:hover:not(:disabled){color:#fff;transform:translateY(-1px);box-shadow:inset 0 1px 0 rgba(255,255,255,.24),0 5px 16px rgba(255,107,129,.34);}',
            '#javdb-instant-panel #ht-retry-btn:disabled,#javdb-instant-panel #ht-retry-btn.disabled{opacity:.34;filter:grayscale(1);cursor:not-allowed;transform:none;box-shadow:none;}',
            '#javdb-instant-panel #ht-st-legend{display:none;margin-top:9px;padding-top:8px;border-top:1px solid rgba(150,196,255,.16);}',
            '#javdb-instant-panel #ht-st-legend.show{display:block;}',
            '#javdb-instant-panel .ht-lg-row{display:flex;align-items:center;gap:8px;font-size:10px;color:rgba(255,255,255,.55);line-height:1.85;}',
            '#javdb-instant-panel .ht-lg-demo{flex-shrink:0;width:36px;text-align:center;font-size:10px;font-weight:800;}',
            '#javdb-instant-panel .ht-lg-done{background:linear-gradient(90deg,#5BCEFA,#fff 52%,#F5A9B8);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;}',
            '#javdb-instant-panel .ht-lg-work{color:#8FDCFA;text-decoration:underline wavy rgba(91,206,250,.85);}',
            '#javdb-instant-panel .ht-lg-pending{color:rgba(91,206,250,.70);text-decoration:underline dotted rgba(91,206,250,.55);}',
            '#javdb-instant-panel .ht-lg-fail{color:#FF8E9E;text-decoration:underline wavy rgba(255,107,129,.90);}',
            '#javdb-instant-panel .ht-lg-same{color:rgba(255,255,255,.48);text-decoration:underline dotted rgba(255,255,255,.38);}',
            '#javdb-instant-panel #ht-min-cluster{display:flex;align-items:center;gap:2px;padding:2px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(150,196,255,.16);flex-shrink:0;transition:border-color .2s;}',
            '#javdb-instant-panel #ht-min-cluster:hover{border-color:rgba(91,206,250,.40);}',
            '#javdb-instant-panel #ht-min-cluster #ht-minimize-btn{width:22px;height:22px;margin:0;border:0;background:transparent;box-shadow:none;font-size:10px;color:rgba(91,206,250,.85);}',
            '#javdb-instant-panel #ht-min-cluster #ht-minimize-btn:hover{background:rgba(91,206,250,.22);color:#fff;box-shadow:none;}',
            '#javdb-instant-panel #ht-edge-btn{width:22px;height:22px;border:0;border-radius:50%;background:transparent;display:flex;align-items:center;justify-content:center;cursor:pointer;color:rgba(245,169,184,.85);transition:background .2s,color .2s;padding:0;}',
            '#javdb-instant-panel #ht-edge-btn:hover{background:rgba(245,169,184,.22);color:#fff;}',
            '#javdb-instant-panel #ht-edge-btn svg{width:12px;height:12px;display:block;}',
            '#javdb-instant-panel.ht-docked{opacity:0;visibility:hidden;pointer-events:none;}',
            '#ht-edge-tab{--ht-w:22px;--ht-w-on:30px;--ht-h:80px;position:fixed;z-index:1000000;top:50%;width:var(--ht-w);height:var(--ht-h);box-sizing:border-box;display:none;flex-direction:column;align-items:center;justify-content:center;gap:9px;cursor:grab;user-select:none;-webkit-user-select:none;touch-action:none;-webkit-tap-highlight-color:transparent;background:radial-gradient(120% 60% at 50% 0%,rgba(91,206,250,.16),transparent 70%),radial-gradient(120% 60% at 50% 100%,rgba(245,169,184,.16),transparent 70%),linear-gradient(180deg,rgba(16,28,68,.94),rgba(6,11,32,.96));border:1px solid rgba(160,205,255,.26);box-shadow:0 10px 26px rgba(0,0,0,.48),0 0 0 1px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.10),inset 0 -1px 0 rgba(255,255,255,.04);backdrop-filter:blur(14px) saturate(140%);-webkit-backdrop-filter:blur(14px) saturate(140%);transition:width .26s cubic-bezier(.2,.9,.25,1),box-shadow .26s,border-color .26s;}',
            '#ht-edge-tab.show{display:flex;}#ht-edge-tab.side-right{right:0;left:auto;border-radius:16px 0 0 16px;border-right:0;}#ht-edge-tab.side-left{left:0;right:auto;border-radius:0 16px 16px 0;border-left:0;}',
            '#ht-edge-tab .ht-et-flag{position:absolute;top:0;bottom:0;width:3px;border-radius:3px;pointer-events:none;background:linear-gradient(180deg,#5BCEFA 0,#5BCEFA 20%,#F5A9B8 20%,#F5A9B8 40%,#fff 40%,#fff 60%,#F5A9B8 60%,#F5A9B8 80%,#5BCEFA 80%,#5BCEFA 100%);opacity:.9;transition:width .26s cubic-bezier(.2,.9,.25,1),opacity .2s;}#ht-edge-tab.side-right .ht-et-flag{right:0;}#ht-edge-tab.side-left .ht-et-flag{left:0;}',
            '#ht-edge-tab .ht-et-chev{width:16px;height:16px;display:block;flex-shrink:0;color:#A9DEFF;filter:drop-shadow(0 0 6px rgba(91,206,250,.55));transition:translate .26s cubic-bezier(.2,.9,.25,1),color .2s,filter .2s;}#ht-edge-tab.side-left .ht-et-chev{transform:scaleX(-1);}',
            '#ht-edge-tab .ht-et-grip{display:flex;flex-direction:column;gap:3px;pointer-events:none;transition:opacity .2s;}#ht-edge-tab .ht-et-grip i{display:block;width:3px;height:3px;border-radius:50%;background:rgba(214,238,255,.50);}#ht-edge-tab .ht-et-grip i:first-child{background:rgba(91,206,250,.85);}#ht-edge-tab .ht-et-grip i:last-child{background:rgba(245,169,184,.90);}',
            '#ht-edge-tab.show .ht-et-grip i{animation:ht-et-dot 2.6s ease-in-out infinite;}#ht-edge-tab.show .ht-et-grip i:nth-child(2){animation-delay:.25s;}#ht-edge-tab.show .ht-et-grip i:nth-child(3){animation-delay:.5s;}@keyframes ht-et-dot{0%,100%{opacity:.45;transform:scale(.85);}50%{opacity:1;transform:scale(1.15);}}',
            '#ht-edge-tab:hover,#ht-edge-tab:focus-visible,#ht-edge-tab.dragging{width:var(--ht-w-on);border-color:rgba(91,206,250,.62);box-shadow:0 14px 34px rgba(0,0,0,.55),0 0 26px rgba(91,206,250,.38),0 0 12px rgba(245,169,184,.22),inset 0 1px 0 rgba(255,255,255,.16);}',
            '#ht-edge-tab:hover .ht-et-flag,#ht-edge-tab:focus-visible .ht-et-flag,#ht-edge-tab.dragging .ht-et-flag{width:4px;opacity:1;}#ht-edge-tab:hover .ht-et-chev,#ht-edge-tab:focus-visible .ht-et-chev{color:#fff;filter:drop-shadow(0 0 8px rgba(255,255,255,.7));}',
            '#ht-edge-tab.side-right:hover .ht-et-chev,#ht-edge-tab.side-right:focus-visible .ht-et-chev{translate:-2px 0;}#ht-edge-tab.side-left:hover .ht-et-chev,#ht-edge-tab.side-left:focus-visible .ht-et-chev{translate:2px 0;}',
            '#ht-edge-tab:active,#ht-edge-tab.dragging{cursor:grabbing;}#ht-edge-tab:focus-visible{outline:2px solid rgba(91,206,250,.75);outline-offset:2px;}',
            '#ht-edge-tab .ht-et-tip{position:absolute;top:50%;padding:6px 12px;border-radius:999px;z-index:1;background:linear-gradient(90deg,#5BCEFA,#fff 50%,#F5A9B8);border:1px solid rgba(255,255,255,.70);color:#0A122B;font-size:11px;font-weight:800;letter-spacing:.05em;white-space:nowrap;pointer-events:none;opacity:0;box-shadow:0 8px 20px rgba(0,0,0,.5),0 0 14px rgba(91,206,250,.45),0 0 14px rgba(245,169,184,.35);transition:opacity .18s,transform .2s;}',
            '#ht-edge-tab.side-right .ht-et-tip{right:calc(100% + 10px);left:auto;transform:translate(6px,-50%);}#ht-edge-tab.side-left .ht-et-tip{left:calc(100% + 10px);right:auto;transform:translate(-6px,-50%);}',
            '#ht-edge-tab:hover .ht-et-tip,#ht-edge-tab:focus-visible .ht-et-tip{opacity:1;transform:translate(0,-50%);}#ht-edge-tab.dragging .ht-et-tip{opacity:0;}',
            '#ht-edge-tab.enter.side-right{animation:ht-et-in-r .42s cubic-bezier(.2,.9,.25,1);}#ht-edge-tab.enter.side-left{animation:ht-et-in-l .42s cubic-bezier(.2,.9,.25,1);}@keyframes ht-et-in-r{from{transform:translateX(100%);opacity:0;}to{transform:none;opacity:1;}}@keyframes ht-et-in-l{from{transform:translateX(-100%);opacity:0;}to{transform:none;opacity:1;}}',
            '@media(prefers-reduced-motion:reduce){#ht-edge-tab,#ht-edge-tab *{animation:none!important;transition:none!important;}}',
            '@media(max-width:991.98px){#javdb-instant-panel{width:min(300px,calc(100vw - 24px));}#javdb-instant-panel #ht-body{flex:1 1 auto;min-height:0;max-height:none;overflow-y:auto;-webkit-overflow-scrolling:touch;}#ht-edge-tab{--ht-w:28px;--ht-w-on:34px;--ht-h:92px;}#ht-edge-tab .ht-et-chev{width:18px;height:18px;}#ht-edge-tab .ht-et-tip{display:none;}}'
        ].join('\n');
        document.head.appendChild(panelStyle);

        const panel = document.createElement('div');
        panel.id = 'javdb-instant-panel';
        const version = (typeof GM_info !== 'undefined' && GM_info.script && GM_info.script.version)
            ? GM_info.script.version : '2026.12.03-version23.0';
        panel.innerHTML =
            '<div id="ht-card"><div id="ht-trans-stripe"></div>' +
                '<div id="ht-header">' +
                    '<div id="ht-logo" title="关于">' + JAVDB_PANEL_LOGO_SVG + '</div>' +
                    '<div id="ht-title-wrap"><div id="ht-title">JavDB 增强助手</div><div id="ht-subtitle">' + version + '</div></div>' +
                    '<div id="ht-minimize-btn" title="最小化面板">▼</div>' +
                    '<div id="ht-grip"><span></span><span></span><span></span><span></span><span></span><span></span></div>' +
                '</div>' +
                '<div id="ht-collapsible">' +
                    '<div id="ht-about">' +
                        '<div id="ht-about-logo">' + JAVDB_PANEL_LOGO_SVG + '</div>' +
                        '<div id="ht-about-name">JavDB 增强助手</div><div id="ht-about-ver">' + version + '</div>' +
                        '<div class="ht-about-divider"></div><div id="ht-about-author">作者：admin</div>' +
                        '<a id="ht-about-link" href="https://admin.com" target="_blank" rel="noopener">访问我的博客</a>' +
                        '<div class="ht-about-divider"></div>' +
                        '<div class="ht-row" id="ht-row-dev" style="width:100%;margin-top:10px;padding:10px 0;">' +
                            '<div id="ht-icon-d" class="ht-icon ht-icon-on-t" style="margin-right:10px;">🛠️</div>' +
                            '<div class="ht-label-wrap" style="flex:1;text-align:left;"><div id="ht-label-d" class="ht-label ht-label-on">开发者模式</div><div id="ht-dev-desc" class="ht-desc">高级调试与隐私保护</div></div>' +
                            '<button id="ht-dev-mode" class="ht-toggle ht-dev-switch" type="button" role="switch" aria-checked="false" aria-label="开发者模式"><div id="ht-slider-d" class="ht-slider ht-slider-off"><div id="ht-thumb-d" class="ht-thumb ht-thumb-off"></div></div></button>' +
                        '</div><div id="ht-about-back">← 返回设置</div>' +
                    '</div>' +
                    '<div id="ht-body"><div id="jip-main-view">' +
                        '<div class="ht-row"><div id="ht-icon-t" class="ht-icon ht-icon-on-t">🌐</div><div class="ht-label-wrap"><div id="ht-label-t" class="ht-label ht-label-on">页面简中汉化</div><div class="ht-desc">中英文即时切换</div></div><label class="ht-toggle"><input id="ht-translate" type="checkbox"><div id="ht-slider-t" class="ht-slider"><div id="ht-thumb-t" class="ht-thumb"></div></div></label></div>' +
                        '<div class="ht-row"><div id="ht-icon-p" class="ht-icon ht-icon-on-h">🧹</div><div class="ht-label-wrap"><div id="ht-label-p" class="ht-label ht-label-on">净化页面</div><div id="ht-purify-desc" class="ht-desc">隐藏广告推广区块</div></div><button id="jip-purify-details" class="ht-action-btn" type="button">详细设置</button><label class="ht-toggle"><input id="ht-purify" type="checkbox"><div id="ht-slider-p" class="ht-slider"><div id="ht-thumb-p" class="ht-thumb"></div></div></label></div>' +
                        '<div class="ht-row"><div id="ht-icon-s" class="ht-icon ht-icon-on-t">🚦</div><div class="ht-label-wrap"><div id="ht-label-s" class="ht-label ht-label-on">显示翻译状态标记</div><div class="ht-desc">翻译中/失败一目了然</div></div><label class="ht-toggle"><input id="ht-status-marks" type="checkbox"><div id="ht-slider-s" class="ht-slider"><div id="ht-thumb-s" class="ht-thumb"></div></div></label></div>' +
                        '<div id="jip-dev-options" class="jip-dev-options">' +
                            '<div style="padding:0 0 6px;font-size:10px;font-weight:800;letter-spacing:.05em;color:rgba(91,206,250,.65);">开发者选项</div>' +
                            '<div class="ht-row"><div class="ht-icon ht-icon-on-t">🌐</div><div class="ht-label-wrap"><div class="ht-label ht-label-on">使用网络词库</div><div class="ht-desc">将忽略内置词库</div></div><label class="ht-toggle"><input id="jip-dev-net-dict" type="checkbox"><div id="ht-slider-dev-net-dict" class="ht-slider"><div id="ht-thumb-dev-net-dict" class="ht-thumb"></div></div></label></div>' +
                            '<div id="jip-dev-net-dict-url" class="jip-url-row"><input id="jip-dev-net-dict-url-input" type="text" placeholder="请输入网络词库 TXT/JSON URL" disabled><button id="jip-dev-net-dict-load" type="button" disabled>加载网络词库</button></div>' +
                            '<div class="ht-row"><div class="ht-icon ht-icon-on-t">🌫️</div><div class="ht-label-wrap"><div class="ht-label ht-label-on">封面模糊处理</div><div class="ht-desc">防止开发时旁人窥视敏感封面</div></div><label class="ht-toggle"><input id="jip-dev-blur" type="checkbox"><div id="ht-slider-dev-blur" class="ht-slider"><div id="ht-thumb-dev-blur" class="ht-thumb"></div></div></label></div>' +
                        '</div>' +
                        '<div id="ht-st-box">' +
                            '<div id="ht-st-head"><span class="ht-st-h">翻译状态总览</span><span class="ht-st-tools"><span id="ht-st-legend-btn" class="ht-st-pill" title="展开颜色图例">图例</span></span></div>' +
                            '<div id="ht-st-bar"><i id="ht-st-bar-fill"></i></div>' +
                            '<div id="ht-st-chips">' +
                                '<span class="ht-chip ht-chip-done" title="已翻译：蓝粉白渐变文字"><i>✓</i><b id="ht-num-done">0</b></span>' +
                                '<span class="ht-chip ht-chip-work" id="ht-chip-work" title="正在翻译 / 排队中"><i>◌</i><b id="ht-num-work">0</b></span>' +
                                '<span class="ht-chip ht-chip-fail" id="ht-chip-fail" title="翻译失败，可重试"><i>⚠︎</i><b id="ht-num-fail">0</b></span>' +
                                '<span class="ht-chip ht-chip-same" title="引擎拒译，保留原文"><i>⊘</i><b id="ht-num-same">0</b></span>' +
                            '</div>' +
                            '<div id="ht-st-actions"><button id="ht-retry-btn" type="button" disabled>重试失败项</button></div>' +
                            '<div id="ht-st-legend">' +
                                '<div class="ht-lg-row"><span class="ht-lg-demo ht-lg-done">渐变</span><span>已翻译完成</span></div>' +
                                '<div class="ht-lg-row"><span class="ht-lg-demo ht-lg-work">波浪</span><span>正在翻译（呼吸+转圈）</span></div>' +
                                '<div class="ht-lg-row"><span class="ht-lg-demo ht-lg-pending">点线</span><span>排队中，等待引擎</span></div>' +
                                '<div class="ht-lg-row"><span class="ht-lg-demo ht-lg-fail">⚠ 框</span><span>翻译失败（点「重试失败项」）</span></div>' +
                                '<div class="ht-lg-row"><span class="ht-lg-demo ht-lg-same">⊘</span><span>引擎拒译，保留原文</span></div>' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                    '<div id="jip-purify-view" style="display:none"><div class="jip-view-title"><button id="jip-purify-back" type="button">← 返回</button><span>净化页面 · 详细设置</span></div><div class="jip-note">关闭净化主开关时，子选项设置保留但暂不生效。</div><div id="jip-purify-options"></div></div></div>' +
                    '<div id="ht-footer"><div id="ht-status"><div id="ht-dot" class="active"></div><span id="ht-status-text">脚本运行中</span></div><div id="ht-hint">拖动标题栏移动</div></div>' +
                '</div></div>';
        document.body.appendChild(panel);

        // 净化二级面板保留原有各子项及说明；推广横幅不是净化子功能。
        const options = [
            ['hideVipItems','隐藏会员专属控件','隐藏‘更多短评需VIP或App查看’提示、原生相关清单、可播放、中字可播放、LTX破解磁链/可播放等VIP控件'],
            ['hideFooter','隐藏页脚导航栏','隐藏底部导航栏'],
            ['hideFloatButtons','隐藏悬浮按钮','隐藏右下角磁链下载、TOP按钮'],
            ['hidePaymentLog','隐藏支付记录','隐藏支付记录链接'],
            ['hideVipLink','隐藏成为VIP','隐藏"成为VIP"链接'],
            ['hideFeedback','隐藏反馈入口','隐藏顶部反馈链接'],
            ['hideTheporndude','隐藏ThePornDude','隐藏ThePornDude链接'],
            ['hideAISexyGirlfriend','隐藏AI色色女友💋','隐藏AI色色女友💋链接'],
            ['hideTopNavExtras','隐藏顶部外部功能区','隐藏顶部的域名/公告栏和磁链页顶部的官方App/加入TG频道推广按钮'],
            ['hideSearchKeywords','隐藏热搜关键词列表','隐藏搜索栏下方的热搜关键词（LUXU、VR、无码流出等）区域'],
            ['hideMagnetSubmit','隐藏提交磁链控件','隐藏磁链页面的"提交磁链"按钮和顶部导航栏的"提交的磁链"链接']
        ];
        const optionHost = panel.querySelector('#jip-purify-options');
        options.forEach(item => {
            const row = document.createElement('div');
            row.className = 'jip-purify-item';
            const main = document.createElement('div');
            main.className = 'ht-label-wrap';
            const label = document.createElement('div');
            label.className = 'ht-label ht-label-on';
            label.textContent = item[1];
            const desc = document.createElement('div');
            desc.className = 'ht-desc';
            desc.textContent = item[2];
            main.append(label,desc);
            const input = document.createElement('input');
            input.type = 'checkbox';
            input.className = 'jip-purify-toggle';
            input.dataset.key = item[0];
            const switchLabel = document.createElement('label');
            switchLabel.className = 'ht-toggle';
            const track = document.createElement('div');
            track.className = 'ht-slider';
            const thumb = document.createElement('div');
            thumb.className = 'ht-thumb';
            track.appendChild(thumb);
            switchLabel.append(input,track);
            const inner = document.createElement('div');
            inner.className = 'ht-row';
            inner.append(main,switchLabel);
            row.appendChild(inner);
            optionHost.appendChild(row);
        });

        const $ = selector => panel.querySelector(selector);
        const setToggle = (inputId,sliderId,thumbId,on) => {
            const input = $('#'+inputId), slider = $('#'+sliderId), thumb = $('#'+thumbId);
            if (input) input.checked = !!on;
            if (slider) slider.className = 'ht-slider ' + (on ? 'ht-slider-on-t' : 'ht-slider-off');
            if (thumb) thumb.className = 'ht-thumb ' + (on ? 'ht-thumb-on' : 'ht-thumb-off');
        };
        const syncMinimizeUI = () => {
            const isEdge = !!config.instantPanelMinimized && config.instantPanelMinStyle === 'edge';
            panel.classList.toggle('ht-docked',isEdge);
            const collapse = $('#ht-collapsible');
            if (collapse) collapse.classList.toggle('minimized',!!config.instantPanelMinimized && !isEdge);
            const minBtn = $('#ht-minimize-btn');
            if (minBtn) {
                minBtn.textContent = config.instantPanelMinimized && !isEdge ? '▲' : '▼';
                minBtn.title = config.instantPanelMinimized && !isEdge ? '展开面板' : '就地收起 / 展开';
            }
            const edgeTab = document.getElementById('ht-edge-tab');
            if (edgeTab) edgeTab.classList.toggle('show',isEdge);
            if (isEdge) panel.setAttribute('aria-hidden','true');
            else panel.removeAttribute('aria-hidden');
        };
        const syncPanel = () => {
            setToggle('ht-translate','ht-slider-t','ht-thumb-t',config.translation);
            setToggle('ht-purify','ht-slider-p','ht-thumb-p',config.purifyPage !== false);
            setToggle('ht-status-marks','ht-slider-s','ht-thumb-s',config.translationStatusMarks);
            const devOn = !!config.developerModeEnabled;
            $('#ht-dev-mode').setAttribute('aria-checked',String(devOn));
            $('#ht-icon-d').className = 'ht-icon ' + (devOn ? 'ht-icon-on-t' : 'ht-icon-off-t');
            $('#ht-label-d').className = 'ht-label ' + (devOn ? 'ht-label-on' : 'ht-label-off');
            $('#ht-slider-d').className = 'ht-slider ' + (devOn ? 'ht-slider-on-t' : 'ht-slider-off');
            $('#ht-thumb-d').className = 'ht-thumb ' + (devOn ? 'ht-thumb-on' : 'ht-thumb-off');
            $('#ht-dev-desc').textContent = devOn ? '已开启，返回设置面板查看开发者选项' : '高级调试与隐私保护';
            $('#jip-dev-options').style.display = devOn ? 'block' : 'none';
            setToggle('jip-dev-net-dict','ht-slider-dev-net-dict','ht-thumb-dev-net-dict',config.devUseNetworkDict);
            setToggle('jip-dev-blur','ht-slider-dev-blur','ht-thumb-dev-blur',config.devBlurCovers);
            $('#jip-dev-net-dict-url-input').value = config.devNetworkDictUrl || '';
            const dictOn = devOn && !!config.devUseNetworkDict;
            $('#jip-dev-net-dict-url-input').disabled = !dictOn;
            $('#jip-dev-net-dict-load').disabled = !dictOn;
            $('#jip-dev-net-dict-url').classList.toggle('enabled',dictOn);
            $('#ht-purify-desc').textContent = config.purifyPage === false ? '已暂停净化；各子选项设置仍会保留。' : '隐藏广告推广区块';
            panel.querySelectorAll('.jip-purify-toggle').forEach(input => {
                input.checked = !!config[input.dataset.key];
                input.disabled = config.purifyPage === false;
                input.closest('.jip-purify-item').classList.toggle('is-disabled',input.disabled);
                const track = input.nextElementSibling;
                if (track) track.className = 'ht-slider ' + (input.checked ? 'ht-slider-on-t' : 'ht-slider-off');
                if (track && track.firstElementChild) track.firstElementChild.className = 'ht-thumb ' + (input.checked ? 'ht-thumb-on' : 'ht-thumb-off');
            });
            $('#ht-st-legend').classList.toggle('show',!!config.msStatusLegendOpen);
            $('#ht-st-legend-btn').classList.toggle('on',!!config.msStatusLegendOpen);
            renderMsTranslationStats();
            syncMinimizeUI();
        };

        const applyDevMode = enabled => {
            const wasEnabled = !!config.developerModeEnabled;
            config.developerModeEnabled = !!enabled;
            if (config.developerModeEnabled && !wasEnabled) {
                config.devUseNetworkDict = false;
                config.devBlurCovers = true;
                networkTranslations = Object.create(null);
                rebuildActiveTranslations();
            } else if (!config.developerModeEnabled && wasEnabled) {
                config.devUseNetworkDict = false;
                config.devBlurCovers = false;
                networkTranslations = Object.create(null);
                rebuildActiveTranslations();
                refreshLocalDictionaryTranslations();
            }
            saveConfig();
            syncPanel();
            applyDevCoverBlur();
        };

        const header = $('#ht-header');
        const collapsible = $('#ht-collapsible');
        const minBtn = $('#ht-minimize-btn');
        const edgeTab = document.createElement('div');
        edgeTab.id = 'ht-edge-tab';
        edgeTab.setAttribute('role','button');
        edgeTab.tabIndex = 0;
        edgeTab.setAttribute('aria-label','展开面板（可上下拖动）');
        edgeTab.innerHTML = '<span class="ht-et-flag"></span><svg class="ht-et-chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5L5.5 8l4.5 4.5"/></svg><span class="ht-et-grip"><i></i><i></i><i></i></span><span class="ht-et-tip">展开面板 · 可拖动</span>';
        document.body.appendChild(edgeTab);
        const clampEdgeY = (top,height) => Math.max(8,Math.min(window.innerHeight-height-8,top));
        const applyEdgeSide = side => {
            config.instantPanelEdgeSide = side;
            edgeTab.classList.toggle('side-left',side === 'left');
            edgeTab.classList.toggle('side-right',side !== 'left');
        };
        const placeEdgeTab = () => {
            const h = edgeTab.offsetHeight || 80;
            edgeTab.style.top = clampEdgeY(config.instantPanelEdgeY * window.innerHeight - h/2,h) + 'px';
            applyEdgeSide(config.instantPanelEdgeSide || 'right');
        };
        const playEdgeEnter = () => {
            edgeTab.classList.remove('enter');
            void edgeTab.offsetWidth;
            edgeTab.classList.add('enter');
        };
        edgeTab.addEventListener('animationend',e => { if(e.target === edgeTab) edgeTab.classList.remove('enter'); });
        const dockToEdge = () => {
            const rect = panel.getBoundingClientRect();
            config.instantPanelEdgeSide = (rect.left+rect.width/2) < window.innerWidth/2 ? 'left' : 'right';
            config.instantPanelEdgeY = Math.max(.12,Math.min(.88,(rect.top+rect.height/2)/window.innerHeight));
            config.instantPanelMinimized = true;
            config.instantPanelMinStyle = 'edge';
            saveConfig();
            syncMinimizeUI();
            placeEdgeTab();
            playEdgeEnter();
        };
        const undockFromEdge = () => {
            config.instantPanelMinimized = false;
            config.instantPanelMinStyle = 'collapse';
            saveConfig();
            syncMinimizeUI();
            edgeTab.classList.remove('enter','dragging');
        };

        const cluster = document.createElement('div');
        cluster.id = 'ht-min-cluster';
        header.insertBefore(cluster,minBtn);
        cluster.appendChild(minBtn);
        const edgeBtn = document.createElement('button');
        edgeBtn.type = 'button';
        edgeBtn.id = 'ht-edge-btn';
        edgeBtn.title = '吸附侧边（自动选最近边）';
        edgeBtn.setAttribute('aria-label','吸附侧边');
        edgeBtn.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3v10"/><path d="M3 8h7"/><path d="M7.5 5.5L10 8l-2.5 2.5"/></svg>';
        cluster.appendChild(edgeBtn);
        const hint = $('#ht-hint');
        const hintText = hint.textContent;
        cluster.addEventListener('pointerenter',() => { hint.textContent='左：就地收起 · 右：吸附侧边'; });
        cluster.addEventListener('pointerleave',() => { hint.textContent=hintText; });
        edgeBtn.addEventListener('click',e => { e.stopPropagation(); dockToEdge(); });
        minBtn.addEventListener('click',e => {
            e.stopPropagation();
            config.instantPanelMinimized = !(config.instantPanelMinimized && config.instantPanelMinStyle === 'collapse');
            config.instantPanelMinStyle = 'collapse';
            saveConfig();
            syncMinimizeUI();
        });

        // 关于页面沿用 linshi3：进入前暂存收起模式，返回时恢复。
        const aboutPage = $('#ht-about');
        const bodyPage = $('#ht-body');
        const footerBar = $('#ht-footer');
        const headerBar = $('#ht-header');
        let wasMinimizedBeforeAbout = false;
        let minStyleBeforeAbout = 'collapse';
        const showAbout = () => {
            wasMinimizedBeforeAbout = !!config.instantPanelMinimized;
            minStyleBeforeAbout = config.instantPanelMinStyle || 'collapse';
            if (wasMinimizedBeforeAbout) {
                config.instantPanelMinimized = false;
                config.instantPanelMinStyle = 'collapse';
                syncMinimizeUI();
            }
            headerBar.style.display = 'none';
            bodyPage.style.display = 'none';
            footerBar.style.display = 'none';
            aboutPage.classList.add('visible');
            collapsible.classList.remove('minimized');
        };
        const showSettings = () => {
            aboutPage.classList.remove('visible');
            headerBar.style.display = '';
            bodyPage.style.display = '';
            footerBar.style.display = '';
            if (wasMinimizedBeforeAbout) {
                config.instantPanelMinimized = true;
                config.instantPanelMinStyle = minStyleBeforeAbout;
                syncMinimizeUI();
                if (minStyleBeforeAbout === 'edge') placeEdgeTab();
                saveConfig();
            }
            wasMinimizedBeforeAbout = false;
            minStyleBeforeAbout = 'collapse';
        };
        $('#ht-logo').addEventListener('click',e => { e.stopPropagation(); showAbout(); });
        $('#ht-about-back').addEventListener('click',showSettings);

        // 主面板开关。
        $('#ht-translate').addEventListener('change',e => {
            instantTranslationGeneration++;
            config.translation = e.target.checked;
            saveConfig();
            if (config.translation) {
                translationStatus.success = runTranslation();
                if (!translationStatus.success) setupAutoRetry();
                translateTextNodes(document.body);
                translatePlaceholders();
                translateTitle();
                translateButtonValues();
                translateTooltipAttributes();
                translateTitleAttributes();
                translateDataConfirmAttributes();
                setTimeout(runMsTranslation,0);
            } else {
                clearTimeout(msAutoRetryTimer);
                msAutoRetryRound = 0;
                restoreInstantTranslations();
            }
            syncPanel();
        });
        $('#ht-purify').addEventListener('change',e => {
            config.purifyPage = e.target.checked;
            saveConfig();
            applyInstantPurifySettings();
            syncPanel();
        });
        $('#ht-status-marks').addEventListener('change',e => {
            config.translationStatusMarks = e.target.checked;
            saveConfig();
            refreshMsStatusDecorations();
            syncPanel();
        });

        // 开发者模式只在 About 页面中出现。
        $('#ht-dev-mode').addEventListener('click',e => { e.stopPropagation(); applyDevMode(!config.developerModeEnabled); });
        $('#ht-row-dev').addEventListener('click',e => {
            if (e.target.closest && e.target.closest('#ht-dev-mode,a,button,input,select,textarea')) return;
            applyDevMode(!config.developerModeEnabled);
        });

        // 开发者子选项仍即时生效。
        $('#jip-dev-net-dict').addEventListener('change',async e => {
            config.devUseNetworkDict = e.target.checked;
            if (!config.devUseNetworkDict) {
                networkTranslations = Object.create(null);
                refreshLocalDictionaryTranslations();
            } else if (config.devNetworkDictUrl) {
                const loaded = await loadNetworkDict(config.devNetworkDictUrl);
                if (!loaded) {
                    config.devUseNetworkDict = false;
                    networkTranslations = Object.create(null);
                    refreshLocalDictionaryTranslations();
                }
            }
            saveConfig();
            syncPanel();
            if (config.devUseNetworkDict && config.translation) setTimeout(runMsTranslation,0);
        });
        $('#jip-dev-net-dict-url-input').addEventListener('change',e => { config.devNetworkDictUrl=e.target.value.trim(); saveConfig(); });
        $('#jip-dev-net-dict-load').addEventListener('click',async () => {
            const url = ($('#jip-dev-net-dict-url-input').value || '').trim();
            if (!/\.(txt|json)(?:$|\?)/i.test(url)) { alert('网络词库 URL 必须以 .txt 或 .json 结尾'); return; }
            config.devNetworkDictUrl=url; saveConfig();
            if (config.devUseNetworkDict) {
                const loaded=await loadNetworkDict(url);
                if (!loaded) { config.devUseNetworkDict=false; networkTranslations=Object.create(null); refreshLocalDictionaryTranslations(); saveConfig(); syncPanel(); }
            } else alert('URL 已保存。开启「使用网络词库」后加载。');
        });
        $('#jip-dev-blur').addEventListener('change',e => { config.devBlurCovers=e.target.checked; saveConfig(); applyDevCoverBlur(); });

        panel.querySelectorAll('.jip-purify-toggle').forEach(input => {
            input.addEventListener('change',() => { config[input.dataset.key]=input.checked; saveConfig(); applyInstantPurifySettings(); syncPanel(); });
        });
        $('#jip-purify-details').addEventListener('click',() => { $('#jip-main-view').style.display='none'; $('#jip-purify-view').style.display='block'; $('#ht-body').scrollTop=0; });
        $('#jip-purify-back').addEventListener('click',() => { $('#jip-purify-view').style.display='none'; $('#jip-main-view').style.display='block'; });
        $('#ht-st-legend-btn').addEventListener('click',() => {
            config.msStatusLegendOpen=!config.msStatusLegendOpen;
            $('#ht-st-legend').classList.toggle('show',!!config.msStatusLegendOpen);
            $('#ht-st-legend-btn').classList.toggle('on',!!config.msStatusLegendOpen);
            saveConfig();
        });
        $('#ht-retry-btn').addEventListener('click',() => retryFailedMsTranslations(true));

        // 侧边把手上下拖动，越过屏幕中线自动换边，点击时恢复面板。
        let edgePointerId=null, edgeMoved=false, edgeDownX=0, edgeDownY=0, edgeStartTop=0;
        edgeTab.addEventListener('pointerdown',e => {
            if (e.pointerType==='mouse' && e.button!==0) return;
            edgePointerId=e.pointerId; edgeMoved=false; edgeDownX=e.clientX; edgeDownY=e.clientY; edgeStartTop=edgeTab.offsetTop;
            try { edgeTab.setPointerCapture(edgePointerId); } catch(e) {}
        });
        edgeTab.addEventListener('pointermove',e => {
            if (e.pointerId!==edgePointerId) return;
            const dx=e.clientX-edgeDownX, dy=e.clientY-edgeDownY;
            if (!edgeMoved && Math.hypot(dx,dy)<5) return;
            if (!edgeMoved) { edgeMoved=true; edgeTab.classList.add('dragging'); }
            const h=edgeTab.offsetHeight, top=clampEdgeY(edgeStartTop+dy,h);
            edgeTab.style.top=top+'px';
            config.instantPanelEdgeY=(top+h/2)/window.innerHeight;
            applyEdgeSide(e.clientX<window.innerWidth/2?'left':'right');
        });
        const endEdgeDrag=e => {
            if (e.pointerId!==edgePointerId) return;
            try { edgeTab.releasePointerCapture(edgePointerId); } catch(e) {}
            edgePointerId=null; edgeTab.classList.remove('dragging');
            if (edgeMoved) saveConfig();
            setTimeout(() => { edgeMoved=false; },0);
        };
        edgeTab.addEventListener('pointerup',endEdgeDrag);
        edgeTab.addEventListener('pointercancel',endEdgeDrag);
        edgeTab.addEventListener('click',e => { if (edgeMoved) { e.stopPropagation(); e.preventDefault(); return; } undockFromEdge(); });
        edgeTab.addEventListener('keydown',e => {
            if (e.key==='Enter' || e.key===' ') { e.preventDefault(); undockFromEdge(); }
            else if (e.key==='ArrowUp' || e.key==='ArrowDown') {
                e.preventDefault();
                config.instantPanelEdgeY=Math.max(.08,Math.min(.92,config.instantPanelEdgeY+(e.key==='ArrowUp'?-.04:.04)));
                placeEdgeTab(); saveConfig();
            }
        });

        // 头部拖动，左侧 Logo 与右侧按钮簇保持独立点击。
        let panelPointerId=null, dragStartX=0, dragStartY=0, panelStartLeft=0, panelStartBottom=0;
        header.addEventListener('pointerdown',e => {
            if (e.target.closest && e.target.closest('#ht-logo,#ht-min-cluster,button,input,label')) return;
            if (e.pointerType==='mouse' && e.button!==0) return;
            panelPointerId=e.pointerId; dragStartX=e.clientX; dragStartY=e.clientY; panelStartLeft=panel.offsetLeft;
            const parsed=parseInt(panel.style.bottom,10);
            panelStartBottom=Number.isFinite(parsed)?parsed:config.instantPanelPosition.bottom;
            try { header.setPointerCapture(panelPointerId); } catch(e) {}
        });
        header.addEventListener('pointermove',e => {
            if (e.pointerId!==panelPointerId) return;
            const dx=e.clientX-dragStartX, dy=e.clientY-dragStartY;
            const left=Math.max(0,Math.min(window.innerWidth-panel.offsetWidth,panelStartLeft+dx));
            const bottom=Math.max(0,Math.min(window.innerHeight-panel.offsetHeight,panelStartBottom-dy));
            panel.style.left=left+'px'; panel.style.bottom=bottom+'px';
            config.instantPanelPosition={left,bottom};
        });
        const endPanelDrag=e => { if(e.pointerId!==panelPointerId)return; panelPointerId=null; saveConfig(); };
        header.addEventListener('pointerup',endPanelDrag);
        header.addEventListener('pointercancel',endPanelDrag);
        window.addEventListener('resize',() => {
            const left=Math.max(0,Math.min(window.innerWidth-panel.offsetWidth,parseInt(panel.style.left,10)||0));
            const bottom=Math.max(0,Math.min(window.innerHeight-panel.offsetHeight,parseInt(panel.style.bottom,10)||0));
            panel.style.left=left+'px'; panel.style.bottom=bottom+'px';
            config.instantPanelPosition={left,bottom};
            if(config.instantPanelMinimized && config.instantPanelMinStyle==='edge')placeEdgeTab();
            saveConfig();
        });

        const pos=config.instantPanelPosition && Number.isFinite(config.instantPanelPosition.left) &&
            Number.isFinite(config.instantPanelPosition.bottom) ? config.instantPanelPosition : {left:20,bottom:20};
        panel.style.left=pos.left+'px'; panel.style.bottom=pos.bottom+'px';
        applyEdgeSide(config.instantPanelEdgeSide||'right');
        placeEdgeTab();
        syncPanel();
        applyInstantPurifySettings();
    }

    // ==================== 功能实现 ====================  
    
    // ==================== 🚀 弹窗方式打开页面 ====================
 // iframe) 方案，
    // 此处不引入 layui-layer，改为自建 modal + iframe 实现同等效果。
    let jhsDialogStack = [];   // 记录已打开的弹窗层级，支持多层/Esc关闭最上层

    function injectDialogStyles() {
        if (document.getElementById('jhs-dialog-style')) return;
        const style = document.createElement('style');
        style.id = 'jhs-dialog-style';
        style.textContent = `
            .jhs-dialog-shade {
                position: fixed; inset: 0; z-index: 2147483540;
                background: rgba(0, 0, 0, 0.6);
                opacity: 0; transition: opacity 0.2s ease;
            }
            .jhs-dialog-box {
                position: fixed; z-index: 2147483541;
                left: 50%; top: 50%; transform: translate(-50%, -50%);
                width: 85vw; height: 90vh; max-width: 1600px;
                background: #fff; border-radius: 8px; overflow: hidden;
                box-shadow: 0 8px 40px rgba(0, 0, 0, 0.45);
                display: flex; flex-direction: column;
                opacity: 0; transition: opacity 0.2s ease;
            }
            .jhs-dialog-shade.active, .jhs-dialog-box.active { opacity: 1; }
            .jhs-dialog-header {
                flex: 0 0 auto; display: flex; align-items: center; justify-content: space-between;
                padding: 10px 16px; background: #f5f6f8; border-bottom: 1px solid #e3e5e8;
                font-size: 15px; font-weight: 600; color: #333; user-select: none;
            }
            .jhs-dialog-title {
                flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
            }
            .jhs-dialog-close {
                flex: 0 0 auto; margin-left: 12px; width: 28px; height: 28px; line-height: 24px;
                border: 1px solid #ccc; border-radius: 4px; background: #fff; color: #666;
                font-size: 18px; cursor: pointer; text-align: center;
            }
            .jhs-dialog-close:hover { background: #e74c3c; color: #fff; border-color: #e74c3c; }
            .jhs-dialog-frame { flex: 1 1 auto; width: 100%; border: 0; background: #fff; }
        `;
        document.head.appendChild(style);
    }

    // 封面快捷按钮样式：独立注入并置于 <head> 最末尾。
    // 此前这些规则与弹窗样式合并在同一个 style 里，且只在第一次点击封面弹窗时才注入——
    // 刷新后从未调用 injectDialogStyles()，导致暗色主题下 svg path 覆盖规则缺失，
    // 按钮颜色停留在浏览器默认解析的内联 fill（即浅色主题配色）。
    function injectCoverButtonStyles() {
        if (document.getElementById('jhs-cover-btn-style')) return;
        const style = document.createElement('style');
        style.id = 'jhs-cover-btn-style';
        style.textContent = `
            /* 封面快捷按钮：样式对齐 JAV-JHS CoverButtonPlugin（.tool-box span 默认 opacity .3，悬停 1） */
            .box .tags { justify-content: space-between; }
            .jhs-tool-box { flex: 0 0 auto !important; justify-content: flex-end; align-items: center; }
            .jhs-tool-box span{ opacity:.3 }
            .jhs-tool-box span:hover{ opacity:1 }
            .jhs-tool-box .jhs-icon { width: 1.5rem; height: 1.5rem; }
            /* 注意：两条 svg path 规则的特异性必须一致（均为 [data-theme] + 4 类/元素），
               若暗色规则写成 html[data-theme] 而亮色写 [data-theme]，亮色特异性更高会反胜——
               这正是此前"暗色主题下按钮仍是浅色配色"的根因之一 */
            [data-theme="dark"] .jhs-tool-box svg path { fill: white; }
            .jhs-tool-box svg path { fill: blue; }
        `;
        document.head.appendChild(style);
    }

    function closeJhsDialog(index) {
        const entry = jhsDialogStack.find(d => d.index === index);
        if (!entry) return;
        jhsDialogStack = jhsDialogStack.filter(d => d !== entry);
        entry.box.classList.remove('active');
        entry.shade.classList.remove('active');
        setTimeout(() => {
            entry.box.remove();
            entry.shade.remove();
            // 最后一层关闭后恢复 body 滚动
            if (jhsDialogStack.length === 0) {
                document.body.style.overflow = entry.prevOverflow || '';
            }
        }, 200);
    }

 // 打开弹窗页面
    function openPageDialog(url, title, event) {
        if (!url) return;
        // Ctrl/⌘+点击 → 新标签页打开（与原脚本行为一致）
        if (event && (event.ctrlKey || event.metaKey)) {
            window.open(url.includes('http') ? url : window.location.origin + url, '_blank');
            return;
        }
        injectDialogStyles();
 // 演员页不加 hideNav，普通详情页追加 hideNav=1 隐藏导航
        let finalUrl = url;
        if (!/\/actors\/|\/stars?\//.test(url)) {
            finalUrl = url.includes('?') ? `${url}&hideNav=1` : `${url}?hideNav=1`;
        }
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const shade = document.createElement('div');
        shade.className = 'jhs-dialog-shade';
        const box = document.createElement('div');
        box.className = 'jhs-dialog-box';
        const index = Date.now() + Math.floor(Math.random() * 1000);
        box.innerHTML = `
            <div class="jhs-dialog-header">
                <span class="jhs-dialog-title"></span>
                <button class="jhs-dialog-close" title="关闭 (Esc)">×</button>
            </div>
            <iframe class="jhs-dialog-frame" src="${finalUrl}" allow="autoplay; fullscreen"></iframe>
        `;
        box.querySelector('.jhs-dialog-title').textContent = title || finalUrl;
        box.querySelector('.jhs-dialog-close').onclick = () => closeJhsDialog(index);
        shade.onclick = () => closeJhsDialog(index); // shadeClose 默认开启

        document.body.appendChild(shade);
        document.body.appendChild(box);
        requestAnimationFrame(() => {
            shade.classList.add('active');
            box.classList.add('active');
        });
        jhsDialogStack.push({ index, box, shade, prevOverflow });

        // Esc 关闭最上层弹窗
        if (!openPageDialog._escBound) {
            openPageDialog._escBound = true;
            document.addEventListener('keydown', (e) => {
                if (e.key !== 'Escape' && e.keyCode !== 27) return;
                if (jhsDialogStack.length === 0) return;
                const top = jhsDialogStack[jhsDialogStack.length - 1];
                closeJhsDialog(top.index);
            });
        }
    }

 // 列表页拦截「封面图片」点击 → 弹窗打开（bindClick：仅 .item img 触发弹窗，
    // 点击标题/日期/标签等其他位置不做任何拦截，保持网站原生跳转行为）
    function setupDialogOpenDetail() {
        if (!config.dialogOpenDetail) return;
        if (setupDialogOpenDetail._bound) return;
        setupDialogOpenDetail._bound = true;
        document.addEventListener('click', (e) => {
            // 只拦截对 <img> 本身的点击；非图片（标题、meta、空白区域等）一律放行
            const img = e.target && e.target.closest ? e.target.closest('img') : null;
            if (!img) return;
            const item = img.closest('.movie-list .item');
            if (!item) return;
 // 标记按钮、磁力按钮等自定义控件不拦截
            if (e.target.closest('.dl-mark-btn, .meta-buttons, [data-jhs-skip-dialog]')) return;
            const link = item.querySelector('a.box, a[href*="/v/"]');
            if (!link) return;
            const href = link.getAttribute('href') || '';
            if (!/^\/v\//.test(href) && !href.includes('/javdb.com/v/')) return; // 只拦截详情页
            e.preventDefault();
            e.stopPropagation();
            const codeEl = item.querySelector('.video-title strong') || item.querySelector('.title');
            const code = codeEl ? codeEl.textContent.trim() : '';
            openPageDialog(link.href, code, e);
        }, true);
    }

    // ==================== 🚀 悬浮大图 ====================
 // 通用选择器：.cover img（覆盖影片列表与资讯卡片）
    // 覆盖影片列表封面(.movie-list .item .cover img)与资讯页文章卡片封面(a.article-item.box .cover img)等
    class ImageHoverPreview {
        constructor(options = {}) {
            this.config = Object.assign({
 // coverImgSelector：".cover img"，天然覆盖影片列表(.movie-list .item .cover img)
                // 与资讯页文章卡片(a.article-item.box .cover img)等所有带 .cover 的封面图
                selector: '.cover img',
                dataAttribute: 'data-full',
                // 尺寸上限不再固定 1000px（资讯大图常超出屏幕），而是动态取视口的 90%
                maxWidth: Math.floor(window.innerWidth * 0.9),
                maxHeight: Math.floor(window.innerHeight * 0.9),
                offsetX: 20,
                offsetY: 20,
                zIndex: 2147483530,
                transition: 0.2,
                autoAdjustPosition: true
            }, options);
            this.preview = null;
            this.currentTarget = null;
            this.timer = null;
            this.imgElement = null;
            this.boundElements = new WeakSet();
            this._onEnter = (e) => this.handleMouseEnter(e);
            this._onLeave = (e) => this.handleMouseLeave(e);
            this._onMove = (e) => this.handleMouseMove(e);
            this.init();
        }
        init() {
            this.injectStyles();
            this.createPreviewElement();
            this.bindEvents();
        }
        injectStyles() {
            if (document.getElementById('jhs-hover-preview-style')) return;
            const style = document.createElement('style');
            style.id = 'jhs-hover-preview-style';
            style.textContent = `
                .image-hover-preview {
                    position: fixed; display: none;
                    z-index: ${this.config.zIndex};
                    border-radius: 4px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                    overflow: hidden; pointer-events: none;
                    opacity: 0; transition: opacity ${this.config.transition}s ease;
                    background-color: #fff;
                }
                .image-hover-preview.active { opacity: 1; }
                .image-hover-preview img {
                    display: block; object-fit: contain;
                }
                .image-hover-preview.loading::before {
                    content: '加载中...';
                    position: absolute; top: 50%; left: 50%;
                    transform: translate(-50%, -50%);
                    color: #666; font-size: 14px;
                }
            `;
            document.head.appendChild(style);
        }
        createPreviewElement() {
            this.preview = document.createElement('div');
            this.preview.className = 'image-hover-preview';
            document.body.appendChild(this.preview);
        }
        bindEvents() {
            // 使用事件委托绑定在 document 上：油猴脚本 @run-at document-idle 执行时列表早已渲染完毕，
            // 之后翻页/瀑布流动态追加的新封面也能直接生效（不再依赖逐个元素绑定 + MutationObserver 重扫）
            if (this._delegated) return;
            this._delegated = true;
            document.addEventListener('mouseover', (e) => {
                const el = e.target && e.target.closest ? e.target.closest(this.config.selector) : null;
                if (!el || el === this.currentTarget) return;
                this.handleMouseEnter({ currentTarget: el, clientX: e.clientX, clientY: e.clientY });
            }, true);
            document.addEventListener('mousemove', (e) => {
                const el = e.target && e.target.closest ? e.target.closest(this.config.selector) : null;
                if (!el || el !== this.currentTarget) return;
                this.handleMouseMove({ clientX: e.clientX, clientY: e.clientY });
            }, true);
            document.addEventListener('mouseout', (e) => {
                const el = e.target && e.target.closest ? e.target.closest(this.config.selector) : null;
                if (!el || el !== this.currentTarget) return;
                // 仍在同一封面内部移动（如从 img 移到其子层）不隐藏
                const to = e.relatedTarget;
                if (to && to.closest && to.closest(this.config.selector) === el) return;
                this.handleMouseLeave();
            }, true);
        }
 // 计算高清大图地址
        getBigImageUrl(imgEl) {
            let imgUrl = imgEl.getAttribute(this.config.dataAttribute) || '';
            if (!imgUrl) {
                const src = imgEl.currentSrc || imgEl.src || imgEl.getAttribute('src') || '';
                if (!src || /nopic|placeholder/i.test(src)) return '';
 // JavDB 通用规则：URL 中的 thumbs 路径替换为 covers
                // 影片封面: .../thumbs/g/001/abc_s.jpg → .../covers/g/001/abc.jpg
                // 资讯图片: .../articles/images/... 本身即原图，直接使用 src
                if (/thumbs/.test(src)) {
                    imgUrl = src.replace('thumbs', 'covers').replace(/_s\.([a-z]+)(\?.*)?$/i, '.$1$2');
                } else {
                    imgUrl = src;
                }
            }
            return imgUrl === imgEl.src ? imgUrl : (imgUrl || imgEl.src);
        }
        handleMouseEnter(e) {
            clearTimeout(this.timer);
            this.currentTarget = e.currentTarget;
            const imgUrl = this.getBigImageUrl(this.currentTarget);
            if (!imgUrl) return;
            this.preview.innerHTML = '';
            this.preview.classList.add('loading');
            this.preview.style.display = 'block';
            this.preview.classList.remove('active');
            const img = new Image();
            img.onload = () => {
                if (this.currentTarget !== e.currentTarget) return; // 鼠标已移开
                this.preview.classList.remove('loading');
                this.preview.innerHTML = `<img src="${imgUrl}" alt="预览图">`;
                this.imgElement = this.preview.querySelector('img');
                const { width, height } = this.calculateImageSize(img);
                this.preview.style.width = `${width}px`;
                this.preview.style.height = `${height}px`;
                void this.preview.offsetHeight;
                this.preview.classList.add('active');
                this.handleMouseMove(e);
            };
            img.onerror = () => {
                this.preview.classList.remove('loading');
                this.preview.innerHTML = '<div style="padding:10px;color:#f00;">图片加载失败</div>';
            };
            img.src = imgUrl;
        }
        calculateImageSize(img) {
            // 每次计算时动态取当前视口尺寸（窗口缩放后也能适应），最大不超过视口的 90%
            const maxW = Math.floor(window.innerWidth * 0.9);
            const maxH = Math.floor(window.innerHeight * 0.9);
            let width = img.naturalWidth, height = img.naturalHeight;
            if (width > maxW || height > maxH) {
                const ratio = Math.min(maxW / width, maxH / height);
                width *= ratio;
                height *= ratio;
            }
            // 兜底：即使比例计算有误差，也绝不允许超过视口可用范围
            width = Math.min(width, maxW);
            height = Math.min(height, maxH);
            return { width: Math.round(width), height: Math.round(height) };
        }
        handleMouseMove(e) {
            if (!this.currentTarget || !this.preview.classList.contains('active')) return;
            const { offsetX, offsetY } = this.config;
            let left = e.clientX + offsetX, top = e.clientY + offsetY;
            if (this.config.autoAdjustPosition) {
                const pw = this.preview.offsetWidth, ph = this.preview.offsetHeight;
                const vw = window.innerWidth, vh = window.innerHeight;
                // 先尝试常规位置（鼠标右下），越界则翻转到左上
                if (left + pw > vw) left = e.clientX - pw - offsetX;
                if (top + ph > vh) top = e.clientY - ph - offsetY;
                // 翻转后仍越界（如图几乎占满视口）：直接夹紧到视口内，保证完整可见不超出屏幕
                left = Math.max(0, Math.min(left, vw - pw));
                top = Math.max(0, Math.min(top, vh - ph));
            }
            this.preview.style.left = `${left}px`;
            this.preview.style.top = `${top}px`;
        }
        handleMouseLeave() {
            this.preview.classList.remove('active');
            this.preview.style.display = 'none';
            this.currentTarget = null;
            this.imgElement = null;
        }
        destroy() {
            this.preview && this.preview.parentNode && this.preview.parentNode.removeChild(this.preview);
        }
    }

    let imageHoverPreviewObj = null;
    function initHoverBigImg() {
        if (!config.hoverBigImg) return;
        if (imageHoverPreviewObj) {
            imageHoverPreviewObj.bindEvents(); // 事件委托模式，幂等，仅确保已绑定
        } else {
            imageHoverPreviewObj = new ImageHoverPreview();
        }
    }

    // ==================== 🚀 长缩略图 / 更高画质预览视频 / 封面快捷按钮 ====================

 // 画质选项表
    const QUALITY_OPTIONS = [
        { id: 'video-sm_s',  quality: 'sm_s',  text: '旧视频源-低画质 (240p)',          canSelect: false },
        { id: 'video-dm_s',  quality: 'dm_s',  text: '旧视频源-中画质 (360p)',          canSelect: false },
        { id: 'video-dmb_s', quality: 'dmb_s', text: '旧视频源-中画质 (480p)',          canSelect: false },
        { id: 'video-mmb',   quality: 'mmb',   text: '中画质 (432p)',                   canSelect: true  },
        { id: 'video-mhb',   quality: 'mhb',   text: '高画质 (576p)',                   canSelect: true  },
        { id: 'video-hmb',   quality: 'hmb',   text: 'HD (720p)',                       canSelect: true  },
        { id: 'video-hhb',   quality: 'hhb',   text: 'FullHD (1080p)',                  canSelect: true  },
        { id: 'video-hhbs',  quality: 'hhbs',  text: 'FullHD (1080p60fps)',             canSelect: true  },
        { id: 'video-4k',    quality: '4k',    text: '4K (2160p)',                      canSelect: true  },
        { id: 'video-4ks',   quality: '4ks',   text: '4K (2160p60fps)',                 canSelect: true  }
    ];

 // 默认画质不可用时按优先级降级
    function selectDefaultQuality(dmmVideoQualityList, intendedDefault) {
        if (!dmmVideoQualityList || dmmVideoQualityList.length === 0) return null;
        const availableSet = new Set(dmmVideoQualityList);
        if (availableSet.has(intendedDefault)) return intendedDefault;
        const priorityOrder = QUALITY_OPTIONS.map(o => o.quality).reverse();
        for (const quality of priorityOrder) {
            if (availableSet.has(quality)) return quality;
        }
        return dmmVideoQualityList[0];
    }

     // 直接搬运 JAV-JHS gmHttp.gmRequest + utils.retry：默认超时 5s、重试 3 次、瞬时失败立即重试（无退避等待）。
    // 此前自研的"15s 超时+重试1次+800ms 退避"版本在 DMM API 偶发失败时整链路耗时成倍放大，是详情页预览视频加载卡顿的根因之一。
    async function jhsRetry(fun, tryCount = 3) {
        let runCount = 0;
        while (runCount < tryCount) {
            try {
                const result = await fun();
                return result;
            } catch (e) {
                let errorString = (e && e.message) || String(e);
                if (errorString.startsWith('Error: ')) errorString = errorString.replace('Error: ', '');
                if (errorString.includes('Just a moment') || errorString.includes('重定向') ||
                    errorString.toLowerCase().includes('404 page not found') ||
                    errorString.toLowerCase().includes('已過期') ||
                    errorString.toLowerCase().includes('404 not found')) throw e;
                runCount++;
                if (runCount === tryCount) throw e;
            }
        }
    }

    async function gmHttpGet(url, headers = {}) {
        return await jhsRetry(() => new Promise((resolve, reject) => {
            GM_xmlhttpRequest({
                method: 'GET',
                url: url,
                headers: headers,
                timeout: 5000,
                onload: response => {
                    try {
                        if (response.status >= 200 && response.status < 300) {
                            if (response.responseText) {
                                try { resolve(JSON.parse(response.responseText)); }
                                catch (e) { resolve(response.responseText); }
                            } else resolve(response.responseText || response);
                        } else {
                            reject(new Error('请求发生错误 ' + response.status));
                        }
                    } catch (e) { reject(e); }
                },
                onerror: error => reject(new Error((error && error.error) || '网络错误')),
                ontimeout: () => reject(new Error('请求超时: ' + url))
            });
        }), 3);
    }

 // 简易提示条
    function jhsToast(msg) {
        const t = document.createElement('div');
        t.textContent = msg;
        t.style.cssText = 'position:fixed;top:70px;left:50%;transform:translateX(-50%);z-index:2147483646;' +
            'background:rgba(220,50,50,0.92);color:#fff;padding:8px 18px;border-radius:6px;font-size:14px;';
        document.body.appendChild(t);
        setTimeout(() => t.remove(), 3000);
    }

 // 全屏图片查看器（长缩略图）：鼠标始终为抓手，可按住自由拖动图片查看
    function showImageViewer(imgUrlOrEl) {
        const imgUrl = typeof imgUrlOrEl === 'string'
            ? imgUrlOrEl
            : (imgUrlOrEl && (imgUrlOrEl.currentSrc || imgUrlOrEl.src || imgUrlOrEl.getAttribute('src')));
        if (!imgUrl) return;
        const old = document.getElementById('jhs-lightbox');
        if (old) old.remove();
        const box = document.createElement('div');
        box.id = 'jhs-lightbox';
        box.innerHTML = `
            <div class="jhs-lightbox-toolbar">
                <button data-act="zoom-in" title="放大">＋</button>
                <button data-act="zoom-out" title="缩小">－</button>
                <button data-act="reset" title="重置">↺</button>
                <button data-act="close" title="关闭 (Esc)">×</button>
            </div>
            <div class="jhs-lightbox-stage"><img src="${imgUrl}" alt="长缩略图" draggable="false"></div>
        `;
        document.head.insertAdjacentHTML('beforeend', `<style>
            /* 抓手光标覆盖整个查看器区域（背景/舞台/图片），鼠标任何位置都显示抓手 */
            #jhs-lightbox, #jhs-lightbox .jhs-lightbox-stage, #jhs-lightbox .jhs-lightbox-stage img { cursor: grab; }
            #jhs-lightbox.jhs-dragging, #jhs-lightbox.jhs-dragging * { cursor: grabbing !important; user-select: none; }
            #jhs-lightbox { position: fixed; inset: 0; z-index: 2147483645; background: rgba(0,0,0,0.92); overflow: auto; }
            #jhs-lightbox .jhs-lightbox-stage { min-height: 100%; display: flex; align-items: center; justify-content: center; padding: 20px; box-sizing: border-box; }
            #jhs-lightbox .jhs-lightbox-stage img { max-width: none; width: auto; height: auto; -webkit-user-drag: none; }
            #jhs-lightbox .jhs-lightbox-toolbar { position: fixed; top: 10px; right: 16px; z-index: 1; display: flex; gap: 8px; }
            #jhs-lightbox .jhs-lightbox-toolbar button { width: 34px; height: 34px; border: 1px solid #666; border-radius: 6px;
                background: rgba(40,40,40,0.85); color: #eee; font-size: 17px; cursor: pointer; }
            #jhs-lightbox .jhs-lightbox-toolbar button:hover { background: #3273dc; border-color: #3273dc; }
        </style>`);
        document.body.appendChild(box);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const img = box.querySelector('img');
        let scale = 1;
        // 直接以宽高渲染（transform:scale 不改变布局盒，缩放后可滚动区域与视觉错位，会导致画面"整体偏上"）
        const setScale = (v) => {
            scale = Math.min(Math.max(v, 0.1), 8);
            img.style.width = Math.round((img.naturalWidth || window.innerWidth) * scale) + 'px';
            img.style.height = Math.round((img.naturalHeight || window.innerHeight) * scale) + 'px';
        };
        // 初始适配：按 90% 视口等比缩小；小图保持原始高清尺寸并由容器居中
        const fitImage = () => {
            const vw = window.innerWidth * 0.9, vh = window.innerHeight * 0.9;
            const w = img.naturalWidth || vw, h = img.naturalHeight || vh;
            setScale(Math.min(1, vw / w, vh / h));
        };
        img.onload = fitImage;
        if (img.complete && img.naturalWidth) fitImage();
        const close = () => {
            box.remove();
            document.body.style.overflow = prevOverflow || '';
            document.removeEventListener('keydown', onKey);
        };
        const onKey = (e) => { if (e.key === 'Escape') close(); };
        document.addEventListener('keydown', onKey);
        box.querySelector('.jhs-lightbox-toolbar').addEventListener('click', (e) => {
            const act = e.target.getAttribute('data-act');
            if (!act) return;
            if (act === 'zoom-in')  setScale(scale * 1.25);
            if (act === 'zoom-out') setScale(scale / 1.25);
            if (act === 'reset')    fitImage();
            if (act === 'close')    close();
        });
        // 滚轮缩放：在查看器任意位置都生效（不再只绑定在 img 上）
        box.addEventListener('wheel', (e) => {
            e.preventDefault();
            setScale(scale * (e.deltaY < 0 ? 1.1 : 0.9));
        }, { passive: false });

        // 自由拖动查看：在整个查看器区域按下即可拖拽（图片/背景/舞台均可）。
        // 关键修复：改为对图片施加 translate 位移（而非依赖容器 scroll）——
        // 容器 scroll 会被内容边界钳制，无法把图拖出屏幕外；translate 无边界限制，
        // 可像 JAV-JHS 一样任意方向自由拖动、甚至完全拖出屏幕。
        let tx = 0, ty = 0;
        const applyTransform = () => { img.style.transform = `translate(${tx}px, ${ty}px)`; };
        let dragState = null;
        let dragged = false;
        box.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return;
            if (e.target.closest && e.target.closest('.jhs-lightbox-toolbar')) return; // 工具条按钮不参与拖拽
            e.preventDefault();
            dragState = { x: e.clientX, y: e.clientY, ox: tx, oy: ty };
            dragged = false;
            box.classList.add('jhs-dragging');
        });
        window.addEventListener('mousemove', (e) => {
            if (!dragState) return;
            const dx = e.clientX - dragState.x, dy = e.clientY - dragState.y;
            if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragged = true;
            tx = dragState.ox + dx;
            ty = dragState.oy + dy;
            applyTransform();
        });
        window.addEventListener('mouseup', () => {
            dragState = null;
            box.classList.remove('jhs-dragging');
        });
        // 点击空白背景关闭（拖拽后不关闭）
        box.addEventListener('click', (e) => {
            if (dragged) { dragged = false; return; }
            if (e.target === box || e.target.classList.contains('jhs-lightbox-stage')) close();
        });

        // 触屏：单指自由拖动（与鼠标一致，translate 位移，可拖出屏幕）
        let touchState = null;
        box.addEventListener('touchstart', (e) => {
            if (e.touches.length !== 1) return;
            if (e.target.closest && e.target.closest('.jhs-lightbox-toolbar')) return;
            const t = e.touches[0];
            touchState = { x: t.clientX, y: t.clientY, ox: tx, oy: ty };
        }, { passive: true });
        box.addEventListener('touchmove', (e) => {
            if (!touchState || e.touches.length !== 1) return;
            const t = e.touches[0];
            tx = touchState.ox + (t.clientX - touchState.x);
            ty = touchState.oy + (t.clientY - touchState.y);
            applyTransform();
            e.preventDefault();
        }, { passive: false });
        box.addEventListener('touchend', () => { touchState = null; });
    }

 // ---------- 长缩略图 ----------
    const SCREENSHOT_CACHE_KEY = 'jhs_screenShot';

    // 与 JHS 7.0.3 的 JavStore URL 规范化保持一致：
    // JavStore 主域及其子域的 HTTP 图片地址统一升级为 HTTPS，避免 HTTPS 页面混合内容拦截。
    function normalizeJavStoreImageUrl(raw, baseUrl = '') {
        if (!raw) return '';
        try {
            const url = new URL(String(raw).trim(), baseUrl || undefined);
            if (!['http:', 'https:'].includes(url.protocol)) return '';
            const hostname = url.hostname.toLowerCase();
            if (url.protocol === 'http:' &&
                (hostname === 'javstore.net' || hostname.endsWith('.javstore.net'))) {
                url.protocol = 'https:';
            }
            return url.href;
        } catch (e) {
            return '';
        }
    }

    // URL 合法不代表图片仍然存在：旧版 JavStore /images/<hash>.jpg 可能已经失效。
    function probeJavStoreImage(url, timeout = 8000) {
        return new Promise(resolve => {
            if (!url) return resolve(false);
            const image = new Image();
            let settled = false;
            const timer = setTimeout(() => finish(false), timeout);
            const finish = ok => {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                image.onload = null;
                image.onerror = null;
                resolve(!!ok);
            };
            image.onload = () => finish(image.naturalWidth > 0 && image.naturalHeight > 0);
            image.onerror = () => finish(false);
            image.src = url;
        });
    }

    function invalidateScreenshotCache(carNum, expectedUrl = '') {
        try {
            const cache = JSON.parse(localStorage.getItem(SCREENSHOT_CACHE_KEY) || '{}');
            const current = normalizeJavStoreImageUrl(cache[carNum]);
            const expected = normalizeJavStoreImageUrl(expectedUrl);
            if (!current || !expected || current === expected) {
                delete cache[carNum];
                localStorage.setItem(SCREENSHOT_CACHE_KEY, JSON.stringify(cache));
            }
        } catch (e) {}
    }


    async function getJavStoreScreenShot(carNum) {
        const normalizeCode = value => {
            let code = String(value || '').normalize('NFKC').toUpperCase()
                .replace(/[‐‑‒–—―﹘﹣－]/g, '-').trim();
            const fc2 = code.match(/^FC2[\s_-]*(?:PPV[\s_-]*)?(\d+)$/);
            if (fc2) return 'FC2-' + fc2[1];
            return code.replace(/[\s_-]+/g, '');
        };
        const expectedCode = normalizeCode(carNum);
        if (!expectedCode) throw new Error('JavStore 番号无效: ' + carNum);

        const extractCodes = value => {
            const normalized = String(value || '').normalize('NFKC')
                .replace(/[‐‑‒–—―﹘﹣－]/g, '-').toUpperCase();
            const pattern = /(?<![A-Z0-9])(?:FC2[\s_-]*(?:PPV[\s_-]*)?\d+|(?:[A-Z]{2,10}|\d{1,3}[A-Z]{2,8})[\s_-]*\d{2,}|\d{6}[\s_-]+\d{2,})(?![A-Z0-9])/g;
            return [...normalized.matchAll(pattern)]
                .map(match => normalizeCode(match[0]))
                .filter(code => !/^(?:[HX]26[45]|HEVC\d+|CD\d+|DISC\d+|PART\d+)$/.test(code));
        };
        const getSafeUrl = (raw, baseUrl, javStoreOnly = false) => {
            if (!raw || /^[?#]/.test(String(raw).trim())) return null;
            try {
                const url = new URL(String(raw).trim(), baseUrl);
                if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.port) return null;
                const host = url.hostname.toLowerCase();
                if (javStoreOnly && !(host === 'javstore.net' || host.endsWith('.javstore.net'))) return null;
                if (url.protocol === 'http:' && (host === 'javstore.net' || host.endsWith('.javstore.net'))) {
                    url.protocol = 'https:';
                }
                return url;
            } catch (e) {
                return null;
            }
        };
        const hasOnlyExpectedCode = values => {
            const codes = values.flatMap(value => extractCodes(value));
            return codes.includes(expectedCode) && codes.every(code => code === expectedCode);
        };
        const queryCode = (() => {
            const fc2 = String(carNum).match(/^FC2[\s_-]*(?:PPV[\s_-]*)?(\d+)$/i);
            return fc2 ? 'FC2-PPV-' + fc2[1] : String(carNum).trim();
        })();
        const searchUrl = 'https://javstore.net/search?q=' + encodeURIComponent(queryCode);
        const searchHtml = await gmHttpGet(searchUrl);
        if (typeof searchHtml !== 'string') throw new Error('JavStore 搜索响应不是 HTML');
        const searchDoc = new DOMParser().parseFromString(searchHtml, 'text/html');

        const detailCandidates = [];
        const seenDetails = new Set();
        for (const anchor of searchDoc.querySelectorAll('a[href]')) {
            if (anchor.closest('aside, nav, header, footer')) continue;
            const detailUrl = getSafeUrl(anchor.getAttribute('href'), searchUrl, true);
            if (!detailUrl) continue;
            const path = decodeURIComponent(detailUrl.pathname);
            const isKnownCard = anchor.matches('main .grid a');
            if (!/-pn\.html$/i.test(detailUrl.pathname) && !isKnownCard) continue;

            // 对齐 JHS：番号必须来自详情链接路径、卡片标题/文本或卡片图片线索；
            // 若卡片同时出现其他番号，则拒绝，不能再按 URL 子串取第一个结果。
            const title = anchor.querySelector('h3')?.textContent || anchor.textContent || '';
            const imageHints = [...anchor.querySelectorAll('img')].flatMap(img => [
                img.getAttribute('src') || img.getAttribute('data-src') || '',
                img.getAttribute('alt') || '',
                img.getAttribute('title') || ''
            ]);
            const hints = [path, title, anchor.getAttribute('title') || '', ...imageHints];
            if (!hasOnlyExpectedCode(hints)) continue;

            const canonicalUrl = detailUrl.origin + detailUrl.pathname;
            if (seenDetails.has(canonicalUrl)) continue;
            seenDetails.add(canonicalUrl);
            detailCandidates.push({
                url: detailUrl.href,
                score: (normalizeCode(path).includes(expectedCode) ? 4 : 0) +
                    (normalizeCode(title).includes(expectedCode) ? 2 : 0)
            });
        }

        detailCandidates.sort((a, b) => b.score - a.score);
        console.info('[JavDB增强助手] JavStore 搜索候选:', carNum, detailCandidates.length);
        if (!detailCandidates.length) throw new Error('JavStore 搜索结果未找到番号完全匹配的详情页: ' + carNum);

        for (const candidate of detailCandidates.slice(0, 5)) {
            try {
                const detailHtml = await gmHttpGet(candidate.url);
                if (typeof detailHtml !== 'string') continue;
                const detailDoc = new DOMParser().parseFromString(detailHtml, 'text/html');
                const articles = [...detailDoc.querySelectorAll('main article')];
                const articleRoot = articles.find(article => article.querySelector('h1')) || articles[0] || detailDoc;
                const heading = [...articleRoot.querySelectorAll('h1')].map(node => node.textContent || '').join(' ');
                const headingCodes = extractCodes(heading);
                if (headingCodes.some(code => code !== expectedCode)) {
                    console.warn('[JavDB增强助手] JavStore 详情页番号冲突，跳过:', candidate.url, headingCodes);
                    continue;
                }

                const articleAnchors = [...articleRoot.querySelectorAll('a[href]')]
                    .filter(anchor => !anchor.closest('aside, nav, header, footer'));

                // 第一优先级：与 JHS 一致，只接受独立的 CLICK HERE / CLICK HERE! 链接。
                let directCandidate = null;
                let imageHostPage = null;
                for (const anchor of articleAnchors) {
                    const label = (anchor.textContent || '').trim();
                    if (!/^CLICK HERE!?$/i.test(label)) continue;
                    const target = getSafeUrl(anchor.getAttribute('href'), candidate.url);
                    if (!target) continue;
                    const hrefCodes = extractCodes(decodeURIComponent(target.pathname) + ' ' +
                        (anchor.getAttribute('title') || ''));
                    if (hrefCodes.some(code => code !== expectedCode)) continue;

                    if (/(?:^|\.)imagetwist\.com$/i.test(target.hostname)) {
                        imageHostPage = target.href;
                        break;
                    }
                    // JavStore 原生文件可能是带 .th 的缩略图地址；只在此处按 JHS 规则去掉 .th。
                    target.pathname = target.pathname.replace(/\.th(?=\.[a-z0-9]+(?:[?#]|$))/i, '');
                    directCandidate = target.href;
                    break;
                }

                if (imageHostPage) {
                    try {
                        const hostPage = new URL(imageHostPage);
                        const expectedId = hostPage.pathname.match(/^\/([a-z0-9]{12})\/[^/]+\.(?:jpe?g|png|webp)$/i)?.[1];
                        if (expectedId) {
                            const hostHtml = await gmHttpGet(imageHostPage);
                            if (typeof hostHtml === 'string') {
                                const hostDoc = new DOMParser().parseFromString(hostHtml, 'text/html');
                                for (const img of hostDoc.querySelectorAll('img.pic[src]')) {
                                    const imageUrl = getSafeUrl(img.getAttribute('src'), imageHostPage);
                                    if (!imageUrl || !/^img\d+\.imagetwist\.com$/i.test(imageUrl.hostname)) continue;
                                    const imageId = imageUrl.pathname.match(/^\/i\/\d+\/([a-z0-9]+)\.(?:jpe?g|png|webp)(?:\/[^/]+)?$/i)?.[1];
                                    if (imageId !== expectedId) continue;
                                    if (await probeJavStoreImage(imageUrl.href)) return imageUrl.href;
                                }
                            }
                        }
                    } catch (e) {
                        console.warn('[JavDB增强助手] JavStore Imagetwist 页面解析失败:', imageHostPage, e);
                    }
                }

                if (directCandidate) return directCandidate;

                // 第二优先级：对齐 JHS，仅将唯一一张番号匹配的 *_s.jpg 视为页面图片候选。
                // 不再扫描页面全部 img，也不再把 /images/<hash>.jpg 误判成长缩略图。
                const screenshotCandidates = new Map();
                for (const img of articleRoot.querySelectorAll('img[src]')) {
                    if (img.closest('aside, nav, header, footer')) continue;
                    const imageUrl = getSafeUrl(img.getAttribute('src'), candidate.url, true);
                    if (!imageUrl || !/_s\.jpg$/i.test(imageUrl.pathname)) continue;

                    const parentAnchor = img.closest('a[href]');
                    const identityHints = [
                        decodeURIComponent(imageUrl.pathname),
                        img.getAttribute('alt') || '',
                        img.getAttribute('title') || '',
                        parentAnchor?.getAttribute('title') || '',
                        parentAnchor?.getAttribute('href') || ''
                    ];
                    if (!hasOnlyExpectedCode(identityHints)) continue;
                    screenshotCandidates.set(imageUrl.href, imageUrl.href);
                }

                if (screenshotCandidates.size === 1) {
                    // 对齐 JHS：页面结构与番号已核验，直接交给最终 img 元素加载，
                    // 不额外用 new Image() 预加载，避免预检误判有效的 JavStore 图片。
                    const imageUrl = [...screenshotCandidates.values()][0];
                    console.info('[JavDB增强助手] JavStore 命中番号匹配的 *_s.jpg，按 JHS 规则直接采用:', imageUrl);
                    return imageUrl;
                } else if (screenshotCandidates.size > 1) {
                    console.warn('[JavDB增强助手] JavStore 详情页存在多个无法唯一确认的截图，跳过:', candidate.url, screenshotCandidates.size);
                } else {
                    console.warn('[JavDB增强助手] JavStore 详情页没有番号匹配的 CLICK HERE 或 *_s.jpg 图片:', candidate.url);
                }
            } catch (e) {
                console.warn('[JavDB增强助手] JavStore 候选详情页解析失败:', candidate.url, e);
            }
        }

        throw new Error('JavStore 候选详情页均未找到可用且番号匹配的长缩略图: ' + carNum);
    }

    // ---------- 长缩略图备用来源：ProjectJav / JavFree（按 JHS 7.0.3 的页面结构） ----------
    function screenshotTextHasCode(text, carNum) {
        const clean = value => String(value || '').normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g, '');
        const code = clean(carNum);
        const value = clean(text);
        return !!code && value.includes(code);
    }

    function trustedScreenshotUrl(raw, baseUrl, host) {
        try {
            const url = new URL(String(raw || '').trim(), baseUrl);
            if (url.protocol !== 'https:' || url.username || url.password ||
                !(url.hostname === host || url.hostname.endsWith('.' + host))) return '';
            return url.href;
        } catch (e) {
            return '';
        }
    }

    async function fetchProjectJavScreenshot(carNum) {
        const searchUrl = 'https://projectjav.com/?searchTerm=' + encodeURIComponent(carNum);
        const searchHtml = await gmHttpGet(searchUrl);
        const searchDoc = new DOMParser().parseFromString(String(searchHtml || ''), 'text/html');
        const links = [...searchDoc.querySelectorAll('a[href*="/movie/"]')];
        for (const link of links.slice(0, 20)) {
            const detailUrl = trustedScreenshotUrl(link.getAttribute('href'), searchUrl, 'projectjav.com');
            if (!detailUrl || !screenshotTextHasCode(detailUrl + ' ' + link.textContent, carNum)) continue;
            const detailHtml = await gmHttpGet(detailUrl);
            const detailDoc = new DOMParser().parseFromString(String(detailHtml || ''), 'text/html');
            const heading = detailDoc.querySelector('main h1, h1')?.textContent || '';
            if (!screenshotTextHasCode(heading + ' ' + detailUrl, carNum)) continue;
            const movieId = new URL(detailUrl).pathname.match(/-(\d+)$/)?.[1];
            if (!movieId) continue;
            for (const img of detailDoc.querySelectorAll('main img, .movie-screenshot img')) {
                const raw = img.closest('a[href]')?.getAttribute('href') || img.getAttribute('data-src') || img.getAttribute('src') || '';
                const imageUrl = trustedScreenshotUrl(raw, detailUrl, 'projectjav.com');
                if (!imageUrl) continue;
                const imagePath = new URL(imageUrl).pathname;
                if (!imagePath.toLowerCase().startsWith('/data/screenshots/' + movieId + '.')) continue;
                if (await probeJavStoreImage(imageUrl)) return imageUrl;
            }
        }
        throw new Error('ProjectJav 未找到可用长缩略图');
    }

    async function fetchJavFreeScreenshot(carNum) {
        const searchUrl = 'https://javfree.me/search/' + encodeURIComponent(carNum) + '/';
        const searchHtml = await gmHttpGet(searchUrl);
        const searchDoc = new DOMParser().parseFromString(String(searchHtml || ''), 'text/html');
        const links = [...searchDoc.querySelectorAll('.entry-title a[href]')];
        for (const link of links.slice(0, 20)) {
            const detailUrl = trustedScreenshotUrl(link.getAttribute('href'), searchUrl, 'javfree.me');
            if (!detailUrl || !screenshotTextHasCode(detailUrl + ' ' + link.textContent, carNum)) continue;
            const detailHtml = await gmHttpGet(detailUrl);
            const detailDoc = new DOMParser().parseFromString(String(detailHtml || ''), 'text/html');
            const heading = detailDoc.querySelector('article h1.entry-title, h1.entry-title')?.textContent || '';
            if (!screenshotTextHasCode(heading + ' ' + detailUrl, carNum)) continue;
            const urls = [];
            const fc2Number = String(carNum).match(/^FC2[\s_-]*(?:PPV[\s_-]*)?(\d+)$/i)?.[1];
            for (const img of detailDoc.querySelectorAll('.entry-content img')) {
                const raw = img.getAttribute('data-src') || img.getAttribute('src') || '';
                const imageUrl = trustedScreenshotUrl(raw, detailUrl, 'javfree.me');
                if (!imageUrl) continue;
                const imagePath = new URL(imageUrl).pathname;
                const isFc2 = fc2Number && imagePath.toLowerCase().includes('/' + fc2Number + '_1.');
                const isLong = /-(?:1080p|demosaic)\.(?:jpe?g|png|webp)$/i.test(imagePath);
                if (!isFc2 && !isLong) continue;
                const alt = img.getAttribute('alt') || '';
                if (isFc2) {
                    if (!fc2Number || !String(carNum).match(/^FC2[\s_-]*(?:PPV[\s_-]*)?(\d+)$/i)?.[1] ||
                        String(carNum).match(/^FC2[\s_-]*(?:PPV[\s_-]*)?(\d+)$/i)[1] !== fc2Number) continue;
                } else if (!screenshotTextHasCode(imagePath + ' ' + alt, carNum)) {
                    continue;
                }
                urls.push(imageUrl);
            }
            urls.sort((a, b) => Number(/-1080p\./i.test(b)) - Number(/-1080p\./i.test(a)));
            for (const imageUrl of urls) {
                if (await probeJavStoreImage(imageUrl)) return imageUrl;
            }
        }
        throw new Error('JavFree 未找到可用长缩略图');
    }

    async function getScreenshot(carNum) {
        carNum = (carNum || '').toUpperCase();
        let cacheData = {};
        try { cacheData = JSON.parse(localStorage.getItem(SCREENSHOT_CACHE_KEY) || '{}'); } catch (e) {}
        if (cacheData[carNum]) {
            const oldCachedUrl = cacheData[carNum];
            const cachedUrl = normalizeJavStoreImageUrl(oldCachedUrl);
            let cachedHost = '';
            try { cachedHost = new URL(cachedUrl || oldCachedUrl).hostname.toLowerCase(); } catch (e) {}
            const isJavStoreCache = cachedHost === 'javstore.net' || cachedHost.endsWith('.javstore.net');

            // 旧版本会把 ProjectJav / JavFree 的成功结果写入同一缓存。
            // 非 JavStore 缓存不能直接短路最高优先级来源，否则更新解析器后仍会一直显示旧的 JavFree 图片。
            if (cachedUrl && isJavStoreCache && await probeJavStoreImage(cachedUrl)) {
                if (cachedUrl !== oldCachedUrl) {
                    cacheData[carNum] = cachedUrl;
                    try { localStorage.setItem(SCREENSHOT_CACHE_KEY, JSON.stringify(cacheData)); } catch (e) {}
                }
                return cachedUrl;
            }

            delete cacheData[carNum];
            try { localStorage.setItem(SCREENSHOT_CACHE_KEY, JSON.stringify(cacheData)); } catch (e) {}
            console.warn(
                '[JavDB增强助手] 已忽略旧长缩略图缓存，重新按 JavStore 优先级查询:',
                carNum,
                oldCachedUrl,
                isJavStoreCache ? '(JavStore 缓存失效)' : '(旧版备用来源缓存)'
            );
        }
        // 并发去重：同一番号多个入口（📏按钮/详情页块）同时请求时只发一轮 javstore 抓取
        getScreenshot._pending = getScreenshot._pending || {};
        if (getScreenshot._pending[carNum]) return getScreenshot._pending[carNum];
        const task = (async () => {
            const providers = [
                { name: 'JavStore', fetch: () => getJavStoreScreenShot(carNum) },
                { name: 'ProjectJav', fetch: () => fetchProjectJavScreenshot(carNum) },
                { name: 'JavFree', fetch: () => fetchJavFreeScreenshot(carNum) }
            ];
            const failures = [];
            for (const provider of providers) {
                try {
                    const imgUrl = await provider.fetch();
                    const finalUrl = normalizeJavStoreImageUrl(imgUrl);
                    if (!finalUrl || !await probeJavStoreImage(finalUrl)) throw new Error('图片地址无法加载');
                    cacheData[carNum] = finalUrl;
                    localStorage.setItem(SCREENSHOT_CACHE_KEY, JSON.stringify(cacheData));
                    console.info('[JavDB增强助手] 长缩略图获取成功:', provider.name, finalUrl);
                    return finalUrl;
                } catch (e) {
                    const message = e && e.message ? e.message : String(e);
                    failures.push(provider.name + ': ' + message);
                    console.warn('[JavDB增强助手] 长缩略图来源失败，尝试下一个来源:', provider.name, message);
                }
            }
            throw new Error('长缩略图获取失败: ' + failures.join(' | '));
        })();
        getScreenshot._pending[carNum] = task;
        try { return await task; } finally { delete getScreenshot._pending[carNum]; }
    }

 // 详情页：在预览区(.preview-images)首位插入长缩略图块
    function renderScreenShotFallback(container, carNum) {
        container.classList.add('no-click'); // 失败态不可点击（避免打开空 lightbox），仅重试/前往链接可点
        container.innerHTML = `<div style="margin-top:50px;color:inherit;">获取缩略图失败</div><br/>
            <a href="#" class="retry-link">点击重试</a> 或 <a href="https://javstore.net/search?q=${carNum}" target="_blank" rel="noopener">前往确认</a>`;
        container.onclick = (e) => {
            if (e.target.classList.contains('retry-link')) {
                e.preventDefault();
                loadScreenShotInto(container, carNum);
            }
        };
    }

    function loadScreenShotInto(container, carNum) {
        container.classList.add('no-click'); // 加载中不可点击
        container.onclick = null;
        container.innerHTML = '<div style="margin-top:50px;color:inherit;cursor:auto">正在加载缩略图</div>';
        getScreenshot(carNum).then(imgUrl => {
            if (!imgUrl) { renderScreenShotFallback(container, carNum); return; }
            container.innerHTML = '';
            const image = document.createElement('img');
            image.alt = '缩略图';
            image.loading = 'eager';
            image.decoding = 'async';
            image.style.width = '100%';
            image.onload = () => {
                if (!image.naturalWidth || !image.naturalHeight) {
                    invalidateScreenshotCache(carNum, imgUrl);
                    renderScreenShotFallback(container, carNum);
                    return;
                }
                container.classList.remove('no-click'); // 图片真实加载成功后才允许点击
                container.title = '点击全屏查看长缩略图';
                container.onclick = (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    showImageViewer(imgUrl);
                };
            };
            image.onerror = () => {
                invalidateScreenshotCache(carNum, imgUrl);
                console.error('[JavDB增强助手] 长缩略图图片加载失败:', imgUrl);
                renderScreenShotFallback(container, carNum);
            };
            container.appendChild(image);
            image.src = imgUrl;
        }).catch(() => {
            renderScreenShotFallback(container, carNum);
        });
    }

    function loadScreenShotOnDetail() {
        if (!config.enableLoadScreenShot) return;
        if (!window.location.pathname.startsWith('/v/')) return;
        if (document.querySelector('.screen-container')) return; // 幂等
        const code = extractDetailCode();
        if (!code) return;
        const firstTile = document.querySelector('.preview-images .tile-item');
        const previewImages = document.querySelector('.preview-images');
        if (!previewImages) return;
        const container = document.createElement('a');
        container.className = 'tile-item screen-container';
        container.style.cssText = 'overflow:hidden;max-height:215px;text-align:center;cursor:pointer;display:block;';
        if (firstTile) previewImages.insertBefore(container, firstTile);
        else previewImages.appendChild(container);
        loadScreenShotInto(container, code);
    }

 // ---------- 更高画质预览视频 ----------
    const DMM_VIDEO_CACHE_KEY = 'jhs_dmm_video';

    async function dmmSearchContentIds(carNum) {
        const carNumNoHyphen = carNum.replace(/-/g, '');
        const keywordAttempts = [
            { keyword: carNum.replace('-', '00'), name: '00-替换关键词' },
            { keyword: carNum, name: '原始番号关键词' },
            { keyword: carNumNoHyphen, name: '无连字符关键词' }
        ];
        const carNumLower = carNum.toLowerCase();
        for (const attempt of keywordAttempts) {
            const keyword = attempt.keyword;
            const currentTempCarNumLower = keyword.toLowerCase();
            const apiUrl = 'https://api.dmm.com/affiliate/v3/ItemList?' + new URLSearchParams({
                api_id: 'UrwskPfkqQ0DuVry2gYL',
                affiliate_id: '10278-996',
                output: 'json',
                site: 'FANZA',
                sort: 'match',
                keyword: keyword
            }).toString();
            let response;
            try {
                // gmHttpGet 已对齐 JAV-JHS：JSON 响应自动解析为对象（JAV-JHS 里即 gmHttp.get 直接返回对象）
                response = await gmHttpGet(apiUrl);
            } catch (e) {
                continue; // API 请求失败，尝试下一个关键词
            }
            if (!response || !response.result || !response.result.result_count) continue;
            const newItems = [];
            for (const item of response.result.items) {
                if (newItems.length >= 2) break;
                const contentId = item.content_id || '', makerProduct = item.maker_product || '';
                if (contentId.includes(currentTempCarNumLower.replace('-', '')) ||
                    carNumLower === makerProduct.toLowerCase() ||
                    contentId.includes(carNumNoHyphen.toLowerCase())) {
                    newItems.push({
                        serviceCode: item.service_code,
                        floorCode: item.floor_code,
                        contentId: contentId,
                        pageUrl: item.URL
                    });
                }
            }
            if (newItems.length > 0) return newItems;
        }
        return null;
    }

    // 与 JAV-JHS _searchContentIds 一致：找到 Content ID 后顺带把"多结果"标记写入缓存，供封面按钮解析时参考
    function saveDmmSiteCache(carNum, items) {
        try {
            const dmmCacheKey = 'jhs_other_site_dmm';
            const dmmCacheData = localStorage.getItem(dmmCacheKey) ? JSON.parse(localStorage.getItem(dmmCacheKey)) : {};
            let url = `https://www.dmm.co.jp/search/=/searchstr=${carNum}`, type = 'single';
            if (items.length > 1) { type = 'multiple'; } else { url = items[0].pageUrl; }
            dmmCacheData[carNum.toUpperCase()] = { type: type, url: url };
            localStorage.setItem(dmmCacheKey, JSON.stringify(dmmCacheData));
        } catch (e) {}
    }

    async function dmmExtractTrailerLinks({ contentId, serviceCode, floorCode }) {
        const trailerPageUrl = `https://www.dmm.co.jp/service/digitalapi/-/html5_player/=/cid=${contentId}/mtype=AhRVShI_/service=${serviceCode}/floor=${floorCode}/mode=/`;
        const htmlContent = await gmHttpGet(trailerPageUrl, {
            'accept-language': 'ja-JP,ja;q=0.9',
            'Cookie': 'age_check_done=1'
        });
        if (typeof htmlContent !== 'string') throw new Error('解析播放页内容失败, 非文本内容');
        if (htmlContent.includes('このサービスはお住まいの地域からは')) throw new Error('节点不可用，请将DMM域名分流到日本ip');
        const match = htmlContent.match(/const\s+args\s+=\s+(.*);/);
        if (!match) throw new Error('未在脚本中找到 const args = ... 变量');
        let bitrates;
        try {
            ({ bitrates } = JSON.parse(match[1]));
        } catch (e) {
            throw new Error('解析播放器脚本 JSON 失败: ' + e.message);
        }
        if (!Array.isArray(bitrates)) throw new Error('解析画质链接失败: bitrates 字段不是一个数组或不存在');
        const qualityKeys = QUALITY_OPTIONS.map(o => o.quality).join('|');
        const qualityNameRegex = new RegExp(`(${qualityKeys})\\.mp4$`);
        const finalQualityMap = {};
        for (const item of bitrates) {
            const url = item && item.src;
            if (!url || typeof url !== 'string' || !url.endsWith('.mp4')) continue;
            const qualityMatch = url.match(qualityNameRegex);
            const qualityKey = qualityMatch && qualityMatch[1] ? qualityMatch[1] : '';
            if (qualityKey && !finalQualityMap[qualityKey]) finalQualityMap[qualityKey] = url;
        }
        if (Object.keys(finalQualityMap).length === 0) throw new Error('未找到匹配要求的预览画质视频');
        return finalQualityMap;
    }

    async function getDmmVideo(carNum) {
        if (!carNum) return null;
        carNum = carNum.toUpperCase();
        let cacheData = {};
        try { cacheData = JSON.parse(localStorage.getItem(DMM_VIDEO_CACHE_KEY) || '{}'); } catch (e) {}
        if (cacheData[carNum]) return cacheData[carNum];
        // 并发去重：同一番号多个入口（详情页增强/懒钩子/封面按钮）同时请求时只发一轮网络解析
        if (getDmmVideo._pending && getDmmVideo._pending[carNum]) return getDmmVideo._pending[carNum];
        const lower = carNum.toLowerCase();
 // 无码 / VR 类型不做 DMM 解析
        if (lower.startsWith('heyzo') || /^n\d+$/.test(lower) || /^\d+(-\d+)*$/.test(lower)) return null;
        if (carNum.includes('VR-')) return null;
        const task = (async () => {
            let contentItems;
            try {
                contentItems = await dmmSearchContentIds(carNum);
            } catch (e) {
                return null;
            }
            if (!contentItems || contentItems.length === 0) {
                // DMM Affiliate API 偶发瞬时失败返回空结果（JAV-JHS 靠 3 次快速重试消化这种抖动）。
                // 自研的整链二轮重试会把 3 组关键词 × 3 次请求全部跑满，首次进详情页要等很久——已删除。
                return null;
            }
            saveDmmSiteCache(carNum, contentItems);
            try {
                // 与 JAV-JHS fetchVideo 一致：两个候选 contentId 并行竞速解析，取最先成功者
                const finalVideoMap = await Promise.any(contentItems.map(item => dmmExtractTrailerLinks(item)));
                cacheData[carNum] = finalVideoMap;
                localStorage.setItem(DMM_VIDEO_CACHE_KEY, JSON.stringify(cacheData));
                return finalVideoMap;
            } catch (error) {
                const errors = (error && error.errors) || [error];
                if (errors.some(err => err && err.message && err.message.includes('节点不可用'))) {
                    console.warn('[JavDB增强助手] DMM节点不可用，请将DMM域名分流到日本IP');
                }
                return null;
            }
        })();
        getDmmVideo._pending = getDmmVideo._pending || {};
        getDmmVideo._pending[carNum] = task;
        try { return await task; } finally { delete getDmmVideo._pending[carNum]; }
    }

 // 详情页增强：替换/创建预告片源并渲染画质切换按钮
    let enhancePreviewVideoRunning = false;
    async function enhancePreviewVideo() {
        if (!config.enableLoadPreviewVideo) return;
        if (!window.location.pathname.startsWith('/v/')) return;
        if (enhancePreviewVideoRunning) return;
        enhancePreviewVideoRunning = true;
        // 【修复】播放器已关闭时，清理残留的工具条，防止关闭后工具条错误地留在图片旁
        const allToolbars = document.querySelectorAll('#video-bottom-toolbar');
        if (allToolbars.length > 0) {
            const video = pickJhsLiveVideo();
            // 如果找不到视频，或者视频处于关闭/不可见状态，就清理掉所有工具条
            if (!video || !isJhsPlayerOpened(video)) {
                allToolbars.forEach(tb => tb.remove());
            }
        }
        try {
            const code = extractDetailCode();
            if (!code) return;
            // 在异步请求 DMM 数据前记录播放器是否已经打开，供请求完成后的补渲染逻辑使用。
            const videoBeforeRequest = pickJhsLiveVideo();
            const wasVisible = !!videoBeforeRequest &&
                (isJhsPlayerOpened(videoBeforeRequest) || !videoBeforeRequest.paused);
            const dmmVideoMap = await getDmmVideo(code);
            if (!dmmVideoMap) {
                // 🚀 修复：DMM 视频未找到时，恢复原始 data-url
                const videoEl = pickJhsLiveVideo();
                if (videoEl && videoEl.getAttribute('back-data-url')) {
                    videoEl.setAttribute('data-url', videoEl.getAttribute('back-data-url'));
                }
                return;
            }
            const defaultQuality = selectDefaultQuality(Object.keys(dmmVideoMap), config.videoQuality);
            const defaultVideoUrl = dmmVideoMap[defaultQuality];
            if (!defaultVideoUrl) return;

            // 【修复切换画质抓包看不到目标地址·根因】JavDB 详情页预告片播放器经 fancybox
            // 模态层打开时，DOM 中会同时存在多个 id="preview-video" 的节点（页面隐藏的原生
            // 节点 + .fancybox__content 内真正在播的节点）。document.querySelector 永远返回
            // DOM 顺序靠前的第一个——即页面里那个看不见的隐藏节点。此前 enhancePreviewVideo、
            // 懒钩子、bindQualityButtons 全部用单查，换 src/load/play 都作用在隐藏节点上，
            // fancybox 内真正播放的元素始终停留在原生默认流——这就是"高亮变了、抓包里连
            // 720p(hmb.mp4) 请求都没有"的直接原因。现统一改用 pickJhsLiveVideo()：
            // ①正在播放且有 src 的 → ②位于 .fancybox__content 内的 → ③已打开的 → ④第一个。
            const videoEl = pickJhsLiveVideo();
            if (videoEl) {
                // 【核心修复】画质切换正在进行 / 用户已手动选过画质时，绝不再写回默认源
                if (videoEl._jhsSwitching) {
                    // 切换进行中：完全不干预，工具条由切换逻辑自己管理
                    return;
                } else {
                    const map = videoEl._jhsDmmMap || dmmVideoMap;
                    // 用户选择的画质存在 dataset 上，跨节点重建 / 多次增强都能保留
                    const chosenQuality = videoEl.dataset.jhsQuality || defaultQuality;
                    const desiredQuality = map[chosenQuality] ? chosenQuality : defaultQuality;
                    const desiredVideoUrl = map[desiredQuality];
            
                    if (desiredVideoUrl) {
                        const curAttr = videoEl.getAttribute('src') || '';
                        // 【核心修复】比较目标必须是"当前选中画质"，不是 defaultVideoUrl；
                        // 且只比较 origin+pathname，避免 token 变化引发的重复 load 循环
                        if (!isSameMediaUrl(curAttr, desiredVideoUrl)) {
                            const currentTime = videoEl.currentTime || 0;
                            const wasPlaying = !videoEl.paused;
            
                            if (wasPlaying) { try { videoEl.pause(); } catch (e) {} }
                            ensureNoSourceChildren(videoEl);
                            videoEl.setAttribute('src', desiredVideoUrl);
                            videoEl.load();
                            seekVideoSafe(videoEl, currentTime);
            
                            if (wasPlaying || isJhsPlayerOpened(videoEl)) {
                                applyJhsMutedPreference(videoEl);
                                void playJhsVideoSafely(videoEl);
                            }
                        }
                    }
            
                    videoEl._jhsDmmMap = map;
                    if (!videoEl.dataset.jhsQuality) videoEl.dataset.jhsQuality = desiredQuality;
            
                    // 【关键】先更新 _jhsDefaultQuality，再渲染工具条
                    videoEl._jhsDefaultQuality = videoEl.dataset.jhsQuality || defaultQuality;
                    if (isJhsPlayerOpened(videoEl)) {
                        applyJhsMutedPreference(videoEl);
                        showPreviewToolbar(videoEl);
                    }
                }
                videoEl.dataset.jhsEnhanced = '1';
                videoEl._jhsDmmMap = dmmVideoMap;
                // 播放器已可见时（用户在异步增强完成前就点开了预告片）：补挂/复用工具条。
                // 【修复画质按钮点了没反应】关键根因：JavDB 原生详情页【没有】#preview-video，
                // 点击"预告片"入口后 fancybox 会把隐藏的视频节点搬进 .fancybox__content 模态层，
                // 而此前 bindQualityButtons 用 offsetParent===null 判断"可见"——被搬走的节点在
                // fancybox 动画期间 offsetParent 为 null，工具条永远渲染不出来（或渲染在看不见的
                // 原位置），表现就是"无法切换画质/按钮无反应"。现对齐 JAV-JHS：只要视频处于播放
                // 状态即视为播放器已打开，并把工具条挂到视频所在容器（.fancybox__content）内。
                if (wasVisible || !videoEl.paused) {
                    applyJhsMutedPreference(videoEl);
                    if (!videoEl.paused) playJhsVideoSafely(videoEl);
                    showPreviewToolbar(videoEl);
                }
            } else {
 // JavDB 详情页没有内嵌 video 时：在预览区创建 预告片容器 + video
                const previewImages = document.querySelector('.preview-images');
                if (!previewImages) return;
                if (!document.querySelector('.preview-video-container')) {
                    const coverImg = document.querySelector('.column-video-cover img');
                    const poster = coverImg ? coverImg.getAttribute('src') : '';
                    const container = document.createElement('a');
                    container.className = 'preview-video-container';
                    container.href = 'javascript:;';
                    container.innerHTML = `<span>预告片</span><img src="${poster}" class="video-cover" style="width:150px;height:auto;" alt="">`;
                    previewImages.prepend(container);
                    const v = document.createElement('video');
                    v.id = 'preview-video';
                    v.setAttribute('playsinline', '');
                    v.setAttribute('controls', '');
                    // 不写 muted 属性：创建即静音会被 Chromium 随手势锁存媒体策略；
                    // 声音状态由点击"预告片"打开播放器时的 applyJhsMutedPreference(v) 决定（默认有声）
                    v.preload = 'auto';
                    v.loop = true;
                    v.style.display = 'none';
                    v.src = defaultVideoUrl;
                    v.dataset.jhsEnhanced = '1';
                    v._jhsDmmMap = dmmVideoMap;
                    v._jhsDefaultQuality = defaultQuality;
                    container.after(v);
                    container.addEventListener('click', (e) => {
                        e.preventDefault();
                        if (v.style.display === 'none') {
                            v.style.display = 'block';
                            applyJhsMutedPreference(v); // 默认解除禁音（跟随用户记忆偏好）
                            playJhsVideoSafely(v);
                            showPreviewToolbar(v); // 打开播放器时才渲染画质工具条（对齐 JAV-JHS handleVideo）
                        } else {
                            v.style.display = 'none';
                            v.pause();
                            // 【修复】关闭时清理画质工具条，防止残留在图片网格旁
                            const toolbar = v.parentElement && v.parentElement.querySelector('#video-bottom-toolbar');
                            if (toolbar) toolbar.remove();
                        }
                    });
                }
            }
        } finally {
            enhancePreviewVideoRunning = false;
        }
    }

    // 静音偏好记忆（localStorage jhs_videoMuted，与 JAV-JHS 同键）：无记录时默认解除禁音
    function applyJhsMutedPreference(videoEl) {
        const pref = localStorage.getItem('jhs_videoMuted');
        videoEl.muted = pref ? ('yes' === pref) : false;
        if (!videoEl.muted && !videoEl.volume) videoEl.volume = 1; // 防止 volume=0 导致"解除禁音仍无声"
        if (!videoEl._jhsVolumeBound) {
            videoEl._jhsVolumeBound = true;
            videoEl.addEventListener('volumechange', () => {
                localStorage.setItem('jhs_videoMuted', videoEl.muted ? 'yes' : 'no');
            });
        }
    }

    // 原生 #preview-video 的懒加载增强：JavDB 原生预告片入口被点击、播放器真正打开后，
    // 再替换 DMM 高画质源并渲染画质工具条——保证工具条只出现在视频播放器下方
    function ensureNativePreviewHook() {
        if (ensureNativePreviewHook._bound) return;
        ensureNativePreviewHook._bound = true;
        
        // 【关键修复 1】尽早注入尺寸样式
        injectPreviewVideoGlobalStyles();
        
        // 【关键修复 2】对齐 JAV-JHS：在页面初始化时，立刻拔掉原生 video 的固定宽高属性！
        // 这样 Fancybox 在首次打开读取它时，就不会读到固定的宽高来计算小尺寸弹窗
        const nativeVideo = document.getElementById('preview-video');
        if (nativeVideo) {
            nativeVideo.removeAttribute('width');
            nativeVideo.removeAttribute('height');
            nativeVideo.style.width = '';
            nativeVideo.style.height = '';
            nativeVideo.style.maxWidth = '';
            nativeVideo.style.maxHeight = '';
        }
        
        document.addEventListener('click', (e) => {
            if (!config.enableLoadPreviewVideo) return;
            if (!window.location.pathname.startsWith('/v/')) return;
            const link = e.target.closest && e.target.closest('a[href*="#preview-video"], .preview-video-container');
            if (!link) return;
            // 【修复切换画质抓包看不到目标地址】手势时刻记录播放意图：点击时视频正在播放，
            // 说明这次是"暂停"手势（原生 controls/入口会自行暂停），脚本后续绝不补 play()。
            const gestureVideo = pickJhsLiveVideo();
            const wasPlayingAtGesture = !!(gestureVideo && !gestureVideo.paused);
            setTimeout(async () => {
                let videoEl = pickJhsLiveVideo(); // 多节点场景优先 fancybox 内真正在播的元素
                if (!videoEl) return;
                // 【修复】清理原生宽高限制，让 fancybox 能够将其放大到全屏级别
                videoEl.removeAttribute('width');
                videoEl.removeAttribute('height');
                videoEl.style.width = '';
                videoEl.style.height = '';
                videoEl.style.maxHeight = '';
                // 【修复 cb158f5 回归：无法暂停视频】手势时刻检测播放意图：
                // JavDB 原生预告片入口点击本身会切换播放/暂停——若此刻视频正在播放，
                // 说明这次点击是"暂停"手势，脚本绝不能再补 play() 把它弹回播放。
                // （以手势时刻的判定为准，异步期间 fancybox 可能已重建节点）
                applyJhsMutedPreference(videoEl);
                // 【修复画质切换后播放的仍是旧画质·根因】此前这里无条件 play()：JavDB 原生预告片
                // 入口点击本身会切换播放/暂停，若脚本把"从未被增强的原生 JavDB 预览视频"也强制
                // 播起来，enhancePreviewVideo 的节流重入与 fancybox 时序竞争下会出现——画面实际
                // 播放的是原生 src，而工具条按钮数据来自 DMM map；点画质按钮时 target 现查到的
                // 节点虽换了 DMM src，但 fancybox 内真正在渲染的媒体元素仍停在原生流上（表现为
                // "高亮变了、画质没变"）。现在未增强前不抢跑 play()，等 DMM 地址就绪、换源完成后
                // 再统一续播，保证"正在播的一定是 DMM 源"。
                if (videoEl.dataset.jhsEnhanced === '1') {
                    if (!wasPlayingAtGesture) playJhsVideoSafely(videoEl);
                    // 已增强过：播放器重新打开时补挂工具条（不再换源，保持加载速度修复）
                    if (isJhsPlayerOpened(videoEl)) showPreviewToolbar(videoEl);
                    return;
                }
                const code = extractDetailCode();
                if (!code) return;
                // 【修复画质按钮点击无反应】懒钩子与静默 enhancePreviewVideo 并发解析同一番号时，
                // 两侧先后各自渲染工具条，后一侧 remove+重建销毁了前一侧刚绑定的委托监听节点，
                // 表现为"按钮在、点了没反应"。现加并发锁：另一侧正在解析时本路径直接跳过，
                // 工具条统一由持有锁的一侧渲染（enhancePreviewVideo 的 finally 释放锁）。
                if (getDmmVideo._pending && getDmmVideo._pending[code.toUpperCase()]) {
                    if (isJhsPlayerOpened(videoEl)) showPreviewToolbar(videoEl);
                    return;
                }
                const dmmVideoMap = await getDmmVideo(code);
                if (!dmmVideoMap) {
                    // 🚀 修复：DMM 视频未找到时，恢复原始 data-url
                    const videoEl = pickJhsLiveVideo();
                    if (videoEl && videoEl.getAttribute('back-data-url')) {
                        videoEl.setAttribute('data-url', videoEl.getAttribute('back-data-url'));
                    }
                    return;
                }
                // 异步解析期间 fancybox 可能已重建播放器节点，重新获取最新引用（对齐 JAV-JHS handleVideo 每次现查）
                videoEl = pickJhsLiveVideo();
                if (!videoEl) return;
                const defaultQuality = selectDefaultQuality(Object.keys(dmmVideoMap), config.videoQuality);
                const defaultVideoUrl = dmmVideoMap[defaultQuality];
                if (!defaultVideoUrl) return;
                videoEl.dataset.jhsEnhanced = '1';
                videoEl._jhsDmmMap = dmmVideoMap;
                // 【修复】用户已手动切换过画质时，不覆盖为配置默认值
                videoEl._jhsDefaultQuality = videoEl.dataset.jhsQuality || defaultQuality;
                applyJhsMutedPreference(videoEl);
                // 与 JAV-JHS handleVideo 逐行一致：src 不同才换源+load()+play()；
                // 若静默增强已把 src 换成同一默认地址，这里不再重复 load()——
                // 此前无条件 load() 会把刚缓冲好的视频强制重新拉流（加载卡顿的根因之一），
                // 且重挂工具条前移除旧工具条，保证按钮数据始终来自最新 map
                if (videoEl.getAttribute('src') !== defaultVideoUrl) {
                    ensureNoSourceChildren(videoEl);
                    videoEl.setAttribute('src', defaultVideoUrl);
                    videoEl.load();
                }
                // 【修复 cb158f5 回归】同手势意图：用户本次点击若是"暂停"手势则不强制续播
                if (!wasPlayingAtGesture) playJhsVideoSafely(videoEl);
                // 【修复画质按钮点了没反应】可见性判定改用 isJhsPlayerOpened（兼容 fancybox 模态层）
                showPreviewToolbar(videoEl);
            }, 300);
        }, true);
    }

    // 播放器打开后才渲染工具条。
    // 【修复画质按钮点了没反应】"已打开"的判定不再使用 offsetParent（JavDB 原生预告片经 fancybox
    // 把视频节点搬进模态层，动画期间 offsetParent 为 null，导致工具条永远不渲染）——对齐 JAV-JHS：
    // 只要视频正在播放、或已位于 .fancybox__content 内、或正常可见，即视为播放器已打开。
    // 【修复 AbortError: The play() request was interrupted by a new load request】
    // load() 会使上一次未完成的 play() Promise 以 AbortError 拒绝；此前各处
    // videoEl.play().catch(() => {}) 中 .catch() 的返回值被丢弃，部分 Chromium/Tampermonkey
    // 环境仍将其上报为 Uncaught (in promise)。统一改为 void 吞掉 rejection。
    function playJhsVideoSafely(videoEl) {
        if (!videoEl || typeof videoEl.play !== 'function') return Promise.resolve();
        try {
            const p = videoEl.play();
            if (p && typeof p.catch === 'function') return p.catch(() => {});
        } catch (e) { /* 同步异常同样忽略 */ }
        return Promise.resolve();
    }

    function isJhsPlayerOpened(videoEl) {
        if (!videoEl) return false;
    
        // 在 fancybox 模态层内：模态层本身必须可见
        const fancyboxContent = videoEl.closest && videoEl.closest('.fancybox__content');
        if (fancyboxContent) {
            const container = fancyboxContent.closest('.fancybox-container');
            if (container) {
                const style = getComputedStyle(container);
                if (style.display === 'none' || style.visibility === 'hidden') return false;
            }
            return true; // 模态层可见 → 播放器已打开
        }
    
        // 不在模态层内：元素本身必须可见（display:none 时 offsetParent 为 null）
        if (videoEl.offsetParent === null) return false;
    
        // 可见且正在播放或有播放进度 → 播放器已打开
        return !videoEl.paused || videoEl.currentTime > 0;
    }

    // ========== 新增：等待视频就绪（对齐 JHS waitForDmmReady） ==========
    function waitForVideoReady(videoEl, timeoutMs = 10000) {
        if (!videoEl) return Promise.resolve(false);
        if (videoEl.readyState >= 3) return Promise.resolve(true); // HAVE_FUTURE_DATA
        return new Promise((resolve) => {
            let settled = false;
            const finish = (ok) => {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                videoEl.removeEventListener('canplay', onReady);
                videoEl.removeEventListener('error', onError);
                resolve(ok);
            };
            const onReady = () => finish(true);
            const onError = () => finish(false);
            const timer = setTimeout(() => finish(false), timeoutMs);
            videoEl.addEventListener('canplay', onReady, { once: true });
            videoEl.addEventListener('error', onError, { once: true });
        });
    }
    
    // ========== 新增：安全 seek（对齐 JHS seekVideo） ==========
    function seekVideoSafe(videoEl, time) {
        if (!videoEl) return;
        const doSeek = () => {
            try {
                videoEl.currentTime = Math.max(0, Math.min(time || 0,
                    Number.isFinite(videoEl.duration) ? videoEl.duration : Infinity));
            } catch (e) {}
        };
        doSeek();
        // 如果视频还没加载元数据，等 loadedmetadata 后再 seek
        if (!videoEl.readyState) {
            videoEl.addEventListener('loadedmetadata', () => doSeek(), { once: true });
        }
    }

    // 【修复切换画质抓包看不到目标地址·核心】收集所有 id="preview-video" 节点并选出
    // "真正在播的那一个"。JavDB 详情页经 fancybox 打开预告片后，DOM 中会同时存在页面里
    // 隐藏的 #preview-video 与 .fancybox__content 内可见的两个同 id 节点；querySelector
    // 单查永远返回靠前的隐藏节点，导致换源/load/play 全部打在看不见的元素上（表现为
    // 高亮变了、实际播放的仍是原画质，抓包里连目标 hmb.mp4 请求都没有）。
    function pickJhsLiveVideo() {
        // 🚀 修复：JavDB 页面改动，video 元素现在位于 #preview-video-box 内
        const boxVideo = document.querySelector('#preview-video-box video');
        if (boxVideo) {
            if (!boxVideo.id) boxVideo.id = 'preview-video';
        }
        
        const list = Array.from(document.querySelectorAll('#preview-video'));
        if (!list.length) return null;
        // 优先：在 .fancybox__content 内且可见的
        const inFancybox = list.find(v => v.closest && v.closest('.fancybox__content') && v.offsetParent !== null);
        if (inFancybox) return inFancybox;
        // 其次：正在播放的
        const playing = list.find(v => !v.paused && v.currentTime > 0);
        if (playing) return playing;
        // 再次：有 src 且可见的
        const visible = list.find(v => v.getAttribute('src') && v.offsetParent !== null);
        if (visible) return visible;
        // 兜底
        return list.find(v => v.getAttribute('src')) || list[0];
    }
    
    // ===== 新增辅助函数：移除 <source> 子元素，确保 src 属性生效 =====
    function ensureNoSourceChildren(videoEl) {
        if (!videoEl) return;
        const sources = videoEl.querySelectorAll('source');
        if (sources.length > 0) {
            sources.forEach(s => s.remove());
        }
    }
    
    // ========== 新增：比较两个视频URL是否指向同一媒体资源（忽略时效token差异） ==========
    function isSameMediaUrl(a, b) {
        if (!a || !b) return false;
        try {
            const x = new URL(a, location.href);
            const y = new URL(b, location.href);
            return x.origin === y.origin && x.pathname === y.pathname;
        } catch (e) {
            return a === b;
        }
    }
    
    function showPreviewToolbar(videoEl) {
        const map = videoEl && videoEl._jhsDmmMap;
        if (!map) return;
        if (!isJhsPlayerOpened(videoEl)) return;
        injectVideoToolbarStyles();
        bindQualityButtons(videoEl, map, videoEl._jhsDefaultQuality);
    }

    // ========== 替换：全局注入预览视频尺寸与居中样式 ==========
    function injectPreviewVideoGlobalStyles() {
        if (document.getElementById('jhs-preview-video-global-style')) return;
        const style = document.createElement('style');
        style.id = 'jhs-preview-video-global-style';
        style.textContent = `
    /* 🚀 同步 JAV-JHS v3.3.6.031：简化预览视频样式，让 Fancybox 自动处理居中和尺寸 */
    #preview-video-box.fancybox__content {
        width: 85% !important;
    }
    
    .fancybox__container {
        z-index: 99999999 !important;
    }
    `;
        document.head.appendChild(style);
    }

    // 画质切换/工具条统一样式 + 长缩略图状态样式：独立注入（对齐 JAV-JHS mainCss 全局注入方式，
    // 保证首次进入详情页、未经过弹窗流程时按钮样式也完整生效）
    function injectVideoToolbarStyles() {
        if (document.getElementById('jhs-video-toolbar-style')) return;
        const style = document.createElement('style');
        style.id = 'jhs-video-toolbar-style';
        style.textContent = `
    /* 长缩略图加载中/失败状态不响应点击，避免打开空 lightbox */
    .screen-container.no-click { cursor: default; pointer-events: none; }
    .screen-container.no-click a { pointer-events: auto; }
    #video-bottom-toolbar .video-control-btn { min-width:120px; padding: 7px 12px; font-size: 12px; background: rgba(0,0,0,0.7); color: white; border: none; border-radius: 4px; cursor: pointer; }
    #video-bottom-toolbar .video-control-btn.active { background-color: #1890ff; color: white; font-weight: bold; border: 2px solid #096dd9; }
    `;
        document.head.appendChild(style);
    }

    // ===== 画质工具条位置跟随：弹窗模式下恒紧贴视频正下方居中（截图效果） =====
    function stopToolbarFollow(toolbar) {
        if (toolbar && toolbar._jhsFollowRaf) {
            cancelAnimationFrame(toolbar._jhsFollowRaf);
            toolbar._jhsFollowRaf = 0;
        }
    }

    function startToolbarFollow(toolbar, getVideo) {
        stopToolbarFollow(toolbar);
        const tick = () => {
            toolbar._jhsFollowRaf = 0;
            if (!toolbar.isConnected) return; // 已被外部清理 → 自动退出，不残留循环
            const v = getVideo();
            if (!v || !isJhsPlayerOpened(v)) { toolbar.remove(); return; } // 弹窗关闭 → 移除工具条并退出
            const r = v.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) {
                toolbar.style.top = Math.round(r.bottom + 12) + 'px';
                toolbar.style.left = Math.round(r.left + r.width / 2) + 'px';
            }
            toolbar._jhsFollowRaf = requestAnimationFrame(tick);
        };
        toolbar._jhsFollowRaf = requestAnimationFrame(tick);
    }


    // 在 video 所在容器底部渲染画质切换按钮组（工具条只跟随视频播放器，绝不插入图片预览网格）
    function bindQualityButtons(videoEl, dmmVideoMap, defaultQuality) {
        // 【修复】视频不可见时不渲染工具条，防止关闭后残留在图片网格旁
        if (!isJhsPlayerOpened(videoEl)) return;
    
        let parent = videoEl.parentElement;
        if (!parent) return;
    
        if (parent.classList && parent.classList.contains('preview-images')) {
            let wrap = parent.parentElement && parent.parentElement.querySelector('.jhs-video-wrap');
            if (!wrap) {
                wrap = document.createElement('div');
                wrap.className = 'jhs-video-wrap';
                wrap.style.cssText = 'clear:both;margin-top:8px;position:relative;';
                parent.insertAdjacentElement('afterend', wrap);
            }
            wrap.appendChild(videoEl);
            videoEl.style.width = '100%';
            // 【修复】移除 maxHeight 限制，并清理原生宽高属性，让 fancybox 弹窗自由撑满大屏幕
            videoEl.style.maxHeight = '';
            videoEl.style.height = '';
            videoEl.removeAttribute('width');
            videoEl.removeAttribute('height');
            parent = wrap;
        }
    
        // 🚀 弹窗模式判定：视频在 fancybox 内时，工具条挂到"视频正下方"——
        // 位于内容盒之外（不参与弹窗尺寸计算 → 无黑边），且跟随视频而非固定屏幕底部
        const inFancybox = !!(videoEl.closest && videoEl.closest('.fancybox__container, .fancybox-container'));
        const toolbarHost = inFancybox ? document.body : parent;

        // 幂等：以用户实际选择的画质为键，而非永远不变的 _jhsDefaultQuality
        const currentKey = videoEl.dataset.jhsQuality || defaultQuality;
        const existingToolbar = toolbarHost.querySelector(':scope > #video-bottom-toolbar');
        if (existingToolbar) {
            if (existingToolbar.dataset.jhsQuality === currentKey && !!existingToolbar._jhsFollow === inFancybox) return;
            stopToolbarFollow(existingToolbar);
            existingToolbar.remove();
        }

        // 清理其他容器上的旧工具条
        document.querySelectorAll('#video-bottom-toolbar').forEach(tb => {
            if (!toolbarHost.contains(tb)) { stopToolbarFollow(tb); tb.remove(); }
        });

        if (!inFancybox) parent.style.position = 'relative';
        const toolbar = document.createElement('div');
        toolbar.id = 'video-bottom-toolbar';
        toolbar.dataset.jhsQuality = currentKey;
        toolbar._jhsFollow = inFancybox;
        if (inFancybox) {
            // 固定定位 + 逐帧跟随：紧贴视频下缘、水平居中；无额外底色（按钮自带深色底，与截图一致）
            toolbar.style.cssText = 'position:fixed;z-index:100000000;display:flex;justify-content:center;transform:translateX(-50%);max-width:92vw;';
        } else {
            // 【修复】强制 100% 宽度并使用 justify-content: center 让内部元素居中
            toolbar.style.cssText = 'display:flex;justify-content:center;width:100%;margin-top:2px;';
        }
        const group = document.createElement('div');
        // 【修复】按钮组内部也居中，并稍微加大按钮间距(gap:8px)使其更美观
        group.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center;';

        QUALITY_OPTIONS.forEach(option => {
            const url = dmmVideoMap[option.quality];
            if (!url) return;
            const isActive = defaultQuality === option.quality;
            const btn = document.createElement('button');
            btn.className = 'video-control-btn' + (isActive ? ' active' : '');
            btn.dataset.quality = option.quality;
            btn.dataset.videoSrc = url;
            btn.textContent = option.text;
            group.appendChild(btn);
        });
        toolbar.appendChild(group);
        toolbarHost.appendChild(toolbar);
        if (inFancybox) {
            startToolbarFollow(toolbar, () => (videoEl.isConnected ? videoEl : pickJhsLiveVideo()));
        }
    
        // ===== 核心：画质切换点击处理（对齐 JHS handleVideo 内的切换逻辑） =====
        group.addEventListener('click', async (e) => {
            const btn = e.target.closest('.video-control-btn');
            if (!btn || btn.classList.contains('active')) return;
        
            const liveVideo = videoEl.isConnected ? videoEl : pickJhsLiveVideo();
            if (!liveVideo || !liveVideo.isConnected) return;
        
            // 【核心修复】上锁：这期间 MutationObserver / 懒钩子的增强逻辑必须让路
            liveVideo._jhsSwitching = true;
        
            const oldSrc = liveVideo.getAttribute('src') || '';
            const oldQuality = liveVideo.dataset.jhsQuality || '';
            const currentTime = liveVideo.currentTime || 0;
            const wasPlaying = !liveVideo.paused;
        
            try {
                if (wasPlaying) { try { liveVideo.pause(); } catch (e) {} }
        
                ensureNoSourceChildren(liveVideo);
        
                // 先落状态，再换源：即使异步期间观察器插入，也不会写回默认画质
                liveVideo.dataset.jhsQuality = btn.dataset.quality;
                liveVideo.setAttribute('src', btn.dataset.videoSrc);
                liveVideo.load();
        
                const ready = await waitForVideoReady(liveVideo, 12000);
        
                if (ready) {
                    seekVideoSafe(liveVideo, currentTime);
                    if (wasPlaying) await playJhsVideoSafely(liveVideo);
                    // 【关键】立即同步 _jhsDefaultQuality，防止后续重入用旧值重建工具条
                    liveVideo._jhsDefaultQuality = btn.dataset.quality;
                    // 同步工具条的幂等键
                    const tb = group.closest('#video-bottom-toolbar');
                    if (tb) tb.dataset.jhsQuality = btn.dataset.quality;
                    group.querySelectorAll('.video-control-btn').forEach(b => {
                        b.classList.toggle('active', b === btn);
                        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
                    });
                } else {
                    // 失败回退，同时回退状态，避免状态与画面不一致
                    liveVideo.dataset.jhsQuality = oldQuality;
                    if (oldSrc) {
                        liveVideo.setAttribute('src', oldSrc);
                        liveVideo.load();
                        await waitForVideoReady(liveVideo);
                        seekVideoSafe(liveVideo, currentTime);
                        if (wasPlaying) await playJhsVideoSafely(liveVideo);
                    }
                }
            } catch (err) {
                console.error('[画质切换] 失败:', err);
            } finally {
                liveVideo._jhsSwitching = false;
            }
        });
    }

    // ---------- 封面快捷按钮：长缩略图 / 预览视频 ----------
    const COVER_SCREEN_SVG = '<svg t="1750691468062" class="jhs-icon icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="200" height="200"><path d="M288 160a64 64 0 0 0-64 64v576a64 64 0 0 0 64 64h448a64 64 0 0 0 64-64v-576a64 64 0 0 0-64-64h-448m0-64h448a128 128 0 0 1 128 128v576a128 128 0 0 1-128 128h-448a128 128 0 0 1-128-128v-576a128 128 0 0 1 128-128z" fill="#4078FD"></path><path d="M416 352m-64 0a64 64 0 1 0 128 0 64 64 0 1 0-128 0Z" fill="#FE9C23"></path><path d="M352 732.448a32 32 0 0 1-32-32v-160a32 32 0 0 1 44.224-29.568l130.112 53.632 153.952-169.984a32 32 0 0 1 55.712 21.472v284.448a32 32 0 0 1-32 32z m0-32h320z" fill="#4078FD" opacity=".2"></path><path d="M672 416l-169.088 186.656-150.912-62.208v160h320V416m0-32a32 32 0 0 1 32 32v284.448a32 32 0 0 1-32 32h-320a32 32 0 0 1-32-32v-160a32 32 0 0 1 44.192-29.6l130.112 53.632 153.984-169.984a32 32 0 0 1 23.712-10.496z" fill="#4078FD"></path></svg>';
    const COVER_VIDEO_SVG = '<svg t="1749003664455" class="jhs-icon icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="200" height="200"><path d="M825.6 153.6H198.4C124.5 153.6 64 214.1 64 288v448c0 73.9 60.5 134.4 134.4 134.4h627.2c73.9 0 134.4-60.5 134.4-134.4V288c0-73.9-60.5-134.4-134.4-134.4z m-138.2 44.8l112 112H706l-112-112h93.4z m-156.8 0l112 112H526.7l-112-112h115.9z m-179.2 0l112 112H347.5l-112-112h115.9zM108.8 288c0-41.4 28.4-76.1 66.7-86.3l108.7 108.7H108.8V288z m806.4 448c0 49.4-40.2 89.6-89.6 89.6H198.4c-49.4 0-89.6-40.2-89.6-89.6V355.2h806.4V736z m0-425.6h-52.5l-112-112h74.9c49.4 0 89.6 40.2 89.6 89.6v22.4z"></path><path d="M454 687.2l149.3-77.6c27.5-13.8 27.5-53 0-66.8L468 472.2c-31.2-15.6-68 7.1-68 42v139.6c0 27.8 29.2 45.8 54 33.4zM444.8 512l134.4 67.2-134.4 67.2V512z"></path></svg>';
    const COVER_RECOVERY_VIDEO_SVG = '<svg class="jhs-icon icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="200" height="200"><path d="M938.666667 553.92V768c0 64.8-52.533333 117.333333-117.333334 117.333333H202.666667c-64.8 0-117.333333-52.533333-117.333334-117.333333V256c0-64.8 52.533333-117.333333 117.333334-117.333333h618.666666c64.8 0 117.333333 52.533333 117.333334 117.333333v297.92z m-64-74.624V256a53.333333 53.333333 0 0 0-53.333334-53.333333H202.666667a53.333333 53.333333 0 0 0-53.333334 53.333333v344.48A290.090667 290.090667 0 0 1 192 597.333333a286.88 286.88 0 0 1 183.296 65.845334C427.029333 528.384 556.906667 437.333333 704 437.333333c65.706667 0 126.997333 16.778667 170.666667 41.962667z m0 82.24c-5.333333-8.32-21.130667-21.653333-43.648-32.917333C796.768 511.488 753.045333 501.333333 704 501.333333c-121.770667 0-229.130667 76.266667-270.432 188.693334-2.730667 7.445333-7.402667 20.32-13.994667 38.581333-7.68 21.301333-34.453333 28.106667-51.370666 13.056-16.437333-14.634667-28.554667-25.066667-36.138667-31.146667A222.890667 222.890667 0 0 0 192 661.333333c-14.464 0-28.725333 1.365333-42.666667 4.053334V768a53.333333 53.333333 0 0 0 53.333334 53.333333h618.666666a53.333333 53.333333 0 0 0 53.333334-53.333333V561.525333zM320 480a96 96 0 1 1 0-192 96 96 0 0 1 0 192z m0-64a32 32 0 1 0 0-64 32 32 0 0 0 0 64z" fill="#000000"></path></svg>';

    // 列表页每个 item 的 tags 行尾部追加 tool-box（📏长缩略图 + ▶预览视频），受各自开关控制；无 .tags 行的卡片（如"每周推荐"）自动补一行工具栏
    // 样式对齐 CoverButtonPlugin：.tool-box span 默认 opacity .3，悬停变 1；SVG 路径蓝色/暗色白色
    function addCoverQuickButtons() {
        if (!config.enableScreenSvg && !config.enableVideoSvg) return;
        // 关键修复：样式必须在创建按钮前注入（且独立于弹窗样式）。
        // 此前 svg 内联 fill="#4078FD"（浅色主题配色）+ 覆盖 CSS 只在第一次弹窗时才注入，
        // 导致刷新后暗色主题下按钮仍是浅色配色；同时剥离内联 fill，让 CSS 完全接管颜色。
        injectCoverButtonStyles();
        document.querySelectorAll('.movie-list .item').forEach(item => {
            if (item.querySelector('.jhs-tool-box')) return; // 幂等
            let tagsRow = item.querySelector('.tags');
            // 🚀 适配"每周推荐"(#recommend-container)等无 .tags 行的卡片：
            // 其结构为 a > (.cover + .video-title + .score)，在链接末尾补一行右对齐工具栏
            if (!tagsRow) {
                if (!extractItemCode(item)) return; // 无番号的卡片（演员/片商等）不加空工具栏
                const host = item.querySelector('a.box') || item.querySelector('a[href*="/v/"]') || item;
                tagsRow = document.createElement('div');
                tagsRow.className = 'jhs-tags-fallback';
                tagsRow.style.cssText = 'display:flex;align-items:center;justify-content:flex-end;';
                host.appendChild(tagsRow);
            }
            const toolBox = document.createElement('div');
            toolBox.className = 'tool-box jhs-tool-box';
            toolBox.style.cssText = 'margin-left:auto;display:flex;align-items:center;';
            if (config.enableScreenSvg) {
                const screenBtn = document.createElement('span');
                screenBtn.className = 'screenSvg';
                screenBtn.title = '长缩略图';
                // 对齐 JAV-JHS：内联仅 margin-right:15px，尺寸/透明度由注入 CSS（.jhs-icon / .jhs-tool-box span）控制
                screenBtn.style.cssText = 'margin-right:15px;cursor:pointer;';
                screenBtn.innerHTML = COVER_SCREEN_SVG;
                toolBox.appendChild(screenBtn);
            }
            if (config.enableVideoSvg) {
                const videoBtn = document.createElement('span');
                videoBtn.className = 'videoSvg';
                videoBtn.title = '播放预览视频';
                videoBtn.dataset.state = 'idle';
                videoBtn.style.cssText = 'margin-right:15px;cursor:pointer;';
                videoBtn.innerHTML = COVER_VIDEO_SVG;
                toolBox.appendChild(videoBtn);
            }
            tagsRow.appendChild(toolBox);
        });
    }

    // 快捷按钮行为：一次性 document 委托绑定（动态追加的按钮天然生效）
    function bindCoverQuickButtonEvents() {
        if (bindCoverQuickButtonEvents._bound) return;
        bindCoverQuickButtonEvents._bound = true;

        // 📏 长缩略图：取该卡片番号 → getScreenshot → lightbox 全屏查看
        document.addEventListener('click', async (e) => {
            const btn = e.target.closest && e.target.closest('.jhs-tool-box .screenSvg');
            if (!btn) return;
            e.preventDefault();
            e.stopPropagation();
            if (bindCoverQuickButtonEvents._screenLoading) return; // 防连点重复请求
            const item = btn.closest('.movie-list .item');
            if (!item) return;
            let code = extractItemCode(item);
            if (!code) return;
            code = code.replace('FC2-', '');
            bindCoverQuickButtonEvents._screenLoading = true;
            const prevHtml = btn.innerHTML;
            btn.style.opacity = '1';
            btn.title = '加载中...';
            try {
                const imgUrl = await getScreenshot(code);
                showImageViewer(imgUrl);
            } catch (err) {
                jhsToast('长缩略图获取失败: ' + (err.message || err));
            } finally {
                bindCoverQuickButtonEvents._screenLoading = false;
                btn.style.opacity = '';
                btn.title = '长缩略图';
                btn.innerHTML = prevHtml;
            }
        });

        // ▶ 预览视频：就地覆盖 <video> 播放 DMM 高画质预告片；再点切回封面。同时只允许一个在播
        document.addEventListener('click', async (e) => {
            const btn = e.target.closest && e.target.closest('.jhs-tool-box .videoSvg');
            if (!btn) return;
            e.preventDefault();
            e.stopPropagation();
            const item = btn.closest('.movie-list .item');
            if (!item) return;

 // 先把其它正在播放的卡片恢复成封面状态
            document.querySelectorAll('.videoSvg[data-state="playing"]').forEach(otherBtn => {
                if (otherBtn === btn) return;
                const otherItem = otherBtn.closest('.movie-list .item');
                const otherCode = extractItemCode(otherItem);
                const otherVideo = otherItem.querySelector('#' + CSS.escape(otherCode + '_preview_video'));
                if (otherVideo) { otherVideo.pause(); otherVideo.parentElement.remove(); }
                const otherImg = otherItem.querySelector('.cover img');
                if (otherImg) otherImg.style.display = '';
                otherBtn.innerHTML = COVER_VIDEO_SVG;
                otherBtn.title = '播放预览视频';
                otherBtn.dataset.state = 'idle';
            });

            const code = extractItemCode(item);
            if (!code) return;
            if (bindCoverQuickButtonEvents._videoLoading && bindCoverQuickButtonEvents._videoLoading === code) return; // 同番号防连点
            const img = item.querySelector('.cover img');
            if (!img) { jhsToast('没有找到封面图片'); return; }
            const videoId = `${code}_preview_video`;
            let videoEl = item.querySelector('#' + CSS.escape(videoId));

            if (btn.dataset.state === 'playing' && videoEl) {
                // 切回封面
                videoEl.pause();
                videoEl.parentElement.remove();
                img.style.display = '';
                btn.innerHTML = COVER_VIDEO_SVG;
                btn.title = '播放预览视频';
                btn.dataset.state = 'idle';
                return;
            }

            if (videoEl) {
                // 已有缓存的视频节点：直接复用播放
                videoEl.parentElement.style.display = '';
                applyJhsMutedPreference(videoEl); // 默认有声（跟随记忆偏好），对齐 JAV-JHS showVideo
                playJhsVideoSafely(videoEl);
                img.style.display = 'none';
                btn.innerHTML = COVER_RECOVERY_VIDEO_SVG;
                btn.title = '切回封面';
                btn.dataset.state = 'playing';
                return;
            }

            const poster = img.currentSrc || img.src;
            // 关键修复：逐行照搬 JAV-JHS CoverButtonPlugin.showVideo——先 await getDmmVideo 拿到地址，
            // 再创建【带 src、无 muted 属性】的 <video>，随后同步执行 load() → muted=false → play()。
            // （此前自创的"手势内先建空 src 占位、解析完再替换 src"方案是错的：空 src 元素在浏览器
            // 自动播放策略中不占用媒体授权槽位，随后异步换 src 播放时已脱离手势，被强制降级为静音——
            // 这正是"封面快捷按钮播放预览视频依旧默认禁音"的真正根因；JAV-JHS 原版实测正常即因为此顺序）
            bindCoverQuickButtonEvents._videoLoading = code;
            btn.title = '解析中...';
            let dmmVideoMap = null;
            try {
                dmmVideoMap = await getDmmVideo(code);
            } finally {
                bindCoverQuickButtonEvents._videoLoading = null;
            }
            if (!dmmVideoMap) {
                jhsToast('未解析到视频');
                btn.dataset.state = 'idle';
                btn.title = '播放预览视频';
                return;
            }
            const quality = selectDefaultQuality(Object.keys(dmmVideoMap), config.videoQuality);
            const videoUrl = dmmVideoMap[quality];
            if (!videoUrl) {
                jhsToast('未解析到视频');
                btn.dataset.state = 'idle';
                btn.title = '播放预览视频';
                return;
            }
            const cover = item.querySelector('.cover') || img.parentElement;
            if (!cover || !cover.isConnected) return;
            if (getComputedStyle(cover).position === 'static') cover.style.position = 'relative';
            const wrap = document.createElement('div');
            wrap.className = 'jhs-cover-video-wrap';
            wrap.style.cssText = 'display:flex;justify-content:center;align-items:center;position:absolute;top:0;left:0;height:100%;width:100%;z-index:10;overflow:hidden;background:#000;';
            // HTML 上不写 muted（对齐 JAV-JHS showVideo 的 videoHtml），声音状态由下面的 JS 赋值决定
            wrap.innerHTML = `<video src="${videoUrl}" poster="${poster}" id="${videoId}" controls loop playsinline
                style="max-height:100%;max-width:100%;object-fit:contain"></video>`;
            cover.appendChild(wrap);
            img.style.display = 'none';
            btn.innerHTML = COVER_RECOVERY_VIDEO_SVG;
            btn.title = '切回封面';
            btn.dataset.state = 'playing';
            const v = wrap.querySelector('video');
            v._jhsDmmMap = dmmVideoMap; // 供后续扩展（画质映射）使用
            // 与 JAV-JHS showVideo 结尾三行一致：load() → muted=false（记忆偏好）→ play()
            v.load();
            applyJhsMutedPreference(v);
            playJhsVideoSafely(v);
        });
    }
    
    // CSS样式注入（根据配置动态生成）
    function injectStyles() {
        let styles = '';  
  
        // “更多短评需VIP或App查看”控件由 applyInstantPurifyCss 统一控制；
        // 开启 loadReviews 时隐藏该原生 VIP 提示，避免与增强后的评论区重复显示。

        // ================= 短评区专属美化 (严格限制作用域，绝不污染磁链) =================
        styles += `
            #reviews dl.review-items { margin-top: 12px; }
            
            /* 短评卡片化（原生 + 第三方追加共用） */
            #reviews dl.review-items dt.review-item,
            #reviews-container dt.review-item,
            dt.ht-review-appended {
                padding: 12px 16px;
                margin: 0 0 10px 0;
                border-radius: 8px;
                background: rgba(128,128,128,0.05);
                border: 1px solid rgba(128,128,128,0.12);
                transition: background .2s ease, border-color .2s ease, box-shadow .2s ease;
            }
            #reviews dl.review-items dt.review-item:hover,
            #reviews-container dt.review-item:hover,
            dt.ht-review-appended:hover {
                background: rgba(128,128,128,0.09);
                box-shadow: 0 2px 8px rgba(0,0,0,0.06);
            }
            
            /* 短评暗色模式适配 */
            html[data-theme="dark"] #reviews dl.review-items dt.review-item,
            html[data-theme="dark"] #reviews-container dt.review-item,
            html[data-theme="dark"] dt.ht-review-appended {
                background: rgba(255,255,255,0.04);
                border-color: rgba(255,255,255,0.08);
            }
            html[data-theme="dark"] #reviews dl.review-items dt.review-item:hover,
            html[data-theme="dark"] #reviews-container dt.review-item:hover,
            html[data-theme="dark"] dt.ht-review-appended:hover {
                background: rgba(255,255,255,0.08);
                box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            }

            /* 短评内部元素微调 */
            #reviews dl.review-items .review-title, #reviews-container .review-title { line-height: 1.9; }
            #reviews dl.review-items .review-title .time, #reviews-container .review-title .time { color: #999; font-size: 12px; margin-left: 6px; }
            html[data-theme="dark"] #reviews dl.review-items .review-title .time,
            html[data-theme="dark"] #reviews-container .review-title .time { color: #777; }
            
            #reviews dl.review-items .likes .button, #reviews-container .likes .button { display: inline-flex; align-items: center; }
            #reviews dl.review-items .likes .button .likes-count, #reviews-container .likes .button .likes-count { margin-left: 5px; font-weight: 600; }
            .ht-static-like { pointer-events: none; }

            /* 第三方评论专属标识 */
            dt.ht-review-appended { border-left: 3px solid #3273dc; }
            html[data-theme="dark"] dt.ht-review-appended { border-left-color: #00d1b2; }
            .ht-third-tag {
                display: inline-block; height: 18px; line-height: 18px; padding: 0 6px;
                margin-left: 4px; border-radius: 4px; font-size: 11px; vertical-align: 2px;
                background: rgba(50,115,220,0.12); color: #3273dc;
            }
            html[data-theme="dark"] .ht-third-tag { background: rgba(0,209,178,0.15); color: #00d1b2; }
            .ht-stars { color: #f4b731; letter-spacing: 1px; margin-left: 4px; }
            
            #reviews dl.review-items .content, #reviews-container .content { margin-top: 6px; }
            #reviews dl.review-items .content p, #reviews-container .content p { margin: 0; line-height: 1.7; word-break: break-word; }
        `;

        // ================= 磁链区专属美化 (严格限制在 #magnets-content 内) =================
        styles += `
            #magnets-content {
                display: flex;
                flex-direction: column;
                gap: 10px;
                margin-top: 10px;
            }

            /* 磁链卡片化（排除广告和排序控件，只作用于 .item） */
            #magnets-content > .item {
                padding: 12px 16px;
                border-radius: 8px;
                background: rgba(128,128,128,0.04);
                border: 1px solid rgba(128,128,128,0.12);
                transition: all 0.2s ease;
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 12px;
            }
            #magnets-content > .item:hover {
                background: rgba(128,128,128,0.08);
                border-color: rgba(128,128,128,0.25);
                box-shadow: 0 2px 8px rgba(0,0,0,0.06);
            }
            
            /* 磁链暗色模式适配 */
            html[data-theme="dark"] #magnets-content > .item {
                background: rgba(255,255,255,0.03);
                border-color: rgba(255,255,255,0.08);
            }
            html[data-theme="dark"] #magnets-content > .item:hover {
                background: rgba(255,255,255,0.07);
                border-color: rgba(255,255,255,0.15);
                box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            }

            /* 磁链名称区（自适应占据剩余空间） */
            #magnets-content > .item .magnet-name {
                flex: 1 1 auto;
                min-width: 200px;
            }
            #magnets-content > .item .magnet-name a {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 8px;
                color: inherit;
                text-decoration: none;
            }
            #magnets-content > .item .magnet-name .name {
                font-weight: 600;
                font-size: 14px;
                color: #333;
                word-break: break-all;
            }
            html[data-theme="dark"] #magnets-content > .item .magnet-name .name { color: #e0e0e0; }
            
            #magnets-content > .item .magnet-name .meta {
                font-size: 12px;
                color: #888;
            }
            html[data-theme="dark"] #magnets-content > .item .magnet-name .meta { color: #999; }

            /* 磁链日期区 */
            #magnets-content > .item .date {
                flex: 0 0 auto;
                font-size: 13px;
                color: #666;
            }
            html[data-theme="dark"] #magnets-content > .item .date { color: #aaa; }

            /* 磁链按钮区 */
            #magnets-content > .item .buttons {
                flex: 0 0 auto;
                display: flex;
                gap: 6px;
            }
            #magnets-content > .item .buttons .button {
                font-size: 12px;
                padding: 4px 10px;
                height: auto;
                border-radius: 4px;
            }
        `;
        
        // 🚀 相关清单增强样式（受 loadRelated 开关控制）
            if (config.loadRelated) {
                styles += `
                /* 自定义 Tab 样式融合 */
                .ht-related-tab-li a { cursor: pointer; }
                .ht-related-tab-li.is-active a {
                    color: #3273dc !important;
                    border-bottom-color: #3273dc !important;
                }
                html[data-theme="dark"] .ht-related-tab-li.is-active a {
                    color: #00d1b2 !important;
                    border-bottom-color: #00d1b2 !important;
                }
                
                /* 独立内容面板 */
                .ht-related-content-panel {
                    margin-top: 20px;
                    padding: 15px;
                    border: 1px solid rgba(128,128,128,0.15);
                    border-radius: 8px;
                    background: rgba(128,128,128,0.02);
                }
                html[data-theme="dark"] .ht-related-content-panel {
                    border-color: rgba(255,255,255,0.1);
                    background: rgba(255,255,255,0.02);
                }
        
                /* 列表项样式 */
                .ht-related-item {
                    padding: 10px 0;
                    border-bottom: 1px solid rgba(128,128,128,0.1);
                }
                .ht-related-item:last-child { border-bottom: none; }
                .ht-related-item-title {
                    display: flex;
                    align-items: baseline;
                    gap: 8px;
                }
                .ht-related-index {
                    color: #999;
                    font-size: 12px;
                    flex-shrink: 0;
                }
                .ht-related-item-title a {
                    color: #3273dc;
                    text-decoration: none;
                    font-weight: 500;
                    font-size: 14px;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .ht-related-item-title a:hover { text-decoration: underline; }
                .ht-related-meta {
                    display: flex;
                    gap: 16px;
                    margin-top: 4px;
                    font-size: 12px;
                    color: #888;
                    flex-wrap: wrap;
                }
                .ht-related-load-more {
                    display: block;
                    width: 100%;
                    padding: 10px;
                    margin-top: 10px;
                    border: 1px solid #ddd;
                    border-radius: 6px;
                    background: #f9f9f9;
                    cursor: pointer;
                    font-size: 13px;
                    text-align: center;
                    transition: background 0.2s;
                }
                .ht-related-load-more:hover { background: #eee; }
                .ht-related-empty, .ht-related-loading {
                    text-align: center;
                    color: #999;
                    padding: 20px 0;
                    font-size: 13px;
                }
                
                /* 暗色模式适配 */
                html[data-theme="dark"] .ht-related-item { border-bottom-color: rgba(255,255,255,0.08); }
                html[data-theme="dark"] .ht-related-item-title a { color: #00d1b2; }
                html[data-theme="dark"] .ht-related-meta { color: #999; }
                html[data-theme="dark"] .ht-related-load-more { background: #2a2a2a; border-color: #444; color: #ccc; }
                html[data-theme="dark"] .ht-related-load-more:hover { background: #333; }
                `;
            }
        
        // 🚀 搜索栏深度美化（受 beautifySearchBar 开关控制）
        if (config.beautifySearchBar) {
            styles += `
                /* 核心修复：隐藏网站自带 has-left-sep 左侧分隔竖线（美化加间距后它会悬空暴露） */
                .search-panel .control.has-left-sep {
                    border-left: none !important;
                    padding-left: 0 !important;
                    margin-left: 0 !important;
                }
                .search-panel .control.has-left-sep::before,
                .search-panel .control.has-left-sep::after {
                    display: none !important;
                    content: none !important;
                }
                /* 整体容器：毛玻璃背景与悬浮阴影 */
                .search-bar-wrap {
                    padding: 12px 16px !important;
                    background: rgba(255, 255, 255, 0.65);
                    backdrop-filter: blur(12px);
                    -webkit-backdrop-filter: blur(12px);
                    border-radius: 16px !important;
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.04), 0 2px 8px rgba(0, 0, 0, 0.02);
                    border: 1px solid rgba(255, 255, 255, 0.8);
                    transition: all 0.3s ease;
                }
                /* 强制使用 flex 布局并增加间距，打破 Bulma 默认的紧凑粘连 */
                .search-panel.field.has-addons {
                    display: flex !important;
                    align-items: center !important;
                    gap: 8px !important;
                    margin-bottom: 0 !important;
                }
                .search-panel .control { margin-right: 0 !important; }
                
                /* 核心：强制覆盖 Bulma has-addons 的圆角清除机制，让每个组件都有独立圆角 */
                .search-panel .control .input,
                .search-panel .control .select select,
                .search-panel .control .button {
                    border-radius: 10px !important;
                    height: 42px !important;
                    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
                }

                /* 下拉框样式 */
                .search-type .select select {
                    border: 1px solid #e0e0e0;
                    background-color: #f8f9fa;
                    font-weight: 500;
                    color: #4a4a4a;
                    padding-left: 12px;
                    padding-right: 30px;
                }
                .search-type .select select:hover { border-color: #3273dc; }
                .search-type .select::after { border-color: #3273dc !important; }

                /* 输入框样式与聚焦发光效果 */
                .search-input .input {
                    border: 1px solid #e0e0e0;
                    background-color: #f8f9fa;
                    font-size: 15px;
                    box-shadow: inset 0 1px 2px rgba(0,0,0,0.02);
                }
                .search-input .input:focus {
                    border-color: #3273dc;
                    background-color: #fff;
                    box-shadow: 0 0 0 3px rgba(50, 115, 220, 0.15), inset 0 1px 2px rgba(0,0,0,0.02);
                    outline: none;
                }

                /* 高级搜索按钮 (次级按钮风格) */
                .advanced-search .button {
                    width: 42px !important;
                    padding: 0 !important;
                    background: #f8f9fa;
                    border: 1px solid #e0e0e0;
                    color: #666;
                }
                .advanced-search .button:hover {
                    background: #e9ecef;
                    border-color: #3273dc;
                    color: #3273dc;
                    transform: translateY(-1px);
                }
                .advanced-search .button .icon { margin: 0 !important; font-size: 18px; letter-spacing: 1px; }

                /* 搜索提交按钮 (主色调渐变 + 悬停上浮) */
                .search-submit .button {
                    padding: 0 24px !important;
                    font-weight: 600;
                    font-size: 15px;
                    background: linear-gradient(135deg, #3273dc 0%, #2366d1 100%);
                    border: none !important;
                    color: #fff;
                    box-shadow: 0 4px 12px rgba(50, 115, 220, 0.3);
                }
                .search-submit .button:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 16px rgba(50, 115, 220, 0.45);
                    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
                }
                .search-submit .button:active {
                    transform: translateY(0);
                    box-shadow: 0 2px 6px rgba(50, 115, 220, 0.3);
                }

                /* ============ 暗色模式完美适配 ============ */
                html[data-theme="dark"] .search-bar-wrap {
                    background: rgba(30, 30, 30, 0.65);
                    border: 1px solid rgba(255, 255, 255, 0.05);
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
                }
                html[data-theme="dark"] .search-type .select select,
                html[data-theme="dark"] .search-input .input,
                html[data-theme="dark"] .advanced-search .button {
                    background-color: #2a2a2a;
                    border-color: #444;
                    color: #ddd;
                }
                html[data-theme="dark"] .search-input .input:focus {
                    background-color: #333;
                    border-color: #00d1b2;
                    box-shadow: 0 0 0 3px rgba(0, 209, 178, 0.2);
                }
                html[data-theme="dark"] .search-type .select::after { border-color: #00d1b2 !important; }
                html[data-theme="dark"] .advanced-search .button:hover {
                    background: #333;
                    border-color: #00d1b2;
                    color: #00d1b2;
                }
                html[data-theme="dark"] .search-submit .button {
                    background: linear-gradient(135deg, #00d1b2 0%, #00bfa5 100%);
                    color: #000;
                    box-shadow: 0 4px 12px rgba(0, 209, 178, 0.2);
                }
                html[data-theme="dark"] .search-submit .button:hover {
                    background: linear-gradient(135deg, #00e6c3 0%, #00d1b2 100%);
                    box-shadow: 0 6px 16px rgba(0, 209, 178, 0.35);
                }
            `;
        }
  
        // 立即通过 CSS 隐藏应用推广横幅（彻底隐藏），防止刷新时短暂显示；同时自动点击其关闭按钮，让网站写入 30 天免打扰 cookie(hide_app_banner_v2)    
        if (config.hideBanner) {    
            styles += "aside.app-banner, nav.app-desktop-banner { display: none !important; }";    
        }
        
        // 为分页样式优化并添加跳转到指定页码功能，按钮风格自动适配网站主题(light/dark/auto）  
        if (config.paginationJump) {    
            styles += `    
                /* 分页容器样式优化 - 不改变原有结构 */    
                ul.pagination-list {    
                    display: flex;    
                    gap: 6px;    
                    justify-content: center;    
                    align-items: center;    
                    padding: 10px 0;    
                }    
      
                /* 所有分页按钮统一外观（包括移动后的上一页/下一页） */    
                .pagination-link {    
                    padding: 6px 12px;    
                    border-radius: 8px;    
                    border: 1px solid #ddd;    
                    color: #333;    
                    background-color: #fff;    
                    transition: all 0.2s ease;    
                    font-weight: 500;    
                    font-size: 14px;    
                }    
      
                /* 鼠标悬停效果 */    
                .pagination-link:hover {    
                    background-color: #f0f0f0;    
                    border-color: #bbb;    
                    color: #111;    
                }    
      
                /* 当前页样式突出 */    
                .pagination-link.is-current {    
                    background-color: #3273dc !important;    
                    color: white !important;    
                    border-color: #3273dc !important;    
                    font-weight: bold;    
                    box-shadow: 0 2px 6px rgba(50,115,220,0.3);    
                    cursor: default;    
                }    
      
                /* 省略号样式微调 */    
                .pagination-ellipsis {    
                    color: #888;    
                    padding: 0 6px;    
                    font-size: 16px;    
                    user-select: none;    
                }    
      
                /* 跳页输入框样式 */    
                .pagination-jump {    
                    display: flex;    
                    align-items: center;    
                    gap: 6px;    
                    margin-left: 10px;    
                }    
      
                .pagination-jump input {    
                    width: 60px;    
                    padding: 5px 6px;    
                    border: 1px solid #ccc;    
                    border-radius: 6px;    
                    font-size: 14px;    
                    outline: none;    
                }    
      
                .pagination-jump button {    
                    padding: 5px 10px;    
                    font-size: 14px;    
                    border: 1px solid #ccc;    
                    border-radius: 6px;    
                    background-color: #f5f5f5;    
                    cursor: pointer;    
                    transition: background-color 0.2s;    
                }    
      
                .pagination-jump button:hover {    
                    background-color: #e0e0e0;    
                }    
      
                /* 隐藏原位置的上一页/下一页按钮（因为我们会移动它们到ul中） */    
                .pagination-previous:not(.pagination-link),    
                .pagination-next:not(.pagination-link) {    
                    display: none !important;    
                }    
      
                /* 移动后的上一页/下一页按钮样式统一（添加 .pagination-link 类后生效） */    
                .pagination-previous.pagination-link,    
                .pagination-next.pagination-link {    
                    margin: 0 3px; /* 紧邻跳转按钮和彼此 */    
                }    
      
                /* 暗色模式适配（自动检测） */    
                @media (prefers-color-scheme: dark) {    
                    .pagination-link {    
                        background-color: #1e1e1e;    
                        color: #ddd;    
                        border-color: #444;    
                    }    
      
                    .pagination-link:hover {    
                        background-color: #2a2a2a;    
                        border-color: #555;    
                        color: #fff;    
                    }    
      
                    .pagination-link.is-current {    
                        background-color: #00bfa5 !important;    
                        color: black !important;    
                        border-color: #00bfa5 !important;    
                    }    
      
                    .pagination-ellipsis {    
                        color: #aaa;    
                    }    
      
                    .pagination-jump input {    
                        background-color: #2c2c2c;    
                        color: #ddd;    
                        border-color: #555;    
                    }
                    .pagination-jump button {    
                        background-color: #444;    
                        color: #ccc;    
                        border-color: #666;    
                    }
                    .pagination-jump button:hover {    
                        background-color: #555;    
                        color: #fff;    
                    }    
                }    
            `;    
        }    
  
        // 手动翻译按钮样式    
        if (config.retryButton) {    
            styles += `    
                /* 手动翻译按钮样式 */    
                .translate-retry-btn {    
                    position: fixed;    
                    right: 20px;    
                    bottom: 20px;    
                    background-color: #3273dc;    
                    color: white;    
                    border: none;    
                    border-radius: 4px;    
                    padding: 8px 12px;    
                    font-size: 14px;    
                    cursor: pointer;    
                    z-index: 9999;    
                    box-shadow: 0 2px 5px rgba(0,0,0,0.2);    
                    transition: all 0.3s ease;    
                }
                .translate-retry-btn:hover {    
                    background-color: #2366d1;    
                    transform: translateY(-2px);    
                    box-shadow: 0 4px 8px rgba(0,0,0,0.3);    
                }
                .translate-retry-btn.success {    
                    background-color: #48c774;    
                }
                .translate-retry-btn.error {    
                    background-color: #f14668;    
                }
                /* 暗色模式下的手动翻译按钮 */
                html[data-theme="dark"] .translate-retry-btn {    
                    background-color: #00d1b2;    
                    color: #222;    
                }
                html[data-theme="dark"] .translate-retry-btn:hover {    
                    background-color: #00c4a7;    
                }
                html[data-theme="dark"] .translate-retry-btn.success {    
                    background-color: #48c774;    
                }
                html[data-theme="dark"] .translate-retry-btn.error {    
                    background-color: #f14668;    
                }    
            `;    
        }    
  
        // 复制按钮样式（自适应暗色/浅色模式按钮样式）    
        if (config.copyButtons) {    
            styles += `    
                .copy-btn {    
                    background: transparent;    
                    font-size: 13px;    
                    border: 1px solid;    
                    border-radius: 4px;    
                    padding: 2px 6px;    
                    margin-left: 10px;    
                    cursor: pointer;    
                    transition: all 0.2s ease;    
                }
                .copy-btn:hover {    
                    background: #ddd;    
                    color: #000;    
                }
                html[data-theme="dark"] .copy-btn {    
                    color: #ccc;    
                    border-color: #555;    
                }
                html[data-theme="dark"] .copy-btn:hover {    
                    background: #444;    
                    color: #fff;    
                }    
            `;    
        }
        
        // 已下载标记功能及备份面板样式
        if (config.downloadMark) {
            styles += `
                /* 封面标记按钮 */
                .movie-list .cover { position: relative; }
                .dl-mark-btn {
                    position: absolute; top: 6px; right: 6px; z-index: 5;
                    width: 26px; height: 26px; border-radius: 50%;
                    border: 1px solid rgba(255,255,255,.6);
                    background: rgba(0,0,0,.45); color: #fff;
                    font-size: 14px; line-height: 1; cursor: pointer; padding: 0;
                    display: flex; align-items: center; justify-content: center;
                    opacity: .7; transition: all .2s ease;
                }
                .dl-mark-btn:hover { opacity: 1; transform: scale(1.1); }
                .dl-mark-btn.marked { background: #48c774; border-color: #48c774; opacity: .95; }
                html[data-theme="dark"] .dl-mark-btn.marked { background: #00bfa5; border-color: #00bfa5; color: #000; }
                /* 详情页标记按钮（尺寸稍大） */
                .dl-mark-btn-detail { width: 34px; height: 34px; font-size: 18px; top: 10px; right: 10px; }

                /* 已下载列表触发按钮 */
                .javdb-watched-trigger {
                    position: fixed; right: 20px; top: 124px;
                    background: #48c774; color: #fff; border: none; border-radius: 6px;
                    padding: 10px 15px; font-size: 14px; cursor: pointer; z-index: 9998;
                    box-shadow: 0 2px 8px rgba(0,0,0,.2); transition: all .3s;
                }
                .javdb-watched-trigger:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,.3); }
                html[data-theme="dark"] .javdb-watched-trigger { background: #00bfa5; color: #000; }

                /* 面板内部通用 */
                .javdb-input {
                    padding: 8px 12px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px; outline: none; width: 100%; box-sizing: border-box;
                }
                html[data-theme="dark"] .javdb-input { background: #2a2a2a; border-color: #444; color: #ddd; }
                .javdb-settings-section { padding: 20px; border-top: 1px solid #e0e0e0; }
                html[data-theme="dark"] .javdb-settings-section { border-top-color: #333; }
                .javdb-settings-section h3 { margin: 0 0 15px 0; font-size: 16px; color: #333; }
                .javdb-settings-section h4 { margin: 15px 0 10px 0; font-size: 14px; color: #333; }
                html[data-theme="dark"] .javdb-settings-section h3, 
                html[data-theme="dark"] .javdb-settings-section h4 { color: #ddd; }
                .javdb-settings-section p { font-size: 12px; color: #666; margin-bottom: 10px; }
                html[data-theme="dark"] .javdb-settings-section p { color: #888; }

                /* 列表管理区 */
                .watched-add-row, .watched-filter-row { display: flex; gap: 8px; margin-bottom: 10px; }
                .watched-add-row input, .watched-filter-row input {
                    flex: 1; padding: 6px 10px; border: 1px solid #ccc; border-radius: 6px;
                    font-size: 14px; outline: none;
                }
                .watched-list { list-style: none; margin: 0; padding: 0; max-height: 45vh; overflow-y: auto; }
                .watched-item {
                    display: flex; flex-direction: column; align-items: flex-start; gap: 4px;
                    padding: 10px 4px; border-bottom: 1px solid #f0f0f0; width: 100%; box-sizing: border-box;
                }
                .watched-item:last-child { border-bottom: none; }
                .watched-code { font-weight: 600; font-family: Consolas, Menlo, monospace; color: #333; word-break: break-all; }
                .watched-actions { display: flex; gap: 6px; flex-shrink: 0; }
                .watched-actions .javdb-btn { padding: 4px 10px; font-size: 12px; }
                .watched-edit-input { width: 140px; padding: 4px 8px; border: 1px solid #ccc; border-radius: 6px; font-size: 13px; }
                .watched-empty { text-align: center; color: #999; padding: 20px 0; font-size: 13px; }

                .watched-info-row { font-size: 12px; color: #888; display: flex; gap: 10px; flex-wrap: wrap; }
                .watched-info-row a { color: #3273dc; text-decoration: none; }
                
                /* 暗色模式 */
                html[data-theme="dark"] .watched-add-row input,
                html[data-theme="dark"] .watched-filter-row input,
                html[data-theme="dark"] .watched-edit-input { background: #2c2c2c; color: #ddd; border-color: #555; }
                html[data-theme="dark"] .watched-item { border-bottom-color: #2a2a2a; }
                html[data-theme="dark"] .watched-code { color: #ddd; }
                html[data-theme="dark"] .watched-info-row a { color: #00d1b2; }
            `;
        }
  
        if (styles) {    
            GM_addStyle(styles);    
        }    
    }  
  
    // 翻译状态记录
    let translationStatus = {
        attempt: 0,
        lastRun: 0,
        success: false
    };  
  
    // 繁体到简体的映射
    const translations = {
        "JavDB 成人影片數據庫": "JavDB 成人影片数据库",
        // 添加更多需要替换的词语
    };  
  
    // Google 翻译详细诊断：仅在控制面板「开发者模式」开启时输出，与 linshi-red 使用相同的 gated logger 方式。
    function msTranslationDebug(event, details, level = 'debug') {
        if (!config.developerModeEnabled) return;
        const method = typeof console[level] === 'function' ? console[level] : console.debug;
        method.call(console, '[JavDB][翻译诊断][' + event + ']', details === undefined ? '' : details);
    }

    // Google 翻译状态可视化：使用独立 data 属性，不改变原有 data-ms-translated 调度状态。
    const JAVDB_MS_STATUS_CLASSES = {
        pending: 'javdb-ms-status-pending',
        working: 'javdb-ms-status-working',
        failed: 'javdb-ms-status-failed',
        same: 'javdb-ms-status-same'
    };
    let msStatusRefreshTimer = null;
    let msAutoRetryTimer = null;
    let msAutoRetryRound = 0;
    const MS_AUTO_RETRY_MAX = 3;

    function ensureMsStatusStyles() {
        if (document.getElementById('javdb-ms-status-style')) return;
        const style = document.createElement('style');
        style.id = 'javdb-ms-status-style';
        style.textContent =
            '.ms-translated-text{font-weight:700!important;color:transparent!important;background:linear-gradient(90deg,#5BCEFA 0%,#c8e8ff 40%,#F5A9B8 100%);-webkit-background-clip:text!important;background-clip:text;-webkit-text-fill-color:transparent!important;}' +
            '.javdb-ms-status-pending{text-decoration:underline dotted rgba(91,206,250,.9)!important;text-underline-offset:3px;}' +
            '.javdb-ms-status-pending::after{content:" …";color:#5BCEFA;font-size:.85em;font-weight:700;}' +
            '.javdb-ms-status-working{text-decoration:underline wavy rgba(91,206,250,.95)!important;text-underline-offset:3px;animation:javdb-ms-working-pulse 1.4s ease-in-out infinite;}' +
            '.javdb-ms-status-working::after{content:" ◌";display:inline-block;color:#5BCEFA;font-size:.95em;font-weight:800;animation:javdb-ms-working-spin 1.1s linear infinite;}' +
            '.javdb-ms-status-failed{outline:1px dashed rgba(245,100,132,.9)!important;outline-offset:2px;text-decoration:underline wavy rgba(245,100,132,.9)!important;text-underline-offset:3px;}' +
            '.javdb-ms-status-failed::after{content:" ⚠";color:#F56C8C;font-size:.9em;font-weight:800;}' +
            '.javdb-ms-status-same{text-decoration:underline dotted rgba(150,150,160,.9)!important;text-underline-offset:3px;}' +
            '.javdb-ms-status-same::after{content:" ⊘";color:#999;font-size:.9em;font-weight:700;}' +
            '@keyframes javdb-ms-working-pulse{0%,100%{text-decoration-color:rgba(91,206,250,.45)}50%{text-decoration-color:rgba(91,206,250,1)}}' +
            '@keyframes javdb-ms-working-spin{to{transform:rotate(360deg)}}' +
            '.javdb-ms-st-box{margin:14px 0 2px;padding:13px 14px;border:1px solid rgba(91,206,250,.25);border-radius:10px;background:linear-gradient(135deg,rgba(91,206,250,.07),rgba(245,169,184,.07));}' +
            '.javdb-ms-st-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;}' +
            '.javdb-ms-st-title{font-size:13px;font-weight:800;background:linear-gradient(90deg,#5BCEFA,#fff 55%,#F5A9B8);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;}' +
            '.javdb-ms-st-btn{border:1px solid rgba(91,206,250,.4);border-radius:999px;padding:4px 10px;background:rgba(91,206,250,.10);color:#319ac5;font-size:11px;cursor:pointer;}' +
            '.javdb-ms-st-btn:hover{background:rgba(91,206,250,.2);}' +
            '.javdb-ms-st-bar{height:6px;border-radius:999px;overflow:hidden;background:rgba(128,128,128,.18);margin-bottom:10px;}' +
            '.javdb-ms-st-bar-fill{display:block;height:100%;width:0;border-radius:999px;background:linear-gradient(90deg,#5BCEFA,#fff 52%,#F5A9B8);transition:width .35s ease;}' +
            '.javdb-ms-st-chips{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;}' +
            '.javdb-ms-st-chip{min-width:0;padding:7px 3px;border-radius:8px;text-align:center;font-size:10px;background:rgba(128,128,128,.08);border:1px solid rgba(128,128,128,.16);}' +
            '.javdb-ms-st-chip b{display:block;font-size:16px;margin-top:3px;font-variant-numeric:tabular-nums;}' +
            '.javdb-ms-st-chip.done{color:#319ac5;border-color:rgba(91,206,250,.35);}' +
            '.javdb-ms-st-chip.busy{color:#319ac5;border-color:rgba(91,206,250,.5);}' +
            '.javdb-ms-st-chip.fail{color:#e65e7c;border-color:rgba(245,100,132,.45);}' +
            '.javdb-ms-st-chip.same{color:#888;}' +
            '.javdb-ms-st-actions{display:flex;justify-content:flex-end;margin-top:10px;}' +
            '#javdb-ms-retry-failed{padding:7px 13px;border-radius:7px;border:1px solid rgba(245,100,132,.55);background:linear-gradient(180deg,rgba(255,107,129,.25),rgba(255,107,129,.09));color:#d94e70;font-size:12px;font-weight:700;cursor:pointer;}' +
            '#javdb-ms-retry-failed:disabled{opacity:.35;filter:grayscale(1);cursor:not-allowed;}' +
            '.javdb-ms-st-legend{display:none;margin-top:10px;padding-top:9px;border-top:1px solid rgba(128,128,128,.18);font-size:11px;line-height:1.9;color:#888;}' +
            '.javdb-ms-st-legend.show{display:block;}' +
            '.javdb-ms-st-legend strong{display:inline-block;min-width:58px;}' +
            'html[data-theme="dark"] .javdb-ms-st-box{background:linear-gradient(135deg,rgba(91,206,250,.08),rgba(245,169,184,.08));}' +
            // 列表卡片标题允许完整换行，避免单行省略导致长标题后半段不可见。
            '.movie-list .item .video-title,.tile-item .video-title,#recommend-container .item>a .video-title,.article-item .article-title{' +
                'display:block!important;min-width:0;max-width:100%;max-height:none!important;white-space:normal!important;' +
                'overflow:visible!important;text-overflow:clip!important;overflow-wrap:anywhere;' +
                '-webkit-line-clamp:unset!important;-webkit-box-orient:initial!important;}' +
            '@media(prefers-reduced-motion:reduce){.javdb-ms-status-working,.javdb-ms-status-working::after{animation:none!important;}}';
        (document.head || document.documentElement).appendChild(style);
    }

    // 状态数据仍记录在卡片根节点，供统计/重试使用；视觉装饰只落在标题节点。
    function getMsStatusVisualTarget(el) {
        if (!el || el.nodeType !== 1) return null;
        if (el.matches('h2.title.is-4, .video-title, .article-title')) return el;
        return el.querySelector('.video-title, .article-title');
    }

    function applyMsStatusDecoration(el) {
        if (!el || el.nodeType !== 1) return;

        // 清理根节点及标题节点上的旧状态类，防止热更新/重试后残留。
        const candidates = [el, ...el.querySelectorAll('.video-title, .article-title')];
        candidates.forEach(target => {
            Object.values(JAVDB_MS_STATUS_CLASSES).forEach(cls => target.classList.remove(cls));
        });

        const status = el.getAttribute('data-javdb-ms-status');
        const visualTarget = getMsStatusVisualTarget(el);
        if (visualTarget && config.translationStatusMarks && status && JAVDB_MS_STATUS_CLASSES[status]) {
            visualTarget.classList.add(JAVDB_MS_STATUS_CLASSES[status]);
        }
    }

    function scheduleMsStatusRefresh() {
        clearTimeout(msStatusRefreshTimer);
        msStatusRefreshTimer = setTimeout(renderMsTranslationStats, 140);
    }

    function setMsTranslationStatus(el, status, message) {
        if (!el || el.nodeType !== 1) return;
        if (!status || status === 'done') {
            el.removeAttribute('data-javdb-ms-status');
            el.removeAttribute('data-javdb-ms-status-msg');
            msTranslationDebug('status.clear', {
                tag: el.tagName,
                id: el.id || '',
                classes: typeof el.className === 'string' ? el.className : '',
                connected: !!el.isConnected
            });
        } else {
            el.setAttribute('data-javdb-ms-status', status);
            if (message) el.setAttribute('data-javdb-ms-status-msg', message);
            else el.removeAttribute('data-javdb-ms-status-msg');
            msTranslationDebug('status.set', {
                tag: el.tagName,
                id: el.id || '',
                classes: typeof el.className === 'string' ? el.className : '',
                status,
                message: message || '',
                connected: !!el.isConnected
            });
        }
        applyMsStatusDecoration(el);
        scheduleMsStatusRefresh();
    }

    function refreshMsStatusDecorations() {
        document.querySelectorAll('[data-javdb-ms-status]').forEach(applyMsStatusDecoration);
        scheduleMsStatusRefresh();
    }

    function renderMsTranslationStats() {
        if (!document.getElementById('ht-st-box')) return;
        const count = selector => document.querySelectorAll(selector).length;
        const stats = {
            done: count('[data-javdb-ms-done="true"]'),
            pending: count('[data-javdb-ms-status="pending"]'),
            working: count('[data-javdb-ms-status="working"]'),
            failed: count('[data-javdb-ms-status="failed"]'),
            same: count('[data-javdb-ms-status="same"]')
        };
        const busy = stats.working + stats.pending;
        const total = stats.done + busy + stats.failed + stats.same;
        const setValue = (id, value) => {
            const el = document.getElementById(id);
            if (el && el.textContent !== String(value)) el.textContent = String(value);
        };
        setValue('ht-num-done', stats.done);
        setValue('ht-num-work', busy);
        setValue('ht-num-fail', stats.failed);
        setValue('ht-num-same', stats.same);

        const workChip = document.getElementById('ht-chip-work');
        if (workChip) workChip.classList.toggle('busy', busy > 0);
        const failChip = document.getElementById('ht-chip-fail');
        if (failChip) failChip.classList.toggle('alert', stats.failed > 0);

        const retry = document.getElementById('ht-retry-btn');
        if (retry) {
            const disabled = !config.translation || stats.failed === 0;
            retry.disabled = disabled;
            retry.classList.toggle('disabled', disabled);
        }

        const fill = document.getElementById('ht-st-bar-fill');
        if (fill) fill.style.width = (total ? Math.round(stats.done / total * 100) : 0) + '%';
        const bar = document.getElementById('ht-st-bar');
        if (bar) bar.classList.toggle('busy', busy > 0);

        const statusText = document.getElementById('ht-status-text');
        if (statusText) {
            if (!config.translation && config.purifyPage === false) statusText.textContent = '已暂停';
            else if (busy > 0) statusText.textContent = '翻译中 ' + busy + ' 项';
            else statusText.textContent = '脚本运行中';
        }
        const dot = document.getElementById('ht-dot');
        if (dot) dot.classList.toggle('inactive', !config.translation && config.purifyPage === false);
    }

    function retryFailedMsTranslations(isManual) {
        if (!config.translation) {
            msTranslationDebug('retry.skipped', { reason: 'translation_disabled' });
            return;
        }
        if (isManual !== false) {
            clearTimeout(msAutoRetryTimer);
            msAutoRetryRound = 0;
        }
        const failed = Array.from(document.querySelectorAll('[data-javdb-ms-status="failed"]'));
        msTranslationDebug('retry.started', {
            manual: isManual !== false,
            failedCount: failed.length,
            targets: failed.map(el => ({
                tag: el.tagName,
                classes: typeof el.className === 'string' ? el.className : '',
                href: el.getAttribute('href') || '',
                message: el.getAttribute('data-javdb-ms-status-msg') || ''
            }))
        });
        failed.forEach(el => {
            el.removeAttribute('data-ms-translated');
            el.removeAttribute('data-javdb-ms-done');
            setMsTranslationStatus(el, 'pending', '重新排队');
        });
        if (failed.length) runMsTranslation();
        else scheduleMsStatusRefresh();
    }

    function scheduleMsAutoRetry() {
        clearTimeout(msAutoRetryTimer);
        if (!config.translation) {
            msAutoRetryRound = 0;
            return;
        }
        if (!document.querySelector('[data-javdb-ms-status="failed"]')) {
            msAutoRetryRound = 0;
            return;
        }
        if (msAutoRetryRound >= MS_AUTO_RETRY_MAX) return;
        msAutoRetryTimer = setTimeout(() => {
            if (!config.translation) return;
            if (document.querySelector('[data-javdb-ms-status="working"],[data-javdb-ms-status="pending"]')) {
                scheduleMsAutoRetry();
                return;
            }
            msAutoRetryRound++;
            retryFailedMsTranslations(false);
        }, 5000 * (msAutoRetryRound + 1));
    }

    // 开发者模式：网络词库、网络净化规则与封面隐私模糊。
    let networkTranslations = Object.create(null);
    let activeTranslations = translations;

    function rebuildActiveTranslations() {
        // 启用网络词库时按 linshi3 的实际行为替换内置词库，而不是叠加。
        activeTranslations = (config.developerModeEnabled && config.devUseNetworkDict &&
            Object.keys(networkTranslations).length) ? networkTranslations : translations;
    }

    function refreshLocalDictionaryTranslations() {
        rebuildActiveTranslations();
        if (document.body) translateTextNodes(document.body);
    }

    function parseNetworkDict(content) {
        const source = String(content || '').replace(/^\uFEFF/, '').trim();
        if (!source) throw new Error('词库内容为空');
        if (source.startsWith('{')) {
            try {
                const parsed = JSON.parse(source);
                if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
                    throw new Error('JSON 词库必须是对象');
                }
                const result = {};
                Object.keys(parsed).forEach(key => {
                    if (typeof parsed[key] === 'string') result[key] = parsed[key];
                });
                if (Object.keys(result).length) return result;
            } catch (_) {}
        }
        const result = {};
        const lines = source.replace(/^\s*\{\s*/, '').replace(/\s*\}\s*$/, '').split(/\r?\n/);
        const invalidLines = [];
        lines.forEach((rawLine, index) => {
            const line = rawLine.trim();
            if (!line || line.startsWith('#') || line.startsWith('//') || line === '{' || line === '}') return;
            const property = line.match(/^("(?:\\.|[^"\\])*")\s*:\s*("(?:\\.|[^"\\])*")\s*,?\s*$/);
            if (property) {
                const key = JSON.parse(property[1]);
                const value = JSON.parse(property[2]);
                if (typeof key === 'string' && typeof value === 'string' && key.length) {
                    result[key] = value;
                    return;
                }
            }
            const pair = line.match(/^(.+?)[=|:](.+)$/);
            if (pair) {
                const clean = field => {
                    let value = field.trim().replace(/,\s*$/, '').trim();
                    if (value.startsWith('"') && value.endsWith('"')) {
                        try { value = JSON.parse(value); } catch (_) {}
                    } else if (value.startsWith("'") && value.endsWith("'")) {
                        value = value.slice(1, -1);
                    }
                    return value;
                };
                const key = clean(pair[1]);
                const value = clean(pair[2]);
                if (key && value) {
                    result[key] = value;
                    return;
                }
            }
            invalidLines.push(index + 1);
        });
        if (!Object.keys(result).length) throw new Error('没有识别到有效词条，请检查 TXT 格式');
        if (invalidLines.length) console.warn('[JavDB 增强助手] 网络词库无效行已跳过：', [...new Set(invalidLines)]);
        return result;
    }

    async function loadNetworkDict(url) {
        if (!url || !/\.(txt|json)(?:$|\?)/i.test(url.trim())) {
            alert('网络词库 URL 必须以 .txt 或 .json 结尾');
            return false;
        }
        return new Promise(resolve => {
            GM_xmlhttpRequest({
                method: 'GET',
                url: url,
                responseType: 'arraybuffer',
                onload: response => {
                    try {
                        if (response.status && (response.status < 200 || response.status >= 300)) {
                            throw new Error('HTTP ' + response.status);
                        }
                        const bytes = response.response;
                        const content = typeof TextDecoder !== 'undefined' && bytes &&
                            (bytes instanceof ArrayBuffer || ArrayBuffer.isView(bytes))
                            ? new TextDecoder('utf-8').decode(bytes)
                            : (response.responseText || '');
                        if (!config.developerModeEnabled || !config.devUseNetworkDict) {
                            resolve(false);
                            return;
                        }
                        const nextDict = parseNetworkDict(content);
                        networkTranslations = nextDict;
                        rebuildActiveTranslations();
                        refreshLocalDictionaryTranslations();
                        console.log('[JavDB 增强助手] 网络词库加载成功，条目数：', Object.keys(nextDict).length);
                        resolve(true);
                    } catch (error) {
                        console.error('[JavDB 增强助手] 网络词库加载失败：', error);
                        alert('网络词库加载失败：' + (error && error.message ? error.message : String(error)));
                        resolve(false);
                    }
                },
                onerror: () => {
                    alert('网络词库加载失败，请检查 URL 和网络连接。');
                    resolve(false);
                },
                ontimeout: () => {
                    alert('网络词库加载超时。');
                    resolve(false);
                }
            });
        });
    }

    function applyDevCoverBlur() {
        let style = document.getElementById('javdb-dev-cover-blur-style');
        const enabled = !!(config.developerModeEnabled && config.devBlurCovers);
        if (!enabled) {
            if (style) style.remove();
            return;
        }
        if (!style) {
            style = document.createElement('style');
            style.id = 'javdb-dev-cover-blur-style';
            (document.head || document.documentElement).appendChild(style);
        }

        // JavDB 详情页封面与预览图使用 .video-cover / .preview-images 结构，
        // 并不都嵌套在 .cover 或 .thumb 内；这里同时兼容列表卡片与详情页。
        const blurTargets = [
            '.movie-list .item .cover img',
            '.movie-list .box .cover img',
            '.tile-item .thumb img',
            '.article-item .thumb img',
            '.article-item .cover img',
            '#recommend-container .item > a img',
            '.column-video-cover img.video-cover',
            '.preview-images .preview-video-container img.video-cover',
            '.preview-images a.tile-item > img',
            '.preview-images .tile-item img',
            '.fancybox__slide.has-image img.fancybox-image',
            // 新版资讯详情正文图片/GIF，以及 message-body 中直接嵌套在 tile-item 下的推荐封面。
            '.article-detail-content.content img',
            '.message-body .tile-images .tile-item img',
            // 列表封面快捷播放视频，以及详情页 / Fancybox 中实际播放的视频。
            '.movie-list .item .cover video',
            '.movie-list .box .cover video',
            '.column-video-cover video',
            '.preview-images .preview-video-container video',
            '.jhs-cover-video-wrap video',
            '.fancybox__slide video',
            '.article-detail-content.content video',
            '.message-body .tile-images .tile-item video'
        ].join(',');

        const hoverTargets = [
            '.movie-list .item .cover img:hover',
            '.movie-list .box .cover img:hover',
            '.tile-item .thumb img:hover',
            '.article-item .thumb img:hover',
            '.article-item .cover img:hover',
            '#recommend-container .item > a img:hover',
            '.column-video-cover img.video-cover:hover',
            '.preview-images .preview-video-container img.video-cover:hover',
            '.preview-images a.tile-item > img:hover',
            '.preview-images .tile-item img:hover',
            '.fancybox__slide.has-image img.fancybox-image:hover',
            '.article-detail-content.content img:hover',
            '.message-body .tile-images .tile-item img:hover',
            '.movie-list .item .cover video:hover',
            '.movie-list .box .cover video:hover',
            '.column-video-cover video:hover',
            '.preview-images .preview-video-container video:hover',
            '.jhs-cover-video-wrap video:hover',
            '.fancybox__slide video:hover',
            '.article-detail-content.content video:hover',
            '.message-body .tile-images .tile-item video:hover'
        ].join(',');

        // clip-path 在滤镜绘制之后裁切媒体元素的输出区域，防止大半径模糊向图片/视频边缘外扩。
        style.textContent =
            blurTargets + '{filter:blur(14px)!important;clip-path:inset(0)!important;-webkit-clip-path:inset(0)!important;transition:filter .25s ease;}' +
            hoverTargets + '{filter:blur(0)!important;}';
    }

    // 词库前缀树缓存：避免每个字符都遍历全部词条；词库对象更换时自动重建。
    const localTranslationTrieCache = new WeakMap();

    function getLocalTranslationTrie(mapping) {
        const sourceMap = mapping || translations;
        let trie = localTranslationTrieCache.get(sourceMap);
        if (trie) return trie;

        trie = { children: new Map(), hasValue: false, value: "" };
        Object.keys(sourceMap).forEach(key => {
            if (!key) return;
            let node = trie;
            for (let i = 0; i < key.length; i++) {
                const char = key[i];
                let child = node.children.get(char);
                if (!child) {
                    child = { children: new Map(), hasValue: false, value: "" };
                    node.children.set(char, child);
                }
                node = child;
            }
            node.hasValue = true;
            node.value = sourceMap[key];
        });

        localTranslationTrieCache.set(sourceMap, trie);
        return trie;
    }

    // 使用前缀树执行最长匹配；保持原有“同一位置优先匹配最长词条”的替换规则。
    function replaceWithMapping(text, mapping) {
        if (!text) return "";
        const trie = getLocalTranslationTrie(mapping);
        const result = [];
        let i = 0;

        while (i < text.length) {
            let node = trie;
            let longestEnd = -1;
            let replacement = "";

            for (let j = i; j < text.length; j++) {
                node = node.children.get(text[j]);
                if (!node) break;
                if (node.hasValue) {
                    longestEnd = j + 1;
                    replacement = node.value;
                }
            }

            if (longestEnd >= 0) {
                result.push(replacement);
                i = longestEnd;
            } else {
                result.push(text[i]);
                i++;
            }
        }
        return result.join("");
    }  
  
    // 遍历页面中的所有文本节点进行替换（跳过谷歌翻译保护的元素）
    function translateTextNodes(node) {
        if (!config.translation || !node) return;
        // 资讯卡片由 Google 翻译器处理；同时尊重受保护祖先，支持只扫描新增子树。
        if (node.nodeType === Node.ELEMENT_NODE &&
            node.closest && node.closest('.article-item, [data-ms-protected="true"]')) return;
        if (node.nodeType === Node.TEXT_NODE && node.parentElement &&
            node.parentElement.closest('.article-item, [data-ms-protected="true"]')) return;

        if (node.nodeType === Node.TEXT_NODE) {
            const current = node.nodeValue || '';
            if (node.__javdbTranslationOutput !== current) {
                node.__javdbTranslationOriginal = current;
            }
            if (node.__javdbTranslationOriginal === undefined) {
                node.__javdbTranslationOriginal = current;
            }
            const original = node.__javdbTranslationOriginal;
            const translated = replaceWithMapping(original, activeTranslations);
            if (translated !== current) node.nodeValue = translated;
            node.__javdbTranslationOutput = translated;
        } else {
            for (let child of node.childNodes) {
                translateTextNodes(child);
            }
        }
    } 
  
    // 替换输入框的 placeholder 属性
    function translatePlaceholders() {
        if (!config.translation) return;
        const inputs = document.querySelectorAll('input[placeholder], textarea[placeholder]');
        inputs.forEach(input => {
            const placeholder = input.getAttribute('placeholder');
            if (placeholder) {
                setInstantTranslatedAttribute(input, 'placeholder', placeholder);
            }
        });
    }  
  
    // 替换网页标题
    function translateTitle() {
        if (!config.translation) return;
        const titleElement = document.querySelector('title');
        if (titleElement) {
            setInstantTranslatedText(
                titleElement,
                titleElement.textContent,
                replaceWithMapping(titleElement.textContent, translations)
            );
        }
    }  
  
    // 替换提交按钮的 value 和 data-disable-with 属性
    function translateButtonValues() {
        if (!config.translation) return;
        const buttons = document.querySelectorAll('input[type="submit"], button');
        buttons.forEach(button => {
            const value = button.getAttribute('value');
            if (value) {
                setInstantTranslatedAttribute(button, 'value', value);
            }
            const disableWith = button.getAttribute('data-disable-with');
            if (disableWith) {
                setInstantTranslatedAttribute(button, 'data-disable-with', disableWith);
            }
        });
    }  
  
    // 替换所有鼠标悬停提示的 data-tooltip 属性内容
    function translateTooltipAttributes() {
        if (!config.translation) return;
        const elementsWithTooltip = document.querySelectorAll('[data-tooltip]');
        elementsWithTooltip.forEach(el => {
            if (el.closest('.article-item')) return;
            const tooltip = el.getAttribute('data-tooltip');
            if (tooltip) {
                setInstantTranslatedAttribute(el, 'data-tooltip', tooltip);
            }
        });
    }  
  
    // 翻译带有 title 属性的元素（如 a 标签上的鼠标悬停提示）
    function translateTitleAttributes() {
        if (!config.translation) return;
        const elementsWithTitle = document.querySelectorAll('[title]');
        elementsWithTitle.forEach(el => {
            if (el.closest('.article-item')) return;
            const titleAttr = el.getAttribute('title');
            
            // 兼容 JAV-JHS脚本: 保留此元素的 'title="複製番號"' 不翻译，确保其脚本能正常工作。
            if (titleAttr === '複製番號') {
                return;
            }
            
            if (titleAttr) {
                setInstantTranslatedAttribute(el, 'title', titleAttr);
            }
        });
    }  
  
    // 翻译带有 data-confirm 属性的元素（如登出确认提示）
    function translateDataConfirmAttributes() {
        if (!config.translation) return;
        const elementsWithDataConfirm = document.querySelectorAll('[data-confirm]');
        elementsWithDataConfirm.forEach(el => {
            const confirmText = el.getAttribute('data-confirm');
            if (confirmText) {
                setInstantTranslatedAttribute(el, 'data-confirm', confirmText);
            }
        });
    }  
  
    // 使用 setInterval 高频检查并极速自动点击年龄验证"是,我已滿18歲"按钮
    function autoClickAgeVerificationFast() {
        if (!config.autoClickAge) return;
        const interval = setInterval(() => {
            const btn = document.querySelector('div.modal.is-active.over18-modal a.button.is-success.is-large');
            if (btn) {
                btn.click();
                clearInterval(interval);
            }
        }, 10); // 每 10 毫秒检查一次
    }

    // 使用 setInterval 高频检查并极速自动点击底部APP下载推广横幅的关闭按钮（对齐自动关闭年龄验证的实现）
    // 网站控制器(app-banner#close)点击后写入 hide_app_banner_v2 cookie(30天)并隐藏横幅；
    // 若点击时 Stimulus 控制器尚未接管则点击无效，故持续补点，直到 cookie 写入或超时
    function autoClickAppBannerCloseFast() {
        if (!config.hideBanner) return;
        if (autoClickAppBannerCloseFast._timer) return;
        const started = Date.now();
        let lastClick = 0;
        const interval = setInterval(() => {
            // cookie 已写入（此前关闭过或本次点击已生效）→ 横幅不会再显示，停止检查
            if (document.cookie.includes('hide_app_banner_v2=')) {
                clearInterval(interval);
                autoClickAppBannerCloseFast._timer = null;
                return;
            }
            const btn = document.querySelector('aside.app-banner .app-banner-close');
            if (btn && Date.now() - lastClick >= 100) {
                lastClick = Date.now();
                btn.click();
            }
            // 30 秒仍未成功则停止，避免无限轮询；横幅后续动态出现时由 DOM 观察者重新启动
            if (Date.now() - started > 30000) {
                clearInterval(interval);
                autoClickAppBannerCloseFast._timer = null;
            }
        }, 10); // 每 10 毫秒检查一次
        autoClickAppBannerCloseFast._timer = interval;
    }  
  
    // 将会员专属的"在线观看"功能封面修复为普通封面
    function fixMemberExclusiveVideo() {
        if (!config.fixVipCover) return;
        document.querySelectorAll('div.column-video-cover').forEach(div => {
            const a = div.querySelector('a.cover-container');
            const img = div.querySelector('img.video-cover');
            if (a && img) {
                const href = a.getAttribute('href');
                if (href && href.includes('/play')) { // 只替换包含/play的链接，确保是在线观看
                    const imgUrl = img.src;
                    const newA = document.createElement('a');
                    newA.setAttribute('data-fancybox', 'gallery');
                    newA.href = imgUrl;
                    const newImg = document.createElement('img');
                    newImg.src = imgUrl;
                    newImg.className = 'video-cover';
                    newA.appendChild(newImg);
                    div.innerHTML = '';
                    div.appendChild(newA);
                }
            }
        });
    }  

    function createCopyButton(text, contentToCopy) {
        const btn = document.createElement('button');
        btn.className = 'copy-btn';
        btn.textContent = text;
        btn.title = '点击复制';
        
        // 如果提供了固定内容，设置点击事件（用于系列、导演等）
        if (contentToCopy) {
            btn.onclick = (e) => {
                e.stopPropagation();
                navigator.clipboard.writeText(contentToCopy).then(() => {
                    const originalText = btn.textContent;
                    btn.textContent = '✅ 已复制';
                    setTimeout(() => btn.textContent = originalText, 1000);
                }).catch(() => {
                    console.error('复制失败');
                });
            };
        }
        // 对于标题复制按钮，contentToCopy 为空，点击事件在 addCopyButtons 中单独设置
        
        return btn;
    }

    // 自动恢复原标题，干掉"显示原标题"按钮
    function fixOriginTitle() {
        if (!config.showOriginTitle) return;
        
        document.querySelectorAll('h2.title.is-4').forEach(h2 => {
            const showOriginBtn = h2.querySelector('a[data-movie-detail-target="showOriginTitle"]');
            const originTitleSpan = h2.querySelector('span.origin-title');
            const currentTitle = h2.querySelector('strong.current-title');
            
            if (showOriginBtn && originTitleSpan && currentTitle) {
                currentTitle.textContent = originTitleSpan.textContent.trim();
                showOriginBtn.remove();
                originTitleSpan.remove();
            }
        });
    }

    // 添加复制按钮功能（自适应暗色/浅色模式按钮样式）
    function addCopyButtons() {
        if (!config.copyButtons) return;
        
        // 标题结构（番号+标题）- 只在没有复制按钮时才创建
        const titleH2 = document.querySelector('h2.title.is-4');
        const idStrong = titleH2 ? titleH2.querySelector('strong:first-child') : null;
        const currentTitle = titleH2 ? titleH2.querySelector('strong.current-title') : null;
        
        if (titleH2 && idStrong && currentTitle && !titleH2.querySelector('#copy-full-title-btn')) {
            // 创建复制按钮，但先不设置内容（会在点击时动态获取）
            const btn = createCopyButton('📋 复制标题', '');
            btn.id = 'copy-full-title-btn';
            
            // 在点击时动态获取当前显示的标题内容
            btn.onclick = (e) => {
                e.stopPropagation();
                
                // 动态获取当前显示的标题内容
                const currentId = titleH2.querySelector('strong:first-child')?.textContent.trim() || '';
                const currentTitleText = titleH2.querySelector('strong.current-title')?.textContent.trim() || '';
                const contentToCopy = `${currentId} ${currentTitleText}`.trim();
                
                navigator.clipboard.writeText(contentToCopy).then(() => {
                    const originalText = btn.textContent;
                    btn.textContent = '✅ 已复制';
                    setTimeout(() => btn.textContent = originalText, 1000);
                }).catch(() => {
                    console.error('复制失败');
                });
            };
            
            titleH2.appendChild(btn);
        }
        
        // 系列、导演等结构（动态识别subtitle）
        document.querySelectorAll('h2.title.is-4').forEach(h2 => {
            const subtitle = h2.querySelector('span.section-subtitle');
            const name = h2.querySelector('span.section-name');
            if (subtitle && name && !h2.querySelector('.copy-btn')) {
                const label = subtitle.textContent.trim();
                const content = name.textContent.trim();
                const btn = createCopyButton(`📋 复制${label}`, content);
                h2.appendChild(btn);
            }
        });
        
        applyButtonTheme(); // 添加按钮后也应用主题
    }
      
    function applyButtonTheme() {
        if (!config.copyButtons) return;
        const theme = document.documentElement.getAttribute('data-theme') || 'light';
        document.querySelectorAll('.copy-btn').forEach(btn => {
            btn.style.background = 'transparent';
            btn.style.fontSize = '13px';
            btn.style.border = '1px solid';
            btn.style.borderRadius = '4px';
            btn.style.padding = '2px 6px';
            btn.style.marginLeft = '10px';
            btn.style.cursor = 'pointer';
            btn.style.transition = 'all 0.2s ease';
            if (theme === 'dark') {
                btn.style.color = '#ccc';
                btn.style.borderColor = '#555';
            } else {
                btn.style.color = '#333';
                btn.style.borderColor = '#aaa';
            }
            btn.onmouseenter = () => {
                if (theme === 'dark') {
                    btn.style.background = '#444';
                    btn.style.color = '#fff';
                } else {
                    btn.style.background = '#ddd';
                    btn.style.color = '#000';
                }
            };
            btn.onmouseleave = () => {
                btn.style.background = 'transparent';
                if (theme === 'dark') {
                    btn.style.color = '#ccc';
                } else {
                    btn.style.color = '#333';
                }
            };
        });
    }  
  
    function observeThemeChange() {
        if (!config.copyButtons) return;
        const observer = new MutationObserver(mutations => {
            mutations.forEach(mutation => {
                if (mutation.attributeName === 'data-theme') {
                    applyButtonTheme();
                }
            });
        });
        observer.observe(document.documentElement, { attributes: true });
    }  
  
    // 添加跳转到指定页并移动上一页/下一页功能
    function enhancePaginationJump() {
        if (!config.paginationJump) return;  
  
        const pagination = document.querySelector('nav.pagination');    
        if (!pagination) return;    
  
        const paginationList = pagination.querySelector('ul.pagination-list');    
        if (!paginationList) return;    
  
        // 检查是否已经添加了跳转功能和移动了按钮    
        if (paginationList.querySelector('.pagination-jump') &&    
            paginationList.querySelector('.moved-pagination-prev') &&    
            paginationList.querySelector('.moved-pagination-next')) {    
            return;    
        }    
  
        // 添加跳转功能（如果不存在）    
        let jumpLi = paginationList.querySelector('.pagination-jump');    
        if (!jumpLi) {    
            jumpLi = document.createElement('li');    
            jumpLi.className = 'pagination-jump';    
  
            const input = document.createElement('input');    
            input.type = 'number';    
            input.min = '1';    
            // 输入框内的文字已移除，保持为空白；title 保留提示    
            input.title = '跳转到指定页码';    
  
            const btn = document.createElement('button');    
            btn.textContent = '跳转';    
            btn.onclick = (e) => {    
                e.preventDefault();    
                const val = parseInt(input.value);    
                if (!isNaN(val) && val > 0) {    
                    const url = new URL(location.href);    
                    url.searchParams.set('page', val);    
                    location.href = url.toString();    
                }    
            };    
  
            jumpLi.appendChild(input);    
            jumpLi.appendChild(btn);    
  
            // 插入到列表末尾（在省略号或其他最后一个li之后）    
            const lastLi = paginationList.querySelector('li:last-child');    
            if (lastLi) {    
                paginationList.insertBefore(jumpLi, lastLi.nextSibling);    
            } else {    
                paginationList.appendChild(jumpLi);    
            }    
        }    
  
        // 移动上一页按钮    
        let prevBtn = pagination.querySelector('.pagination-previous');    
        if (prevBtn && !paginationList.querySelector('.moved-pagination-prev')) {    
            // 创建li容器并移动按钮    
            const prevLi = document.createElement('li');    
            prevLi.className = 'moved-pagination-prev';    
            prevBtn.classList.add('pagination-link'); // 统一样式    
            prevBtn.classList.remove('pagination-previous'); // 移除原类避免冲突    
            prevLi.appendChild(prevBtn);    
  
            // 插入到跳转li之后（紧邻右侧）    
            paginationList.insertBefore(prevLi, jumpLi.nextSibling);    
        }    
  
        // 移动下一页按钮    
        let nextBtn = pagination.querySelector('.pagination-next');    
        if (nextBtn && !paginationList.querySelector('.moved-pagination-next')) {    
            // 创建li容器并移动按钮    
            const nextLi = document.createElement('li');    
            nextLi.className = 'moved-pagination-next';    
            nextBtn.classList.add('pagination-link'); // 统一样式    
            nextBtn.classList.remove('pagination-next'); // 移除原类避免冲突    
            nextLi.appendChild(nextBtn);    
  
            // 插入到上一页li之后（紧邻上一页右侧，确保上一页和下一页紧邻）    
            const movedPrevLi = paginationList.querySelector('.moved-pagination-prev');    
            if (movedPrevLi) {    
                paginationList.insertBefore(nextLi, movedPrevLi.nextSibling);    
            } else {    
                // 如果没有上一页，紧邻在跳转li之后    
                paginationList.insertBefore(nextLi, jumpLi.nextSibling);    
            }    
  
            // 如果有上一页但插入位置不对，调整    
            if (movedPrevLi && movedPrevLi.nextSibling !== nextLi) {    
                paginationList.insertBefore(nextLi, movedPrevLi.nextSibling);    
            }    
        }    
    }  
  
    // 翻译主函数 - 执行所有翻译任务
    function runTranslation() {
        if (!config.translation) return true;
        try {
            translationStatus.attempt++;
            translationStatus.lastRun = Date.now();
            if (document.body) {
                translateTextNodes(document.body);
                translatePlaceholders();
                translateTitle();
                translateButtonValues();
                translateTooltipAttributes();
                translateTitleAttributes();
                translateDataConfirmAttributes(); // 确保登出确认提示被替换
            }
            translationStatus.success = true;
            if (config.retryButton) {
                updateRetryButton('success');
                // 3秒后恢复按钮状态
                setTimeout(() => {
                    updateRetryButton('normal');
                }, 3000);
            }
            return true;
        } catch (error) {
            console.error("翻译过程出错:", error);
            translationStatus.success = false;
            if (config.retryButton) {
                updateRetryButton('error');
                // 3秒后恢复按钮状态
                setTimeout(() => {
                    updateRetryButton('normal');
                }, 3000);
            }
            return false;
        }
    }  
  
    // 自动重试机制
    function setupAutoRetry() {
        if (!config.translation) return;
        // 首次翻译失败后，尝试再次翻译（最多3次）
        const retryInterval = setInterval(() => {
            // 如果已经成功翻译或者已经尝试了3次，则停止重试
            if (translationStatus.success || translationStatus.attempt >= 3) {
                clearInterval(retryInterval);
                return;
            }
            // 重新运行翻译
            console.log(`自动重试翻译 (第${translationStatus.attempt + 1}次)`);
            runTranslation();
        }, 2000); // 每2秒重试一次
    }  
  
    // 添加手动触发翻译的按钮
    function addRetryButton() {
        // 翻译功能关闭时，即使重试按钮开关为true也不显示
        if (!config.translation || !config.retryButton) {
            const existingBtn = document.querySelector('.translate-retry-btn');
            if (existingBtn) existingBtn.remove();
            return;
        }
        if (document.querySelector('.translate-retry-btn')) return;
        const btn = document.createElement('button');
        btn.className = 'translate-retry-btn';
        btn.textContent = '重新翻译';
        btn.title = '点击重新执行简体中文翻译';
        btn.onclick = () => {
            btn.textContent = '翻译中...';
            btn.disabled = true;
            setTimeout(() => {
                runTranslation();
                retryFailedMsTranslations(true);
                btn.disabled = false;
            }, 100);
        };
        document.body.appendChild(btn);
    }
  
    // 更新重试按钮状态
    function updateRetryButton(status) {
        if (!config.translation || !config.retryButton) return;
        const btn = document.querySelector('.translate-retry-btn');
        if (!btn) return;
        btn.classList.remove('success', 'error');
        switch (status) {
            case 'success':
                btn.classList.add('success');
                btn.textContent = '翻译成功!';
                break;
            case 'error':
                btn.classList.add('error');
                btn.textContent = '翻译失败!';
                break;
            default:
                btn.textContent = '重新翻译';
                break;
        }
    } 
  
    // 监听搜索类型下拉框的变化，确保当用户切换类型后，更新后的输入框的 placeholder 属性能被翻译成简体中文
    function attachSearchTypeListener() {
        if (!config.translation) return;
        const searchTypeSelect = document.getElementById('search-type');
        if (searchTypeSelect) {
            searchTypeSelect.addEventListener('change', () => {
                // 延迟确保 placeholder 已更新
                setTimeout(translatePlaceholders, 0);
            });
        }
    }  
  
    // 恢复原始MutationObserver，但添加安全检查以避免错误（针对隐藏VIP链接的逗号修复）
    function setupVipLinkObserver() {
        if (!isPurifyFeatureEnabled('hideVipLink')) {
            if (setupVipLinkObserver._observer) {
                setupVipLinkObserver._observer.disconnect();
                setupVipLinkObserver._observer = null;
            }
            return;
        }
        if (setupVipLinkObserver._observer) return;
        setupVipLinkObserver._observer = new MutationObserver(() => {
            let n = document.querySelector('a[href="/plans"]');
            if(n) n.previousSibling?.nodeType===3&&(n.previousSibling.textContent=n.previousSibling.textContent.replace(/[,，]\s*$/, ''));
        });
        setupVipLinkObserver._observer.observe(document.body || document, {childList: true, subtree: true});
    }  

    // ==================== 503 自动重载 ====================
    // 网站返回 "503 Service Temporarily Unavailable" (openresty) 错误页时，
    // 倒计时后自动重载重试；时间窗口内限制重试次数，防止无限刷新。
    const RELOAD_503_MAX = 5;                 // 统计窗口内最大自动重载次数
    const RELOAD_503_WINDOW = 5 * 60 * 1000;  // 重载次数统计窗口（5分钟）
    const RELOAD_503_DELAY = 5;               // 重载前倒计时秒数
    const RELOAD_503_STATE_KEY = 'javdb_503_reload_state';

    function get503State() {
        try {
            const raw = sessionStorage.getItem(RELOAD_503_STATE_KEY);
            if (raw) return JSON.parse(raw);
        } catch (e) { /* sessionStorage 不可用时忽略 */ }
        return { count: 0, firstTime: 0 };
    }

    function set503State(state) {
        try { sessionStorage.setItem(RELOAD_503_STATE_KEY, JSON.stringify(state)); } catch (e) {}
    }

    function clear503State() {
        try { sessionStorage.removeItem(RELOAD_503_STATE_KEY); } catch (e) {}
    }

    // 判断当前页面是否为503错误页（标题/正文特征 + 正文极短，防止误判正常页面）
    function is503ErrorPage() {
        const title = document.title || '';
        const titleHit = /503/.test(title) && /Service\s+Temporarily\s+Unavailable/i.test(title);
        const body = document.body;
        if (!body) return titleHit;
        const text = (body.textContent || '').replace(/\s+/g, ' ').trim();
        const bodyHit = /503\s+Service\s+Temporarily\s+Unavailable/i.test(text) &&
                        /openresty/i.test(text) &&
                        text.length < 200;
        return titleHit || bodyHit;
    }

    // 503 提示浮层（倒计时 / 达到上限时附带手动重载按钮）
    function render503Overlay(message, withReloadBtn) {
        let box = document.getElementById('javdb-503-reload-box');
        if (!box) {
            box = document.createElement('div');
            box.id = 'javdb-503-reload-box';
            box.style.cssText = 'position:fixed;top:14px;right:14px;z-index:2147483647;background:#3273dc;color:#fff;padding:10px 16px;border-radius:8px;font-size:14px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.35);display:flex;align-items:center;gap:10px;';
            (document.body || document.documentElement).appendChild(box);
        }
        box.innerHTML = '';
        const span = document.createElement('span');
        span.textContent = message;
        box.appendChild(span);
        if (withReloadBtn) {
            const btn = document.createElement('button');
            btn.textContent = '立即重载';
            btn.style.cssText = 'background:#fff;color:#3273dc;border:none;border-radius:5px;padding:4px 10px;cursor:pointer;font-size:13px;';
            btn.onclick = () => { set503State({ count: 0, firstTime: Date.now() }); location.reload(); };
            box.appendChild(btn);
        }
        return box;
    }

    // 入口：检测503 + 倒计时自动重载
    function setupAutoReloadOn503() {
        if (!config.autoReload503) return;

        const startCheck = () => {
            // 正常页面：清零重试计数，之后若再遇到503可重新自动重试
            if (!is503ErrorPage()) {
                clear503State();
                return;
            }

            const now = Date.now();
            const state = get503State();
            if (!state.firstTime || now - state.firstTime > RELOAD_503_WINDOW) {
                state.count = 0;
                state.firstTime = now;
            }

            // 达到上限：不再自动刷新，只提供手动按钮
            if (state.count >= RELOAD_503_MAX) {
                render503Overlay(`⚠️ 503 重试已达上限(${RELOAD_503_MAX}次)，请稍后再试`, true);
                return;
            }

            state.count += 1;
            set503State(state);

            let left = RELOAD_503_DELAY;
            render503Overlay(`⚠️ 503 服务不可用，${left}s 后自动重载（第 ${state.count}/${RELOAD_503_MAX} 次）`);
            const timer = setInterval(() => {
                left -= 1;
                if (left <= 0) {
                    clearInterval(timer);
                    location.reload();
                } else {
                    render503Overlay(`⚠️ 503 服务不可用，${left}s 后自动重载（第 ${state.count}/${RELOAD_503_MAX} 次）`);
                }
            }, 1000);
        };

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => setTimeout(startCheck, 300));
        } else {
            setTimeout(startCheck, 300);
        }
    }

    // ==================== 已下载标记功能 ====================
    const WATCHED_KEY = 'javdb_watched_codes';
    let watchedList = []; // 现为对象数组: [{code, url, series, markTime}]
    let watchedSet = new Set();
    let watchedUI = null;

    function loadWatched() {
        try {
            const raw = GM_getValue(WATCHED_KEY, null);
            const parsed = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(parsed)) parsed = [];
            // 兼容旧版纯字符串数组数据
            watchedList = parsed.map(item => {
                if (typeof item === 'string') {
                    return { code: item.toUpperCase(), url: '', series: '', markTime: Date.now() };
                }
                return {
                    code: String(item.code || '').toUpperCase(),
                    url: item.url || '',
                    series: item.series || '',
                    markTime: item.markTime || Date.now()
                };
            });
        } catch (e) { watchedList = []; }
        watchedSet = new Set(watchedList.map(item => item.code));
    }

    function saveWatched() {
        GM_setValue(WATCHED_KEY, JSON.stringify(watchedList));
        watchedSet = new Set(watchedList.map(item => item.code));
        publishWatchedSync(); // 通知其他标签页同步最新数据，防止互相覆盖
        updateWatchedTriggerCount();
        refreshAllMarkBtns();
    }

    // ---------- 跨标签页数据同步（防止多标签页互相覆盖） ----------
    const WATCHED_SYNC_KEY = 'javdb_watched_sync_bus';

    // 保存后向其他标签页广播最新数据
    function publishWatchedSync() {
        try {
            localStorage.setItem(WATCHED_SYNC_KEY, JSON.stringify({ ts: Date.now(), list: watchedList }));
        } catch (e) { /* localStorage 不可用时忽略 */ }
    }

    // 收到其他标签页的数据后，更新内存与界面（注意：只更新，不再次保存，避免死循环）
    function applyRemoteWatchedList(list) {
        if (!Array.isArray(list)) return;
        watchedList = list;
        watchedSet = new Set(watchedList.map(item => item.code));
        refreshAllMarkBtns();
        updateWatchedTriggerCount();
        if (watchedUI && watchedUI.panel.classList.contains('active')) renderWatchedList();
    }

    function setupWatchedSync() {
        // 通道1：GM 值变化监听（跨标签页，甚至跨不同 javdb 域名）
        if (typeof GM_addValueChangeListener === 'function') {
            GM_addValueChangeListener(WATCHED_KEY, (name, oldVal, newVal, remote) => {
                if (!remote || !newVal) return; // 只处理来自其他标签页的变化
                try { applyRemoteWatchedList(JSON.parse(newVal)); } catch (e) {}
            });
        }
        // 通道2：localStorage storage 事件（同域名跨标签页兜底同步）
        window.addEventListener('storage', (e) => {
            if (e.key !== WATCHED_SYNC_KEY || !e.newValue) return;
            try {
                const payload = JSON.parse(e.newValue);
                if (payload && Array.isArray(payload.list)) applyRemoteWatchedList(payload.list);
            } catch (err) {}
        });
    }

    function addWatched(code, url = '', series = '') {
        code = String(code || '').trim().toUpperCase();
        if (!code || watchedSet.has(code)) return false;
        watchedList.unshift({ code, url, series, markTime: Date.now() });
        saveWatched();
        return true;
    }

    function removeWatched(code) {
        code = String(code || '').trim().toUpperCase();
        const idx = watchedList.findIndex(item => item.code === code);
        if (idx === -1) return false;
        watchedList.splice(idx, 1);
        saveWatched();
        return true;
    }

    function updateWatched(oldCode, newData) {
        oldCode = String(oldCode || '').trim().toUpperCase();
        const idx = watchedList.findIndex(item => item.code === oldCode);
        if (idx === -1) return false;
        const newCode = String(newData.code || '').trim().toUpperCase();
        if (newCode !== oldCode && watchedSet.has(newCode)) {
            watchedList.splice(idx, 1);
        } else {
            watchedList[idx] = { ...watchedList[idx], ...newData, code: newCode };
        }
        saveWatched();
        return true;
    }

    // 判断搜索词是否为番号（如 RCTD-625 / rctd625 / RCTD 625）
    function isCodeLikeQuery(q) {
        return /^[A-Za-z]{2,10}[-_\s]?\d{1,6}$/.test(String(q || '').trim());
    }

    // 详情页提取番号（优先番号复制按钮的 data-clipboard-text，最干净）
    function extractDetailCode() {
        const copyBtn = document.querySelector('a.copy-to-clipboard[data-clipboard-text]');
        if (copyBtn && copyBtn.getAttribute('data-clipboard-text')) {
            return copyBtn.getAttribute('data-clipboard-text').trim();
        }
        const h2 = document.querySelector('h2.title.is-4');
        if (h2) {
            const strong = h2.querySelector('strong:first-child');
            if (strong && strong.textContent.trim()) return strong.textContent.trim();
        }
        const m = (document.title || '').match(/[A-Za-z][A-Za-z0-9]*[-_]\d+/);
        return m ? m[0] : '';
    }

    // 详情页提取信息面板的"系列"栏；没有该栏则视为单作品
    function extractDetailSeries() {
        const blocks = document.querySelectorAll('.video-meta-panel .panel-block');
        for (const block of blocks) {
            const strong = block.querySelector('strong');
            if (strong && strong.textContent.replace(/[\s:：]/g, '') === '系列') {
                const valueEl = block.querySelector('.value');
                const name = valueEl ? valueEl.textContent.trim() : '';
                if (name) return `系列: ${name}`;
            }
        }
        return '单作品';
    }

    // 提取当前页面的归属信息（系列/演员/片商/导演/搜索词/单作品）
    function extractCurrentSeries() {
        // 1. 详情页：读取信息面板"系列"栏，无则视为单作品
        if (document.querySelector('.video-detail')) {
            return extractDetailSeries();
        }

        // 2. 列表页明确分类（系列/演员/片商/导演）
        const subTitle = document.querySelector('.section-subtitle');
        const sectionName = document.querySelector('.section-name');
        if (subTitle && sectionName) {
            const label = subTitle.textContent.trim();
            if (['系列', '演员', '片商', '导演'].includes(label)) {
                return `${label}: ${sectionName.textContent.trim()}`;
            }
        }

        // 3. 搜索页：取关键字（优先搜索框，回退 URL ?q=）
        let q = '';
        const searchInput = document.getElementById('video-search');
        if (searchInput && searchInput.value.trim()) {
            q = searchInput.value.trim();
        } else if (window.location.pathname.includes('/search')) {
            q = (new URLSearchParams(window.location.search).get('q') || '').trim();
        }
        if (q) {
            // 直接搜索番号视为单作品
            if (isCodeLikeQuery(q)) return '单作品';
            return `系列: ${q}`;
        }

        return '';
    }

    function extractItemCode(item) {
        const strong = item.querySelector('.video-title strong');
        if (strong && strong.textContent.trim()) return strong.textContent.trim();
        const vt = item.querySelector('.video-title');
        if (vt) {
            const m = vt.textContent.match(/[A-Za-z][A-Za-z0-9]*-\d+/);
            if (m) return m[0];
        }
        return '';
    }

    function refreshMarkBtn(btn, code) {
        const marked = watchedSet.has(code.toUpperCase());
        btn.classList.toggle('marked', marked);
        btn.textContent = '✓';
        btn.title = marked ? `已下载：${code}（点击取消标记）` : `标记 ${code} 为已下载`;
    }

    function refreshAllMarkBtns() {
        document.querySelectorAll('.dl-mark-btn[data-code]').forEach(btn => {
            refreshMarkBtn(btn, btn.getAttribute('data-code'));
        });
    }

    function applyDownloadMarks() {
        if (!config.downloadMark) return;
        const currentSeries = extractCurrentSeries();
        
        document.querySelectorAll('.movie-list .item').forEach(item => {
            if (item.querySelector('.dl-mark-btn')) return;
            const code = extractItemCode(item);
            if (!code) return;
            const cover = item.querySelector('.cover') || item.querySelector('a.box');
            if (!cover) return;
            
            const linkEl = item.querySelector('a.box');
            const url = linkEl ? linkEl.href : '';
            
            const btn = document.createElement('button');
            btn.className = 'dl-mark-btn';
            btn.type = 'button';
            btn.setAttribute('data-code', code);
            refreshMarkBtn(btn, code);
            btn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (watchedSet.has(code.toUpperCase())) {
                    removeWatched(code);
                } else {
                    addWatched(code, url, currentSeries);
                }
                if (watchedUI && watchedUI.panel.classList.contains('active')) renderWatchedList();
            };
            cover.appendChild(btn);
        });
    }
    
    // 详情页封面右上角添加标记按钮，支持详情页直接标记
    function applyDetailPageMark() {
        if (!config.downloadMark) return;
        if (document.querySelector('.dl-mark-btn-detail')) return;
        const detail = document.querySelector('.video-detail');
        if (!detail) return;

        const code = extractDetailCode();
        if (!code) return;

        const btn = document.createElement('button');
        btn.className = 'dl-mark-btn dl-mark-btn-detail';
        btn.type = 'button';
        btn.setAttribute('data-code', code);
        refreshMarkBtn(btn, code);
        btn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (watchedSet.has(code.toUpperCase())) {
                removeWatched(code);
            } else {
                addWatched(code, location.href, extractCurrentSeries());
            }
            if (watchedUI && watchedUI.panel.classList.contains('active')) renderWatchedList();
        };

        // 优先挂在封面右上角；无封面时内联挂在番号行
        const coverCol = detail.querySelector('.column-video-cover');
        if (coverCol) {
            coverCol.style.position = 'relative';
            coverCol.appendChild(btn);
        } else {
            const codeBlock = detail.querySelector('.panel-block.first-block') || detail.querySelector('.panel-block');
            if (!codeBlock) return;
            btn.style.position = 'static';
            btn.style.marginLeft = '8px';
            btn.style.verticalAlign = 'middle';
            codeBlock.appendChild(btn);
        }
    }

    function createWatchedUI() {
        if (!config.downloadMark || watchedUI) return;

        const overlay = document.createElement('div');
        overlay.className = 'javdb-settings-overlay';

        const panel = document.createElement('div');
        panel.className = 'javdb-settings-panel javdb-watched-panel';
        panel.innerHTML = `
            <div class="javdb-settings-header">
                <h2>📥 已下载列表（<span class="watched-count">0</span>）</h2>
                <button class="javdb-settings-close">×</button>
            </div>
            <div class="javdb-settings-body">
                <div class="watched-add-row">
                    <input type="text" class="watched-add-input" placeholder="输入番号添加，如 BBAN-439（多个用空格/逗号分隔）">
                    <button class="javdb-btn javdb-btn-primary watched-add-btn">添加</button>
                </div>
                <div class="watched-filter-row">
                    <input type="text" class="watched-filter-input" placeholder="过滤列表...">
                    <button class="javdb-btn watched-copyall-btn">复制全部</button>
                    <button class="javdb-btn watched-clear-btn">清空</button>
                </div>
                <ul class="watched-list"></ul>
            </div>
            <div class="javdb-settings-footer">
                <button class="javdb-btn javdb-btn-primary watched-close-btn">关闭</button>
            </div>
        `;

        const trigger = document.createElement('button');
        trigger.className = 'javdb-watched-trigger';

        document.body.appendChild(overlay);
        document.body.appendChild(panel);
        document.body.appendChild(trigger);

        watchedUI = {
            overlay, panel, trigger,
            countEl: panel.querySelector('.watched-count'),
            listEl: panel.querySelector('.watched-list'),
            addInput: panel.querySelector('.watched-add-input'),
            filterInput: panel.querySelector('.watched-filter-input')
        };

        const open = () => { renderWatchedList(); panel.classList.add('active'); overlay.classList.add('active'); };
        const close = () => { panel.classList.remove('active'); overlay.classList.remove('active'); };

        trigger.onclick = open;
        overlay.onclick = close;
        panel.querySelector('.javdb-settings-close').onclick = close;
        panel.querySelector('.watched-close-btn').onclick = close;

        const doAdd = () => {
            const v = watchedUI.addInput.value.trim();
            if (!v) return;
            v.split(/[\s,，、]+/).forEach(c => addWatched(c));
            watchedUI.addInput.value = '';
            renderWatchedList();
        };
        panel.querySelector('.watched-add-btn').onclick = doAdd;
        watchedUI.addInput.addEventListener('keydown', e => { if (e.key === 'Enter') doAdd(); });
        watchedUI.filterInput.addEventListener('input', renderWatchedList);

        panel.querySelector('.watched-copyall-btn').onclick = function () {
            if (!watchedList.length) return;
            navigator.clipboard.writeText(watchedList.map(i => i.code).join('\n')).then(() => {
                const t = this.textContent; this.textContent = '✅ 已复制';
                setTimeout(() => this.textContent = t, 1000);
            }).catch(() => console.error('复制失败'));
        };

        panel.querySelector('.watched-clear-btn').onclick = () => {
            if (!watchedList.length) return;
            if (confirm(`确定要清空全部 ${watchedList.length} 条已下载记录吗？`)) {
                watchedList = [];
                saveWatched();
                renderWatchedList();
            }
        };

        updateWatchedTriggerCount();
    }

    function updateWatchedTriggerCount() {
        if (watchedUI) watchedUI.trigger.textContent = `📥 已下载 (${watchedList.length})`;
    }

    function renderWatchedList() {
        if (!watchedUI) return;
        const { listEl, filterInput, countEl } = watchedUI;
        const filter = (filterInput.value || '').trim().toUpperCase();
        listEl.innerHTML = '';
        const shown = watchedList.filter(item => !filter || item.code.includes(filter));
        if (shown.length === 0) {
            const li = document.createElement('li');
            li.className = 'watched-empty';
            li.textContent = watchedList.length === 0
                ? '暂无记录：可在列表页封面点击 ✓ 标记，或在上方手动添加'
                : '没有匹配的记录';
            listEl.appendChild(li);
        } else {
            shown.forEach(item => listEl.appendChild(buildWatchedRow(item)));
        }
        countEl.textContent = watchedList.length;
        updateWatchedTriggerCount();
    }

    // 列表中的单行：查看 / 编辑(番号/系列/链接) / 删除
    function buildWatchedRow(item) {
        const li = document.createElement('li');
        li.className = 'watched-item';

        const topRow = document.createElement('div');
        topRow.style.cssText = 'display: flex; justify-content: space-between; width: 100%; align-items: center;';

        const codeSpan = document.createElement('span');
        codeSpan.className = 'watched-code';
        codeSpan.textContent = item.code;
        
        const actions = document.createElement('span');
        actions.className = 'watched-actions';

        const editBtn = document.createElement('button');
        editBtn.className = 'javdb-btn';
        editBtn.textContent = '编辑';
        
        const delBtn = document.createElement('button');
        delBtn.className = 'javdb-btn';
        delBtn.textContent = '删除';
        delBtn.onclick = (e) => { e.stopPropagation(); removeWatched(item.code); renderWatchedList(); };

        actions.appendChild(editBtn);
        actions.appendChild(delBtn);
        
        topRow.appendChild(codeSpan);
        topRow.appendChild(actions);
        li.appendChild(topRow);

        const infoRow = document.createElement('div');
        infoRow.className = 'watched-info-row';
        
        if (item.series) {
            const seriesSpan = document.createElement('span');
            const hasPrefix = /^(系列|演员|片商|导演):/.test(item.series) || item.series === '单作品';
            seriesSpan.textContent = hasPrefix ? item.series : `系列: ${item.series}`;
            infoRow.appendChild(seriesSpan);
        }
        if (item.url) {
            const linkSpan = document.createElement('a');
            try {
                // 【修改点】：动态将保存的链接域名替换为当前访问的域名，底层数据 item.url 保持不变
                const urlObj = new URL(item.url);
                urlObj.host = location.host; 
                linkSpan.href = urlObj.toString();
            } catch (e) {
                linkSpan.href = item.url; // 解析失败则保留原链接
            }
            linkSpan.target = '_blank';
            linkSpan.textContent = '🔗 查看原页';
            linkSpan.onclick = (e) => e.stopPropagation();
            infoRow.appendChild(linkSpan);
        }
        if (item.markTime) {
            const timeSpan = document.createElement('span');
            timeSpan.textContent = `标记于: ${new Date(item.markTime).toLocaleDateString()}`;
            infoRow.appendChild(timeSpan);
        }
        li.appendChild(infoRow);

        editBtn.onclick = (e) => {
            e.stopPropagation();
            li.innerHTML = '';
            li.style.gap = '8px';
            
            const inputCode = document.createElement('input');
            inputCode.className = 'watched-edit-input';
            inputCode.value = item.code;
            inputCode.placeholder = '番号';
            
            const inputSeries = document.createElement('input');
            inputSeries.className = 'watched-edit-input';
            inputSeries.value = item.series;
            inputSeries.placeholder = '归属系列';
            
            const inputUrl = document.createElement('input');
            inputUrl.className = 'watched-edit-input';
            inputUrl.value = item.url;
            inputUrl.placeholder = '链接';
            
            const btnRow = document.createElement('div');
            btnRow.className = 'watched-actions';
            
            const saveBtn = document.createElement('button');
            saveBtn.className = 'javdb-btn javdb-btn-primary';
            saveBtn.textContent = '保存';
            
            const cancelBtn = document.createElement('button');
            cancelBtn.className = 'javdb-btn';
            cancelBtn.textContent = '取消';
            
            saveBtn.onclick = (ev) => {
                ev.stopPropagation();
                updateWatched(item.code, { code: inputCode.value, series: inputSeries.value, url: inputUrl.value });
                renderWatchedList();
            };
            cancelBtn.onclick = (ev) => { ev.stopPropagation(); renderWatchedList(); };
            
            btnRow.appendChild(saveBtn);
            btnRow.appendChild(cancelBtn);
            
            li.appendChild(inputCode);
            li.appendChild(inputSeries);
            li.appendChild(inputUrl);
            li.appendChild(btnRow);
            inputCode.focus();
        };

        return li;
    }

    // ==================== 数据备份与 WebDAV 核心逻辑 (完整合并版) ====================
    const WEBDAV_CONFIG_KEY = 'javdb_webdav_config';

    function loadWebDavConfig() {
        try { return JSON.parse(GM_getValue(WEBDAV_CONFIG_KEY, '{}')); } catch { return {}; }
    }
    function saveWebDavConfig(cfg) {
        GM_setValue(WEBDAV_CONFIG_KEY, JSON.stringify(cfg));
    }

    // 生成带日期时间的备份文件名 (格式: JavDB_Enhancer_Backup_2026-08-19_14-30-25.json)
    function getBackupFileName() {
        const now = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
        const timeStr = `${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
        return `JavDB_Enhancer_Backup_${dateStr}_${timeStr}.json`;
    }

    // 1. 获取备份数据
    function getBackupData() {
        return {
            version: GM_info.script.version,
            timestamp: Date.now(),
            config: config,
            watched: watchedList
        };
    }

    // 2. 应用备份数据
    function applyBackupData(data) {
        if (data.config) { config = Object.assign({}, DEFAULT_CONFIG, data.config); saveConfig(); }
        if (data.watched) { watchedList = data.watched; saveWatched(); }
    }

    // 3. 本地导出备份 (带日期时间 + 格式化 JSON 解决内容紊乱)
    function exportBackup() {
        const blob = new Blob([JSON.stringify(getBackupData(), null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = getBackupFileName();
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // 4. 本地导入备份
    function importBackup(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                applyBackupData(data);
                alert('导入成功！页面将刷新以应用新数据。');
                location.reload();
            } catch (err) {
                alert('导入失败：文件格式错误');
            }
        };
        reader.readAsText(file);
    }

    // 5. 安全的 Base64 认证头
    function getAuthHeader(user, pass) {
        return 'Basic ' + btoa(unescape(encodeURIComponent(user + ':' + pass)));
    }

    // 6. 核心底层请求 (局域网兼容：强制处理空 Body，专治局域网设备对 null body 的敏感)
    function webdavRequest(method, url, headers = {}, data = null) {
        return new Promise((resolve, reject) => {
            // 对于 MKCOL，强制转为空字符串 ''，让浏览器发送标准的 Content-Length: 0
            if (data === null && method === 'MKCOL') {
                data = '';
            }

            GM_xmlhttpRequest({
                method: method,
                url: url,
                headers: headers,
                data: data,
                onload: (res) => {
                    if (res.status >= 200 && res.status < 300) {
                        resolve(res);
                    } else {
                        reject(new Error(`HTTP_${res.status}_${res.statusText || 'Unknown'}`));
                    }
                },
                onerror: (err) => {
                    console.error('[WebDAV] 网络层拦截:', err);
                    reject(new Error(`Network_Error_${err.statusText || 'Failed'}`));
                },
                ontimeout: () => reject(new Error('Timeout'))
            });
        });
    }

    // 7. 确保 WebDAV 目录存在 (多重试错机制，专治各种局域网奇葩 WebDAV)
    async function ensureWebDavDir(baseUrl, dirPath, user, pass) {
        if (!dirPath) return;
        
        const parts = dirPath.split('/').filter(Boolean);
        let currentPath = baseUrl.replace(/\/+$/, ''); 
        
        for (const part of parts) {
            currentPath += '/' + encodeURIComponent(part);
            let created = false;
            let lastError = '';

            // 准备 3 套局域网兼容策略依次尝试
            const strategies = [
                { url: currentPath, headers: { 'Authorization': getAuthHeader(user, pass), 'Content-Type': 'application/xml' }, data: '' },
                { url: currentPath + '/', headers: { 'Authorization': getAuthHeader(user, pass), 'Content-Type': 'text/plain' }, data: '' },
                { url: currentPath, headers: { 'Authorization': getAuthHeader(user, pass) }, data: '' }
            ];

            for (const strategy of strategies) {
                try {
                    await webdavRequest('MKCOL', strategy.url, strategy.headers, strategy.data);
                    created = true;
                    break;
                } catch (e) {
                    lastError = e.message;
                    if (e.message.includes('405') || e.message.includes('301')) {
                        created = true; // 405 表示目录已存在
                        break;
                    }
                    if (e.message.includes('409')) {
                        throw new Error(`创建目录 "${part}" 失败 (409): 父目录不存在。请检查 WebDAV 基础路径是否正确。`);
                    }
                }
            }

            if (!created) {
                throw new Error(`创建目录 "${part}" 失败，已尝试所有局域网兼容策略。最后错误: ${lastError}`);
            }
        }
    }

    // 8. 上传到 WebDAV (使用终极二进制流绕过 415，并格式化 JSON 解决内容紊乱)
    async function uploadToWebDav(baseUrl, dirPath, fileName, data, user, pass) {
        await ensureWebDavDir(baseUrl, dirPath, user, pass);
        
        let fileUrl = baseUrl.replace(/\/+$/, '');
        if (dirPath) {
            const parts = dirPath.split('/').filter(Boolean);
            for (const p of parts) {
                fileUrl += '/' + encodeURIComponent(p);
            }
        }
        fileUrl += '/' + encodeURIComponent(fileName);
        
        // 格式化 JSON (null, 2)，使文件内容缩进可读，解决不规则紊乱
        const payload = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
        
        await webdavRequest('PUT', fileUrl, {
            'Authorization': getAuthHeader(user, pass),
            'Content-Type': 'application/octet-stream' 
        }, payload);
    }

    // 9. 从 WebDAV 下载 (同样使用 encodeURIComponent 确保中文路径下载正常)
    async function downloadFromWebDav(baseUrl, dirPath, fileName, user, pass) {
        let fileUrl = baseUrl.replace(/\/+$/, '');
        if (dirPath) {
            const parts = dirPath.split('/').filter(Boolean);
            for (const p of parts) {
                fileUrl += '/' + encodeURIComponent(p);
            }
        }
        fileUrl += '/' + encodeURIComponent(fileName);

        const res = await webdavRequest('GET', fileUrl, {
            'Authorization': getAuthHeader(user, pass)
        });
        return res.responseText;
    }

    // 10. 获取 WebDAV 目录下的文件列表 (命名空间无关解析，兼容 D:/lp1:/无前缀 等所有写法)
    async function listWebDavFiles(baseUrl, dirPath, user, pass) {
        let targetUrl = baseUrl.replace(/\/+$/, '');
        if (dirPath) {
            const parts = dirPath.split('/').filter(Boolean);
            for (const p of parts) targetUrl += '/' + encodeURIComponent(p);
        }
        if (!targetUrl.endsWith('/')) targetUrl += '/';

        const xmlBody = `<?xml version="1.0" encoding="utf-8" ?>
            <D:propfind xmlns:D="DAV:">
                <D:prop><D:getlastmodified/><D:getcontentlength/><D:resourcetype/></D:prop>
            </D:propfind>`;

        const res = await webdavRequest('PROPFIND', targetUrl, {
            'Authorization': getAuthHeader(user, pass),
            'Depth': '1',
            'Content-Type': 'application/xml; charset=utf-8'
        }, xmlBody);

        console.log('[WebDAV] PROPFIND 原始响应:', res.responseText);

        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(res.responseText, "text/xml");

        // 【关键修复】：按 localName 查找元素，兼容任意命名空间前缀
        const getEls = (root, name) => {
            try {
                const ns = root.getElementsByTagNameNS('*', name);
                if (ns && ns.length) return ns;
            } catch (e) {}
            // 兜底：手动遍历匹配 tagName / localName
            const all = root.getElementsByTagName('*');
            const out = [];
            for (let i = 0; i < all.length; i++) {
                const el = all[i];
                if (el.localName === name || el.tagName === name || el.tagName.split(':').pop() === name) {
                    out.push(el);
                }
            }
            return out;
        };

        const responses = getEls(xmlDoc, 'response');
        console.log('[WebDAV] 解析到 response 节点数:', responses.length);

        const files = [];

        for (let i = 0; i < responses.length; i++) {
            const resp = responses[i];
            const hrefEl = getEls(resp, 'href')[0];
            if (!hrefEl) continue;

            let href = (hrefEl.textContent || '').trim();
            try { href = decodeURIComponent(href); } catch (e) {}

            // 目录本身的条目以 / 结尾，跳过
            if (!href || href.endsWith('/')) continue;

            const fileName = href.split('/').filter(Boolean).pop();
            if (!fileName) continue;

            // 是目录(collection)则跳过
            if (getEls(resp, 'collection')[0]) continue;

            const timeEl = getEls(resp, 'getlastmodified')[0];
            const sizeEl = getEls(resp, 'getcontentlength')[0];

            files.push({
                name: fileName,
                time: timeEl ? new Date(timeEl.textContent).getTime() : 0,
                timeStr: timeEl ? new Date(timeEl.textContent).toLocaleString() : '未知',
                size: sizeEl ? parseInt(sizeEl.textContent) : 0
            });
        }

        files.sort((a, b) => b.time - a.time);
        return files;
    }

    // 11. 删除 WebDAV 上的指定文件
    async function deleteWebDavFile(baseUrl, dirPath, fileName, user, pass) {
        let fileUrl = baseUrl.replace(/\/+$/, '');
        if (dirPath) {
            const parts = dirPath.split('/').filter(Boolean);
            for (const p of parts) fileUrl += '/' + encodeURIComponent(p);
        }
        fileUrl += '/' + encodeURIComponent(fileName);

        await webdavRequest('DELETE', fileUrl, { 'Authorization': getAuthHeader(user, pass) });
    }

    // ==================== 内置谷歌翻译增强 ====================
    const MS_TRANSLATE_SELECTORS = [
        'h2.title.is-4',
        'h1.article-detail-title', // 资讯详情页标题
        '.movie-list .box',
        '.tile-item', // 支持“TA（们）还出演过”等 tile 小图列表
        'a.article-item', // 资讯文章卡片
        '#recommend-container .item > a' // “每周推荐”区域卡片（链接无 .box 类）
    ].join(', ');

    const MS_CACHE_KEY = 'javdb_google_translate_cache';
    const MS_CACHE_VERSION = 'v18_polish_engine'; // 升级版本，清空旧缓存
    const MS_RATE_LIMIT = 300;

    // ---------- 缓存管理 ----------
    function getMsCache() {
        try {
            const raw = localStorage.getItem(MS_CACHE_KEY);
            if (!raw) {
                msTranslationDebug('cache.loaded', {
                    storagePresent: false,
                    expectedVersion: MS_CACHE_VERSION,
                    entries: 0
                });
                return {};
            }
            const parsed = JSON.parse(raw);
            const storedVersion = parsed && parsed.__version;
            if (storedVersion !== MS_CACHE_VERSION) {
                localStorage.removeItem(MS_CACHE_KEY);
                msTranslationDebug('cache.version_reset', {
                    storedVersion: storedVersion || null,
                    expectedVersion: MS_CACHE_VERSION,
                    reason: 'cache_version_mismatch'
                }, 'warn');
                return { __version: MS_CACHE_VERSION };
            }
            msTranslationDebug('cache.loaded', {
                storagePresent: true,
                storedVersion,
                expectedVersion: MS_CACHE_VERSION,
                entries: Object.keys(parsed).filter(key => key !== '__version').length
            });
            return parsed;
        } catch (error) {
            msTranslationDebug('cache.parse_error', {
                message: error && error.message,
                cacheKey: MS_CACHE_KEY
            }, 'warn');
            return {};
        }
    }

    function setMsCache(cache) {
        try {
            cache.__version = MS_CACHE_VERSION;
            const keys = Object.keys(cache).filter(k => k !== '__version');
            let removed = 0;
            if (keys.length > 2000) {
                const stale = keys.slice(0, 500);
                stale.forEach(k => delete cache[k]);
                removed = stale.length;
                msTranslationDebug('cache.evicted', {
                    removed,
                    remaining: Object.keys(cache).filter(key => key !== '__version').length
                });
            }
            localStorage.setItem(MS_CACHE_KEY, JSON.stringify(cache));
            msTranslationDebug('cache.saved', {
                entries: Object.keys(cache).filter(key => key !== '__version').length
            });
        } catch (error) {
            msTranslationDebug('cache.save_error', {
                message: error && error.message,
                cacheKey: MS_CACHE_KEY
            }, 'warn');
        }
    }

    // ==================== 风控验证弹窗（同步自 Hypnotube 简体中文化 v8.0.8） ====================
    // ① 每个标签页独立弹出「页内遮罩弹窗」（带本地冷却，防止频繁骚扰）；
    // ② Google 风控页禁止 iframe 内嵌（X-Frame-Options），改为引导在新标签页完成验证；
    // ③ 点击「打开验证页」后才开始轮询探测接口是否放行（8秒/次，错误/超时不中断轮询）；
    // ④ 任一标签页验证成功 → GM 存储广播 → 所有标签页自动关闭弹窗并错峰恢复翻译；
    // ⑤ 任一标签页开始验证 → 其他标签页弹窗同步更新为「等待验证完成」文案。
    // 说明：广播通道沿用 GM 存储（跨 javdb 镜像域名也能联动，优于仅限同源的 localStorage）。
    const CAPTCHA_DONE_KEY = 'javdb_captcha_done';               // 验证完成广播键
    const CAPTCHA_POLLING_KEY = 'javdb_captcha_polling_started'; // 开始验证广播键
    const CAPTCHA_TARGET = 'https://translate.googleapis.com/';
    const CAPTCHA_FALLBACK_URL = 'https://www.google.com/sorry/index?continue=' + encodeURIComponent(CAPTCHA_TARGET);
    const CAPTCHA_COOLDOWN_MS = 10000;  // 同一标签页至少间隔10秒才能再次弹出
    let captchaMaskEl = null;
    let lastCaptchaShowTime = 0;        // 本标签页的弹窗冷却时间
    let captchaPollTimer = null;
    let captchaResumeTimer = null;      // 恢复翻译防抖定时器
    let lastMsBlockedAt = 0;            // 最近一次触发风控的时间（供列表页失败标记判断）
    let captchaStyleInjected = false;

    function normalizeCaptchaUrl(u) {
        if (!u) return CAPTCHA_FALLBACK_URL;
        if (u.indexOf('/sorry/') === -1) return CAPTCHA_FALLBACK_URL;
        if (u.indexOf('continue=') !== -1) return u;
        return u + (u.indexOf('?') !== -1 ? '&' : '?') + 'continue=' + encodeURIComponent(CAPTCHA_TARGET);
    }

    function ensureCaptchaStyles() {
        if (captchaStyleInjected) return;
        captchaStyleInjected = true;
        GM_addStyle(
            '#javdb-captcha-mask{position:fixed;inset:0;z-index:2147483646;display:flex;align-items:center;justify-content:center;background:rgba(4,7,18,0.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);}' +
            '#javdb-captcha-card{width:480px;max-width:calc(100vw - 32px);border-radius:16px;overflow:hidden;background:linear-gradient(168deg,#0C1533,#080E24 70%);border:1px solid rgba(150,196,255,0.20);box-shadow:0 24px 60px rgba(0,0,0,0.60),inset 0 1px 0 rgba(255,255,255,0.10);font-family:Roboto,Arial,Helvetica,sans-serif;font-size:12px !important;font-weight:300 !important;line-height:1.429;color:#838383;-webkit-font-smoothing:auto;text-rendering:auto;}' +
            '#javdb-captcha-stripe{height:5px;background:linear-gradient(90deg,#5BCEFA 0%,#5BCEFA 20%,#F5A9B8 20%,#F5A9B8 40%,#ffffff 40%,#ffffff 60%,#F5A9B8 60%,#F5A9B8 80%,#5BCEFA 80%,#5BCEFA 100%);}' +
            '#javdb-captcha-head{display:flex;align-items:center;justify-content:space-between;padding:12px 14px 10px;}' +
            '#javdb-captcha-title{font-size:13px !important;font-weight:800 !important;background:linear-gradient(90deg,#5BCEFA,#FFFFFF 55%,#F5A9B8);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;}' +
            '#javdb-captcha-close{width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px !important;line-height:1;color:rgba(255,255,255,0.55);background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);cursor:pointer;transition:all .18s;}' +
            '#javdb-captcha-close:hover{color:#fff;background:rgba(255,107,129,0.25);border-color:rgba(255,107,129,0.60);}' +
            '#javdb-captcha-body p{margin-top:0;}' +
            '#javdb-captcha-actions{display:flex;justify-content:center;padding:0 14px 14px;}' +
            '#javdb-captcha-tab{cursor:pointer;font-size:12px !important;font-weight:700 !important;color:#0A122B;background:linear-gradient(90deg,#5BCEFA,#F5A9B8);padding:8px 18px;border-radius:999px;transition:filter .18s,transform .18s;}' +
            '#javdb-captcha-tab:hover{filter:brightness(1.12);transform:translateY(-1px);}'
        );
    }

    const CAPTCHA_WAITING_HTML = '<p style="color: #4caf50; font-size: 12px !important; margin-top: 0px !important; margin-bottom: 11px !important;">⏳ 已打开验证页，请在新标签页完成验证...<br><span style="font-size: 12px !important; color: #888;">（验证成功后此窗口会自动关闭）</span></p>';

    function showCaptchaOverlay(sorryUrl) {
        if (captchaMaskEl) return;
        ensureCaptchaStyles();
        const url = normalizeCaptchaUrl(sorryUrl);
        const mask = document.createElement('div');
        mask.id = 'javdb-captcha-mask';
        mask.innerHTML =
            '<div id="javdb-captcha-card">' +
                '<div id="javdb-captcha-stripe"></div>' +
                '<div id="javdb-captcha-head">' +
                    '<span id="javdb-captcha-title">需要人机验证</span>' +
                    '<span id="javdb-captcha-close" title="稍后再说">×</span>' +
                '</div>' +
                '<div id="javdb-captcha-body" style="padding: 20px; text-align: center; color: #e0e0e0;">' +
                    '<p style="margin-bottom: 15px; font-size: 12px !important;">Google 翻译服务触发了风控拦截。<br>由于安全限制，无法在弹窗内直接验证。</p>' +
                    '<p style="margin-bottom: 20px; font-size: 13px !important; color: #aaa;">请点击下方按钮在新标签页完成验证，<br>验证成功后本窗口将自动关闭并恢复翻译。</p>' +
                '</div>' +
                '<div id="javdb-captcha-actions"><span id="javdb-captcha-tab">🔗 在新标签页打开验证页</span></div>' +
            '</div>';
        (document.body || document.documentElement).appendChild(mask);
        captchaMaskEl = mask;
        mask.querySelector('#javdb-captcha-close').addEventListener('click', () => {
            hideCaptchaOverlay();
            sweepStuckMsTranslations();
        });
        mask.querySelector('#javdb-captcha-tab').addEventListener('click', () => {
            if (typeof GM_openInTab === 'function') {
                try { GM_openInTab(url, { active: true, setParentTab: true }); } catch (err) { window.open(url, '_blank'); }
            } else {
                window.open(url, '_blank');
            }
            // 点击后通知所有标签页更新UI状态，并开始轮询探测是否放行
            try { GM_setValue(CAPTCHA_POLLING_KEY, Date.now()); } catch (e) {}
            startCaptchaPolling();
            const body = mask.querySelector('#javdb-captcha-body');
            if (body) body.innerHTML = CAPTCHA_WAITING_HTML;
        });
        // 不自动启动轮询，避免不必要的请求（点击按钮后才轮询）
    }

    function hideCaptchaOverlay() {
        if (captchaMaskEl) { captchaMaskEl.remove(); captchaMaskEl = null; }
    }

    // 把卡在 pending/failed 的条目重置为待翻译，供验证完成后重新调度
    function sweepStuckMsTranslations() {
        document.querySelectorAll('[data-ms-translated="pending"],[data-ms-translated="failed"]').forEach(el => {
            el.removeAttribute('data-ms-translated');
            setMsTranslationStatus(el, null);
        });
    }

    // 验证完成后恢复翻译（防抖 + 随机错峰，避免多标签页同时爆发请求）
    function resumeMsTranslationAfterCaptcha() {
        if (captchaResumeTimer) clearTimeout(captchaResumeTimer);
        captchaResumeTimer = setTimeout(() => {
            captchaResumeTimer = null;
            sweepStuckMsTranslations();
            if (config.translation && typeof runMsTranslation === 'function') runMsTranslation();
        }, 600 + Math.random() * 2200);
    }

    function finishCaptcha() {
        hideCaptchaOverlay();
        stopCaptchaPolling();
        // 写入完成标记：所有标签页通过 GM 值变化监听联动关闭弹窗
        try { GM_setValue(CAPTCHA_DONE_KEY, Date.now()); } catch (e) {}
        resumeMsTranslationAfterCaptcha();
    }

    // 本标签页遇到风控时弹出验证窗口（带本地冷却，防止频繁弹出）
    function showCaptchaForTab(url) {
        const now = Date.now();
        if (now - lastCaptchaShowTime < CAPTCHA_COOLDOWN_MS) return false;
        lastCaptchaShowTime = now;
        showCaptchaOverlay(url);
        return true;
    }

    // 在新标签页完成验证后，轮询检测 translate.googleapis.com 是否已放行
    function startCaptchaPolling() {
        stopCaptchaPolling();
        captchaPollTimer = setInterval(() => {
            GM_xmlhttpRequest({
                method: 'GET',
                url: 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q=test',
                timeout: 10000,
                onload: res => {
                    const finalUrl = res.finalUrl || res.responseURL || '';
                    const stillBlocked = res.status === 429 || res.status === 503 ||
                                         finalUrl.includes('/sorry/') ||
                                         (res.responseText && (res.responseText.includes('captcha') || res.responseText.includes('unusual traffic')));
                    if (!stillBlocked) {
                        stopCaptchaPolling();
                        finishCaptcha();
                    }
                },
                // 错误和超时静默处理，防止轮询意外中断
                onerror: () => {},
                ontimeout: () => {}
            });
        }, 8000);
    }

    function stopCaptchaPolling() {
        if (captchaPollTimer) { clearInterval(captchaPollTimer); captchaPollTimer = null; }
    }

    // 跨标签页联动：任一标签页完成验证 → 其他标签页自动关闭弹窗并恢复翻译；
    //               任一标签页开始验证 → 其他标签页弹窗更新提示文案
    if (typeof GM_addValueChangeListener === 'function') {
        GM_addValueChangeListener(CAPTCHA_DONE_KEY, (name, oldVal, newVal, remote) => {
            if (!remote || !newVal) return;   // 只处理其他标签页写入的完成标记
            hideCaptchaOverlay();
            stopCaptchaPolling();
            resumeMsTranslationAfterCaptcha();
        });
        GM_addValueChangeListener(CAPTCHA_POLLING_KEY, (name, oldVal, newVal, remote) => {
            if (!remote || !newVal) return;
            if (captchaMaskEl) {
                const body = captchaMaskEl.querySelector('#javdb-captcha-body');
                if (body) body.innerHTML = CAPTCHA_WAITING_HTML;
            }
        });
    }

    // ---------- 批量翻译（Google 终极版：并发限流 + 风控验证弹窗 + 缓存防污染） ----------
    async function msTranslateBatch(texts, options = {}) {
        if (!texts.length) {
            msTranslationDebug('request.batch_skipped', { reason: 'empty_input' });
            return [];
        }

        const cache = getMsCache();
        const sourceLang = options && options.sourceLang ? options.sourceLang : 'auto';
        const forceNetwork = !!(options && options.forceNetwork);
        const results = new Array(texts.length).fill(null);
        const uncachedTexts = [];
        const uncachedIndices = [];
        const cacheStats = { dictionaryHits: 0, cacheHits: 0, cacheMisses: 0 };

        msTranslationDebug('request.batch_started', {
            inputCount: texts.length,
            developerModeEnabled: !!config.developerModeEnabled,
            networkDictionaryEnabled: !!(config.developerModeEnabled && config.devUseNetworkDict),
            sourceLang,
            forceNetwork,
            cacheEntries: Object.keys(cache).filter(key => key !== '__version').length,
            inputTexts: texts
        });

        texts.forEach((text, i) => {
            const localResult = (!forceNetwork && config.developerModeEnabled && config.devUseNetworkDict)
                ? replaceWithMapping(text, activeTranslations)
                : text;
            if (localResult !== text) {
                results[i] = localResult;
                cacheStats.dictionaryHits++;
                msTranslationDebug('dictionary.hit', {
                    index: i,
                    sourceText: text,
                    translatedText: localResult
                });
            } else if (!forceNetwork && cache[text]) {
                results[i] = cache[text];
                cacheStats.cacheHits++;
                msTranslationDebug('cache.hit_apply', {
                    index: i,
                    sourceText: text,
                    cachedTranslation: cache[text]
                });
            } else {
                uncachedTexts.push(text);
                uncachedIndices.push(i);
                cacheStats.cacheMisses++;
                msTranslationDebug('cache.lookup_miss', {
                    index: i,
                    sourceText: text,
                    cachePropertyExists: Object.prototype.hasOwnProperty.call(cache, text)
                });
            }
        });

        msTranslationDebug('cache.lookup_summary', {
            inputCount: texts.length,
            ...cacheStats,
            requestCount: uncachedTexts.length,
            sourceLang,
            forceNetwork
        });

        if (uncachedTexts.length === 0) {
            msTranslationDebug('request.batch_completed', {
                inputCount: texts.length,
                requestedCount: 0,
                resultCount: results.filter(value => value !== null && value !== undefined && value !== '').length,
                reason: 'dictionary_or_cache_resolved_all'
            });
            return results;
        }

        // 纯数字分隔符，防止 AI 篡改；即使被破坏也有逐条降级兜底
        const SPLITTER = "\n9527\n";
        const CHUNK_SIZE = 20;
        const chunks = [];
        for (let i = 0; i < uncachedTexts.length; i += CHUNK_SIZE) {
            chunks.push({ startIndex: i, items: uncachedTexts.slice(i, i + CHUNK_SIZE) });
        }
        msTranslationDebug('request.plan', {
            inputCount: texts.length,
            uncachedCount: uncachedTexts.length,
            sourceLang,
            forceNetwork,
            chunkSize: CHUNK_SIZE,
            concurrencyLimit: 3,
            chunks: chunks.map((chunk, index) => ({
                index,
                count: chunk.items.length,
                texts: chunk.items
            }))
        });

        // 单条请求（深度伪装 + 风控检测 + 单例弹窗）
        const translateOne = (text, meta = {}) => new Promise((resolve) => {
            const requestUrl = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=' +
                encodeURIComponent(sourceLang) + '&tl=zh-CN&dt=t';
            msTranslationDebug('request.sent', {
                ...meta,
                sourceLang,
                method: 'POST',
                url: requestUrl,
                payloadLength: text.length,
                requestText: text
            });
            GM_xmlhttpRequest({
                method: 'POST',
                url: requestUrl,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
                    'Accept': '*/*',
                    'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
                    'Referer': 'https://translate.google.com/',
                    'Origin': 'https://translate.google.com'
                },
                data: 'q=' + encodeURIComponent(text),
                timeout: 15000,
                onload: res => {
                    // 🚨 风控检测：状态码 / 重定向 URL / 人机验证页特征
                    const finalUrl = res.finalUrl || res.responseURL || '';
                    const responseText = res.responseText || '';
                    let parsed = null;
                    try { parsed = JSON.parse(responseText); } catch (_) {}
                    const validPayload = !!(parsed && parsed[0]);
                    msTranslationDebug('response.received', {
                        ...meta,
                        status: res.status,
                        finalUrl,
                        responseLength: responseText.length,
                        validJsonPayload: validPayload,
                        responsePreview: responseText.slice(0, 1200)
                    }, validPayload ? 'debug' : 'warn');

                    const isBlocked = res.status === 429 || res.status === 503 ||
                                      finalUrl.includes('/sorry/') ||
                                      (responseText && (responseText.includes('captcha') || responseText.includes('unusual traffic')));

                    if (isBlocked) {
                        // 🚨 触发风控：记录时间 + 弹出本标签页验证弹窗（带冷却，验证成功后跨标签页联动恢复）
                        lastMsBlockedAt = Date.now();
                        const captchaUrl = finalUrl.includes('/sorry/') ? finalUrl : CAPTCHA_FALLBACK_URL;
                        msTranslationDebug('request.blocked', {
                            ...meta,
                            status: res.status,
                            finalUrl,
                            responsePreview: responseText.slice(0, 1200),
                            captchaUrl
                        }, 'error');
                        showCaptchaForTab(captchaUrl);
                        return resolve(null);
                    }

                    if (validPayload) {
                        const translated = parsed[0].map(part => part[0] || '').join('');
                        msTranslationDebug('response.parsed_single', {
                            ...meta,
                            requestText: text,
                            translatedText: translated,
                            identicalToSource: translated.trim() === text.trim(),
                            hasChinese: /[\u3400-\u9fff]/.test(translated)
                        });
                        return resolve(translated);
                    }

                    msTranslationDebug('response.invalid_payload', {
                        ...meta,
                        status: res.status,
                        responsePreview: responseText.slice(0, 1200)
                    }, 'warn');
                    resolve(null);
                },
                onerror: error => {
                    msTranslationDebug('request.network_error', {
                        ...meta,
                        requestText: text,
                        error
                    }, 'warn');
                    resolve(null);
                },
                ontimeout: () => {
                    msTranslationDebug('request.timeout', {
                        ...meta,
                        requestText: text,
                        timeoutMs: 15000
                    }, 'warn');
                    resolve(null);
                }
            });
        });

        // 分块翻译（合并 + 拆分 + 防污染 + 逐条降级）
        const translateChunk = async ({ startIndex, items }, chunkIndex) => {
            const chunkMeta = { chunkIndex, startIndex, itemCount: items.length, sourceLang };
            msTranslationDebug('request.chunk_started', {
                ...chunkMeta,
                requestTexts: items,
                isolated: items.length === 1
            });
            if (items.length === 1) {
                const t = await translateOne(items[0], { ...chunkMeta, isolated: true });
                // 🛡️ 防缓存污染：译文存在且与原文不同才写缓存
                if (t) {
                    if (t !== items[0]) {
                        cache[items[0]] = t;
                        msTranslationDebug('cache.write', {
                            sourceText: items[0],
                            translatedText: t,
                            reason: 'single_request'
                        });
                    }
                    results[uncachedIndices[startIndex]] = t;
                } else {
                    msTranslationDebug('result.empty', {
                        ...chunkMeta,
                        sourceText: items[0],
                        reason: 'request_returned_null_or_empty'
                    }, 'warn');
                }
                msTranslationDebug('request.chunk_finished', {
                    ...chunkMeta,
                    mode: 'single',
                    success: !!t,
                    identicalToSource: !!t && t.trim() === items[0].trim()
                });
                return;
            }

            const merged = await translateOne(items.join(SPLITTER), { ...chunkMeta, isolated: false });
            const parts = merged ? merged.split(/\s*9527\s*/) : null;

            if (parts && parts.length === items.length) {
                msTranslationDebug('response.parsed_batch', {
                    ...chunkMeta,
                    parsedCount: parts.length,
                    splitterMatched: true,
                    results: parts
                });
                items.forEach((orig, j) => {
                    const t = (parts[j] || '').trim();
                    if (t) {
                        if (t !== orig) {
                            cache[orig] = t;
                            msTranslationDebug('cache.write', {
                                sourceText: orig,
                                translatedText: t,
                                reason: 'batch_request'
                            });
                        }
                        results[uncachedIndices[startIndex + j]] = t;
                    } else {
                        msTranslationDebug('result.empty', {
                            ...chunkMeta,
                            itemIndex: j,
                            sourceText: orig,
                            reason: 'empty_batch_segment'
                        }, 'warn');
                    }
                });
                msTranslationDebug('request.chunk_finished', {
                    ...chunkMeta,
                    mode: 'batch',
                    successCount: parts.filter(part => !!String(part || '').trim()).length,
                    identicalCount: parts.filter((part, index) =>
                        String(part || '').trim() === items[index].trim()
                    ).length
                });
            } else {
                msTranslationDebug('request.batch_split_mismatch', {
                    ...chunkMeta,
                    expectedItems: items.length,
                    actualItems: parts ? parts.length : 0,
                    mergedResponse: merged || null,
                    fallback: 'translate_each_item'
                }, 'warn');
                let fallbackSuccess = 0;
                for (let j = 0; j < items.length; j++) {
                    const t = await translateOne(items[j], {
                        ...chunkMeta,
                        fallback: true,
                        fallbackItemIndex: j
                    });
                    if (t) {
                        if (t !== items[j]) {
                            cache[items[j]] = t;
                            msTranslationDebug('cache.write', {
                                sourceText: items[j],
                                translatedText: t,
                                reason: 'fallback_single_request'
                            });
                        }
                        results[uncachedIndices[startIndex + j]] = t;
                        fallbackSuccess++;
                    }
                }
                msTranslationDebug('request.chunk_finished', {
                    ...chunkMeta,
                    mode: 'fallback_single',
                    fallbackSuccess,
                    itemCount: items.length
                });
            }
        };

        // 🚀 并发限流池：同时最多 3 个请求在飞，避开瞬时并发风控
        const CONCURRENCY_LIMIT = 3;
        const executing = new Set();
        let chunkIndex = 0;
        for (const chunk of chunks) {
            const currentChunkIndex = chunkIndex++;
            const p = translateChunk(chunk, currentChunkIndex)
                .then(() => executing.delete(p))
                .catch(error => {
                    msTranslationDebug('request.chunk_unhandled_error', {
                        chunkIndex: currentChunkIndex,
                        message: error && error.message,
                        stack: error && error.stack
                    }, 'error');
                    executing.delete(p);
                });
            executing.add(p);
            if (executing.size >= CONCURRENCY_LIMIT) {
                await Promise.race(executing);
            }
        }
        await Promise.all(executing);

        setMsCache(cache);
        msTranslationDebug('request.batch_completed', {
            inputCount: texts.length,
            requestedCount: uncachedTexts.length,
            resultCount: results.filter(value => value !== null && value !== undefined && value !== '').length,
            nullCount: results.filter(value => value === null || value === undefined || value === '').length,
            cacheEntries: Object.keys(cache).filter(key => key !== '__version').length
        });
        return results;
    }

    // ---------- 辅助函数：季集模式转换 ----------
    function applySeasonPatterns(out) {
        if (!out) return out;
        out = out.replace(/\bS(\d{1,2})\s*[-.]?\s*E(\d{1,3})\b/gi, (m, s, e) => `第${parseInt(s,10)}季 第${parseInt(e,10)}集`);
        out = out.replace(/\bSeason\s*(\d+)\b/gi, (m, n) => `第${parseInt(n,10)}季`);
        out = out.replace(/\bEpisode\s*(\d+)\b/gi, (m, n) => `第${parseInt(n,10)}集`);
        out = out.replace(/\bPart\s*(\d+)\b/gi, (m, n) => `第${parseInt(n,10)}部分`);
        return out;
    }

    function restoreCaseFromOriginal(original, translated) {
        if (!original || !translated) return translated;
        const origLower = original.toLowerCase();
        return translated.replace(/[a-z0-9][a-z0-9'\-]*(\s+[a-z0-9'\-]+)*/gi, (frag) => {
            const idx = origLower.indexOf(frag.toLowerCase());
            if (idx !== -1) return original.substr(idx, frag.length);
            return frag;
        });
    }

    // ---------- 辅助函数：残料二次翻译引擎 ----------
    async function polishLeftovers(text) {
        if (!text) return text;
        const fragRegex = /[A-Za-z][A-Za-z'\-]*(?:\s+[A-Za-z][A-Za-z'\-]*)*/g;
        const fragments = [...new Set(text.match(fragRegex) || [])].filter(f => f.length >= 3);
        if (!fragments.length) return text;

        const firstPass = await msTranslateBatch(fragments);
        let out = text;
        for (let i = 0; i < fragments.length; i++) {
            const frag = fragments[i];
            let trans = firstPass[i];

            if (!trans || trans === frag) {
                const lr = (await msTranslateBatch([frag.toLowerCase()]))[0];
                if (lr && lr !== frag.toLowerCase()) {
                    trans = restoreCaseFromOriginal(frag, lr);
                }
            }

            if (trans && trans !== frag && /[\u4e00-\u9fa5]/.test(trans)) {
                out = out.split(frag).join(trans);
            }
        }
        return out;
    }

    // ---------- 辅助函数：判断是否需要跳过翻译 ----------
    function shouldSkipMsTranslate(element) {
        if (element.querySelector('.actor-section-name') || 
            element.querySelector('.section-meta')) {
            return true;
        }
        // 搜索结果页的 h2 是界面提示（如“關鍵字 bban 搜索結果”），不是影片标题；
        // 保留原样，不创建标题翻译框，也不发送 Google 网络翻译请求。
        if (element.matches('h2.title.is-4') &&
            /(?:搜索|搜尋)(?:结果|結果)\s*$/i.test((element.textContent || '').replace(/\s+/g, ' ').trim())) {
            msTranslationDebug('scan.element_filtered', {
                tag: element.tagName,
                classes: typeof element.className === 'string' ? element.className : '',
                text: (element.textContent || '').trim(),
                reason: 'search_results_heading'
            });
            return true;
        }
        return false;
    }

    // ---------- 辅助函数：判断是否为列表卡片（含"每周推荐"等无 .box 类的卡片链接） ----------
    function isMsListCard(el) {
        if (!el || !el.classList) return false;
        if (el.classList.contains('box') || el.classList.contains('tile-item') || el.classList.contains('article-item')) return true;
        // "每周推荐"(#recommend-container) 的卡片链接无 .box 类，按容器识别
        return el.tagName === 'A' && !!el.closest('#recommend-container');
    }

    // ---------- 辅助函数：提取纯净核心文本（详情页用） ----------
    function extractCoreText(element) {
        return Array.from(element.childNodes)
            .filter(n => {
                if (n.nodeType === Node.TEXT_NODE) return true;
                if (n.nodeType === Node.ELEMENT_NODE && 
                    !n.classList.contains('copy-btn') && 
                    !n.classList.contains('section-subtitle')) {
                    return true;
                }
                return false;
            })
            .map(n => n.textContent)
            .join('')
            .replace(/\s+/g, ' ')
            .trim();
    }

    // ---------- 辅助函数：提取完整显示文本（详情页用） ----------
    function extractDisplayText(element) {
        return Array.from(element.childNodes)
            .filter(n => {
                if (n.nodeType === Node.TEXT_NODE) return true;
                if (n.nodeType === Node.ELEMENT_NODE && !n.classList.contains('copy-btn')) {
                    return true;
                }
                return false;
            })
            .map(n => n.textContent)
            .join('')
            .replace(/\s+/g, ' ')
            .trim();
    }

    // 列表标题中的 STRONG 用于显示番号，不参与翻译，但视觉上应与标题渐变保持一致。
    // 通过可恢复的渐变 span 包裹其文本，不改变番号内容或原有 STRONG 结构。
    function styleListCardStrongText(container) {
        if (!container) return;
        const strongElements = Array.from(container.querySelectorAll('strong'));
        let styledCount = 0;

        strongElements.forEach(strong => {
            const walker = document.createTreeWalker(strong, NodeFilter.SHOW_TEXT, {
                acceptNode: node => {
                    if (!node.nodeValue) return NodeFilter.FILTER_REJECT;
                    if (node.parentElement && node.parentElement.closest('.ms-translated-text')) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    return NodeFilter.FILTER_ACCEPT;
                }
            });
            const textNodes = [];
            let textNode;
            while (textNode = walker.nextNode()) textNodes.push(textNode);

            textNodes.forEach(originalNode => {
                if (!originalNode.parentNode || !originalNode.nodeValue) return;
                const span = document.createElement('span');
                span.className = 'ms-translated-text';
                span.textContent = originalNode.nodeValue;
                span.dataset.msOriginalText = originalNode.nodeValue;
                originalNode.parentNode.replaceChild(span, originalNode);
                styledCount++;
            });
        });

        if (styledCount) {
            msTranslationDebug('style.list_card_number_applied', {
                count: styledCount,
                numbers: strongElements.map(el => el.textContent),
                containerClass: container.className || container.tagName
            });
        }
    }

    // ---------- 【核心修复】列表项专用：提取文本并强制补空格 ----------
    function extractListItemText(container) {
        // STRONG 番号仍排除在翻译队列之外，但补上与标题一致的渐变样式。
        styleListCardStrongText(container);
        const nodesWithSpaceFlag = []; // 存储 { node, needsLeadingSpace }
        
        const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
            acceptNode: function(node) {
                if (!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
                if (node.parentElement && node.parentElement.tagName === 'STRONG') {
                    return NodeFilter.FILTER_REJECT;
                }
                if (node.parentElement && node.parentElement.closest('.ms-translated-text')) {
                    return NodeFilter.FILTER_REJECT;
                }
                // 🚀 核心修复：排除 tile-item 中的番号 div，防止番号被送去翻译
                if (node.parentElement && node.parentElement.classList.contains('video-number')) {
                    return NodeFilter.FILTER_REJECT;
                }
                if (node.parentElement && node.parentElement.dataset.msTranslated === 'true') {
                    return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_ACCEPT;
            }
        }, false);

        let node;
        while (node = walker.nextNode()) {
            // 【关键】检查该文本节点的前一个兄弟元素是否为 STRONG
            // 如果是，说明这是紧跟在番号后面的标题文本，需要补空格
            let prevSibling = node.previousSibling;
            // 处理可能存在的空白文本节点干扰
            while (prevSibling && prevSibling.nodeType === Node.TEXT_NODE && !prevSibling.nodeValue.trim()) {
                prevSibling = prevSibling.previousSibling;
            }
            
            const needsSpace = prevSibling && prevSibling.nodeType === Node.ELEMENT_NODE && prevSibling.tagName === 'STRONG';
            
            nodesWithSpaceFlag.push({
                node: node,
                needsSpace: needsSpace
            });
        }
        return nodesWithSpaceFlag;
    }

    // 原文与译文相同的可见标题节点也应用统一渐变，避免同一标题出现局部灰色文字。
    function styleUnchangedListTitleText(ref, reason) {
        if (!ref || ref.type !== 'text' || !ref.node || !ref.node.parentNode) return false;
        const titleContainer = ref.item && ref.item.querySelector('.video-title, .article-title');
        if (!titleContainer || !titleContainer.contains(ref.node)) return false;

        const span = document.createElement('span');
        span.className = 'ms-translated-text';
        span.textContent = ref.original;
        span.dataset.msOriginalText = ref.original;
        ref.node.parentNode.replaceChild(span, ref.node);
        msTranslationDebug('result.same_text_styled', {
            sourceText: ref.original,
            itemHref: ref.item.getAttribute('href') || '',
            reason
        });
        return true;
    }

    // ---------- 创建统一标题容器（影片详情专用） ----------
    function createMovieTitleWrapper(originalTitleEl, translatedText) {
        if (originalTitleEl.nextElementSibling && 
            originalTitleEl.nextElementSibling.classList.contains('ms-title-wrapper')) return;

        const wrapper = document.createElement('div');
        wrapper.className = 'ms-title-wrapper';
        wrapper.style.cssText = `
            margin-top: 4px; margin-bottom: 16px; padding: 10px 14px;
            border-radius: 8px; background: rgba(128, 128, 128, 0.06);
            max-width: 100%; box-sizing: border-box;
        `;

        const originalArea = document.createElement('div');
        originalArea.className = 'ms-original-area';
        originalArea.style.cssText = `
            display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
            padding-bottom: 10px; border-bottom: 1px solid rgba(128, 128, 128, 0.2);
        `;
        
        const fullTitleText = extractDisplayText(originalTitleEl);
        const originalTextSpan = document.createElement('span');
        originalTextSpan.textContent = fullTitleText;
        originalTextSpan.style.cssText = `font-size: 1.2rem; font-weight: bold; line-height: 1.5; word-break: break-all; color: inherit;`;
        originalArea.appendChild(originalTextSpan);

        const origBtn = originalTitleEl.querySelector('.copy-btn');
        if (origBtn) {
            const newBtn = document.createElement('button');
            newBtn.className = 'copy-btn';
            newBtn.textContent = origBtn.textContent || '📋 复制标题';
            newBtn.title = '点击复制标题';
            newBtn.style.marginLeft = '10px';
            newBtn.onclick = function(e) {
                e.stopPropagation();
                navigator.clipboard.writeText(fullTitleText).then(() => {
                    const t = newBtn.textContent; newBtn.textContent = '✅ 已复制';
                    setTimeout(() => newBtn.textContent = t, 1000);
                }).catch(err => console.error('复制失败:', err));
            };
            originalArea.appendChild(newBtn);
        }

        const chineseArea = document.createElement('div');
        chineseArea.className = 'ms-chinese-area';
        chineseArea.style.cssText = `margin-top: 10px; display: inline-flex; align-items: center; gap: 10px; flex-wrap: wrap; max-width: 100%;`;

        const cleanTrans = translatedText.replace(/\s+/g, ' ').trim();
        const transSpan = document.createElement('span');
        transSpan.className = 'ms-translated-text';
        transSpan.textContent = cleanTrans;
        transSpan.style.cssText = `font-weight: bold; font-size: 1.1rem; line-height: 1.4; word-break: break-all;`;

        const copyTransBtn = document.createElement('button');
        copyTransBtn.className = 'copy-btn';
        copyTransBtn.textContent = '📋 复制中文标题';
        copyTransBtn.title = '点击复制中文标题';
        copyTransBtn.style.cssText = `font-weight: normal; font-size: 12px; padding: 2px 8px; opacity: 0.8; white-space: nowrap;`;
        copyTransBtn.onclick = function(e) {
            e.stopPropagation();
            navigator.clipboard.writeText(cleanTrans).then(() => {
                const t = copyTransBtn.textContent; copyTransBtn.textContent = '✅ 已复制'; copyTransBtn.style.opacity = '1';
                setTimeout(() => { copyTransBtn.textContent = t; copyTransBtn.style.opacity = '0.8'; }, 1000);
            }).catch(() => console.error('复制中文标题失败'));
        };

        chineseArea.appendChild(transSpan);
        chineseArea.appendChild(copyTransBtn);

        wrapper.appendChild(originalArea);
        wrapper.appendChild(chineseArea);
        originalTitleEl.parentNode.insertBefore(wrapper, originalTitleEl.nextSibling);
        originalTitleEl.style.display = 'none';
        applyUnifiedTitleTheme(wrapper);
    }

    // ---------- 创建信息条目容器（系列/导演/片商专用） ----------
    function createInfoItemWrapper(originalEl, translatedText, label) {
        if (originalEl.nextElementSibling && 
            originalEl.nextElementSibling.classList.contains('ms-info-wrapper')) return;

        const wrapper = document.createElement('div');
        wrapper.className = 'ms-info-wrapper';
        wrapper.style.cssText = `
            margin-top: 2px; margin-bottom: 12px; padding: 6px 12px;
            border-radius: 6px; background: rgba(128, 128, 128, 0.04);
            max-width: 100%; box-sizing: border-box;
        `;

        const displayOrig = extractDisplayText(originalEl);
        const coreOrig = extractCoreText(originalEl);
        const cleanTrans = translatedText.replace(/\s+/g, ' ').trim();

        const origRow = document.createElement('div');
        origRow.style.cssText = `display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 6px;`;
        
        const origSpan = document.createElement('span');
        origSpan.textContent = displayOrig;
        origSpan.style.cssText = `font-size: 1rem; font-weight: bold; color: inherit;`;
        origRow.appendChild(origSpan);

        const origBtn = originalEl.querySelector('.copy-btn');
        if (origBtn) {
            const newBtn = document.createElement('button');
            newBtn.className = 'copy-btn';
            newBtn.textContent = origBtn.textContent;
            newBtn.title = origBtn.title;
            newBtn.style.marginLeft = '10px';
            newBtn.onclick = function(e) {
                e.stopPropagation();
                navigator.clipboard.writeText(coreOrig).then(() => {
                    const t = newBtn.textContent; newBtn.textContent = '✅ 已复制';
                    setTimeout(() => newBtn.textContent = t, 1000);
                });
            };
            origRow.appendChild(newBtn);
        }

        const transRow = document.createElement('div');
        transRow.style.cssText = `display: flex; align-items: center; gap: 10px; flex-wrap: wrap;`;

        const transSpan = document.createElement('span');
        transSpan.className = 'ms-translated-text';
        transSpan.textContent = `${label}：${cleanTrans}`;
        transSpan.style.cssText = `font-weight: bold; font-size: 0.95rem;`;

        const copyTransBtn = document.createElement('button');
        copyTransBtn.className = 'copy-btn';
        copyTransBtn.textContent = `📋 复制中文${label}`;
        copyTransBtn.title = `点击复制中文${label}`;
        copyTransBtn.style.cssText = `font-weight: normal; font-size: 12px; padding: 2px 8px; opacity: 0.8; white-space: nowrap;`;
        copyTransBtn.onclick = function(e) {
            e.stopPropagation();
            navigator.clipboard.writeText(cleanTrans).then(() => {
                const t = copyTransBtn.textContent; copyTransBtn.textContent = '✅ 已复制'; copyTransBtn.style.opacity = '1';
                setTimeout(() => { copyTransBtn.textContent = t; copyTransBtn.style.opacity = '0.8'; }, 1000);
            });
        };

        transRow.appendChild(transSpan);
        transRow.appendChild(copyTransBtn);

        wrapper.appendChild(origRow);
        wrapper.appendChild(transRow);
        originalEl.parentNode.insertBefore(wrapper, originalEl.nextSibling);
        originalEl.style.display = 'none';
        applyInfoWrapperTheme(wrapper);
    }

    // ---------- 主题适配 ----------
    function applyUnifiedTitleTheme(wrapper) {
        if (!wrapper) return;
        const theme = document.documentElement.getAttribute('data-theme') || 'light';
        const span = wrapper.querySelector('.ms-chinese-area span');
        const div = wrapper.querySelector('.ms-original-area');
        if (theme === 'dark') {
            wrapper.style.background = 'rgba(255,255,255,0.04)';
            if (div) div.style.borderBottomColor = 'rgba(255,255,255,0.1)';
        } else {
            wrapper.style.background = 'rgba(0,0,0,0.03)';
            if (div) div.style.borderBottomColor = 'rgba(0,0,0,0.1)';
        }
    }

    function applyInfoWrapperTheme(wrapper) {
        if (!wrapper) return;
        const theme = document.documentElement.getAttribute('data-theme') || 'light';
        const span = wrapper.querySelector('.ms-info-wrapper > div:last-child span');
        if (theme === 'dark') {
            wrapper.style.background = 'rgba(255,255,255,0.03)';
        } else {
            wrapper.style.background = 'rgba(0,0,0,0.02)';
        }
    }

    function observeMsThemes() {
        const observer = new MutationObserver(mutations => {
            mutations.forEach(m => {
                if (m.attributeName === 'data-theme') {
                    document.querySelectorAll('.ms-title-wrapper').forEach(applyUnifiedTitleTheme);
                    document.querySelectorAll('.ms-info-wrapper').forEach(applyInfoWrapperTheme);
                }
            });
        });
        observer.observe(document.documentElement, { attributes: true });
    }

    // ---------- 元素级翻译（分级状态 + 详情页独立处理） ----------
    async function msTranslateElement(element) {
        if (!element || element.dataset.msTranslated === 'true' || element.dataset.msTranslated === 'pending') {
            msTranslationDebug('scan.element_skipped', {
                reason: !element ? 'missing_element' : element.dataset.msTranslated,
                tag: element && element.tagName,
                classes: element && typeof element.className === 'string' ? element.className : ''
            });
            return;
        }
        const generation = instantTranslationGeneration;
        msTranslationDebug('scan.element_started', {
            tag: element.tagName,
            id: element.id || '',
            classes: typeof element.className === 'string' ? element.className : '',
            text: (element.textContent || '').trim().slice(0, 1200)
        });
        element.dataset.msTranslated = 'pending';
        element.dataset.msProtected = 'true';
        setMsTranslationStatus(element, 'pending');

        try {
            if (shouldSkipMsTranslate(element)) {
                msTranslationDebug('scan.element_filtered', {
                    tag: element.tagName,
                    classes: typeof element.className === 'string' ? element.className : '',
                    reason: 'shouldSkipMsTranslate'
                });
                element.dataset.msTranslated = 'skipped';
                setMsTranslationStatus(element, null);
                return;
            }

            setMsTranslationStatus(element, 'working');
            const isInfoItem = element.querySelector('.section-subtitle') !== null;
            const rawText = extractCoreText(element);
            msTranslationDebug('scan.element_text', {
                tag: element.tagName,
                isInfoItem,
                rawText,
                rawLength: rawText.length
            });
            if (!rawText.length) {
                element.dataset.msTranslated = 'true';
                setMsTranslationStatus(element, null);
                return;
            }

            const carNumPattern = /^[A-Za-z0-9_.@&-]+-\d+[A-Za-z0-9_.@&-]*$/i;
            let carNum = '';
            let textToTranslate = rawText;
            if (!isInfoItem) {
                const code = (typeof extractDetailCode === 'function') ? (extractDetailCode() || '') : '';
                if (code && carNumPattern.test(code)) carNum = code;
                if (carNum && textToTranslate.includes(carNum)) {
                    textToTranslate = textToTranslate.split(carNum).join('').trim();
                } else {
                    const match = textToTranslate.match(/^([A-Za-z0-9_.@&-]+-\d+[A-Za-z0-9_.@&-]*)\s+/);
                    if (match) {
                        carNum = match[1];
                        textToTranslate = textToTranslate.slice(match[0].length).trim();
                    }
                }
            }

            if (!textToTranslate.length) {
                element.dataset.msTranslated = 'true';
                setMsTranslationStatus(element, null);
                return;
            }

            msTranslationDebug('request.element_queued', {
                tag: element.tagName,
                isInfoItem,
                sourceText: textToTranslate,
                preservedCode: carNum
            });
            const results = await msTranslateBatch([textToTranslate]);
            if (!config.translation || generation !== instantTranslationGeneration) {
                msTranslationDebug('result.element_aborted', {
                    reason: 'translation_disabled_or_generation_changed',
                    sourceText: textToTranslate
                });
                return;
            }
            let translated = results[0];
            msTranslationDebug('result.element_received', {
                sourceText: textToTranslate,
                translatedText: translated,
                isNull: translated === null || translated === undefined || translated === ''
            });
            if (translated === null || translated === undefined || translated === '') {
                msTranslationDebug('result.element_failed', {
                    sourceText: textToTranslate,
                    reason: Date.now() - lastMsBlockedAt < 30000 ? 'google_blocked_or_empty' : 'request_failed'
                }, 'warn');
                element.dataset.msTranslated = 'failed';
                setMsTranslationStatus(element, 'failed',
                    Date.now() - lastMsBlockedAt < 30000 ? 'Google 风控拦截' : '翻译请求失败');
                return;
            }
            if (translated.trim() === textToTranslate.trim()) {
                msTranslationDebug('result.element_rejected_as_same', {
                    sourceText: textToTranslate,
                    translatedText: translated,
                    reason: 'identical_to_source'
                }, 'warn');
                element.dataset.msTranslated = 'true';
                setMsTranslationStatus(element, 'same', '引擎返回原文，保留原文');
                return;
            }

            translated = applySeasonPatterns(translated);
            translated = await polishLeftovers(translated);
            if (!config.translation || generation !== instantTranslationGeneration) return;
            const finalText = carNum ? carNum + ' ' + translated : translated;
            if (isInfoItem) {
                const subtitleEl = element.querySelector('.section-subtitle');
                const label = subtitleEl ? subtitleEl.textContent.trim() : '信息';
                createInfoItemWrapper(element, finalText, label);
            } else {
                createMovieTitleWrapper(element, finalText);
            }
            element.dataset.msTranslated = 'true';
            element.setAttribute('data-javdb-ms-done', 'true');
            setMsTranslationStatus(element, null);
            msTranslationDebug('result.element_applied', {
                tag: element.tagName,
                isInfoItem,
                sourceText: textToTranslate,
                translatedText: finalText,
                preservedCode: carNum
            });
        } catch (error) {
            msTranslationDebug('result.element_exception', {
                message: error && error.message,
                stack: error && error.stack
            }, 'error');
            if (!config.translation || generation !== instantTranslationGeneration) return;
            console.error('[JavDB 增强助手] 谷歌翻译元素失败:', error);
            element.dataset.msTranslated = 'failed';
            setMsTranslationStatus(element, 'failed', error && error.message ? error.message : '翻译过程异常');
        }
    }

    // ---------- 入口函数（列表批量翻译 + 状态聚合） ----------
    async function runMsTranslation() {
        if (!config.translation) {
            msTranslationDebug('pass.not_started', { reason: 'translation_disabled' });
            return;
        }
        const generation = instantTranslationGeneration;
        msTranslationDebug('pass.started', {
            url: location.href,
            generation,
            selector: MS_TRANSLATE_SELECTORS,
            developerModeEnabled: !!config.developerModeEnabled,
            cacheKey: MS_CACHE_KEY,
            cacheVersion: MS_CACHE_VERSION
        });
        try {
            const elements = document.querySelectorAll(MS_TRANSLATE_SELECTORS);
            const pending = Array.from(elements).filter(el =>
                el.dataset.msTranslated !== 'true' &&
                el.dataset.msTranslated !== 'pending' &&
                el.dataset.msTranslated !== 'skipped'
            );
            msTranslationDebug('scan.completed', {
                matchedElements: elements.length,
                pendingElements: pending.length,
                skippedAsDoneOrPending: elements.length - pending.length,
                pending: pending.map(el => ({
                    tag: el.tagName,
                    id: el.id || '',
                    classes: typeof el.className === 'string' ? el.className : '',
                    href: el.getAttribute('href') || '',
                    title: el.getAttribute('title') || '',
                    currentStatus: el.getAttribute('data-javdb-ms-status') || ''
                }))
            });
            if (!pending.length) {
                msTranslationDebug('pass.nothing_queued', {
                    matchedElements: elements.length,
                    reason: 'all_targets_already_processed_or_pending'
                });
                scheduleMsStatusRefresh();
                return;
            }

            const listItems = pending.filter(el => isMsListCard(el));
            const detailItems = pending.filter(el => !isMsListCard(el));
            msTranslationDebug('pass.queue_built', {
                listItems: listItems.length,
                detailItems: detailItems.length,
                listTargets: listItems.map(el => ({
                    tag: el.tagName,
                    classes: typeof el.className === 'string' ? el.className : '',
                    href: el.getAttribute('href') || '',
                    isArticleCard: el.classList.contains('article-item')
                }))
            });

            if (listItems.length) {
                const allTexts = [];
                const allNodeRefs = [];
                const outcomes = new Map();

                for (const item of listItems) {
                    item.dataset.msTranslated = 'pending';
                    item.dataset.msProtected = 'true';
                    item.removeAttribute('data-javdb-ms-done');
                    setMsTranslationStatus(item, 'pending');
                    outcomes.set(item, { success: false, same: false, failed: false, hasTarget: false, hasVisibleTarget: false, visibleSuccess: false, visibleSame: false, attributeSuccess: false, attributeSame: false });

                    const isArticleCard = item.classList.contains('article-item');
                    // 文章卡片额外翻译链接自身的 title 悬浮提示；不处理摘要、作者等其他文案。
                    const originalTitle = item.getAttribute('title');
                    if (originalTitle && originalTitle.trim()) {
                        allTexts.push(originalTitle);
                        allNodeRefs.push({ type: 'attribute-title', item: item, original: originalTitle });
                        outcomes.get(item).hasTarget = true;
                    }

                    const container = isArticleCard
                        ? item.querySelector('.article-title')
                        : (item.querySelector('.video-title') || item);
                    const nodesData = container ? extractListItemText(container) : [];
                    msTranslationDebug('scan.card_targets', {
                        tag: item.tagName,
                        classes: typeof item.className === 'string' ? item.className : '',
                        href: item.getAttribute('href') || '',
                        isArticleCard,
                        titleAttribute: originalTitle,
                        visibleTitleContainer: container ? container.className || container.tagName : null,
                        visibleTextNodes: nodesData.map(data => ({
                            text: data.node.textContent || '',
                            parentTag: data.node.parentElement && data.node.parentElement.tagName,
                            parentClass: data.node.parentElement && data.node.parentElement.className,
                            needsSpace: !!data.needsSpace
                        }))
                    });
                    for (const data of nodesData) {
                        const original = data.node.textContent || '';
                        allTexts.push(original);
                        allNodeRefs.push({
                            type: 'text',
                            item: item,
                            node: data.node,
                            original: original,
                            needsSpace: data.needsSpace
                        });
                        outcomes.get(item).hasTarget = true;
                        outcomes.get(item).hasVisibleTarget = true;
                    }
                }

                if (allTexts.length) {
                    msTranslationDebug('pass.request_targets', {
                        targetCount: allTexts.length,
                        targets: allNodeRefs.map((ref, index) => ({
                            index,
                            type: ref.type,
                            sourceText: ref.original,
                            itemHref: ref.item.getAttribute('href') || '',
                            itemClasses: typeof ref.item.className === 'string' ? ref.item.className : ''
                        }))
                    });
                    listItems.forEach(item => setMsTranslationStatus(item, 'working'));
                    const results = await msTranslateBatch(allTexts);
                    if (!config.translation || generation !== instantTranslationGeneration) {
                        msTranslationDebug('pass.aborted_after_request', {
                            reason: 'translation_disabled_or_generation_changed',
                            generation
                        });
                        return;
                    }

                    for (let i = 0; i < results.length; i++) {
                        const ref = allNodeRefs[i];
                        if (!ref) continue;
                        const outcome = outcomes.get(ref.item);
                        let translated = results[i];
                        msTranslationDebug('result.received', {
                            index: i,
                            type: ref.type,
                            sourceText: ref.original,
                            translatedText: translated,
                            itemHref: ref.item.getAttribute('href') || '',
                            isNull: translated === null || translated === undefined || translated === ''
                        });

                        if (translated === null || translated === undefined || translated === '') {
                            outcome.failed = true;
                            msTranslationDebug('result.failed', {
                                index: i,
                                type: ref.type,
                                sourceText: ref.original,
                                reason: Date.now() - lastMsBlockedAt < 30000 ? 'google_blocked_or_empty' : 'request_failed'
                            }, 'warn');
                            continue;
                        }
                        if (translated.trim() === ref.original.trim()) {
                            const hasJapaneseKana = /[\u3040-\u30ff\u31f0-\u31ff]/.test(ref.original);
                            if (hasJapaneseKana) {
                                msTranslationDebug('result.japanese_retry_started', {
                                    index: i,
                                    type: ref.type,
                                    sourceText: ref.original,
                                    itemHref: ref.item.getAttribute('href') || '',
                                    reason: 'auto_detection_returned_source',
                                    retrySourceLang: 'ja',
                                    forceNetwork: true
                                }, 'warn');
                                const japaneseRetry = await msTranslateBatch([ref.original.trim()], {
                                    sourceLang: 'ja',
                                    forceNetwork: true
                                });
                                if (!config.translation || generation !== instantTranslationGeneration) {
                                    msTranslationDebug('result.japanese_retry_aborted', {
                                        index: i,
                                        itemHref: ref.item.getAttribute('href') || '',
                                        reason: 'translation_disabled_or_generation_changed'
                                    });
                                    return;
                                }
                                translated = japaneseRetry[0];
                                msTranslationDebug('result.japanese_retry_received', {
                                    index: i,
                                    type: ref.type,
                                    sourceText: ref.original,
                                    translatedText: translated,
                                    itemHref: ref.item.getAttribute('href') || '',
                                    isNull: translated === null || translated === undefined || translated === '',
                                    identicalToSource: !!translated && translated.trim() === ref.original.trim()
                                });
                                if (translated === null || translated === undefined || translated === '') {
                                    outcome.failed = true;
                                    msTranslationDebug('result.japanese_retry_failed', {
                                        index: i,
                                        type: ref.type,
                                        sourceText: ref.original,
                                        reason: 'explicit_ja_request_failed'
                                    }, 'warn');
                                    continue;
                                }
                                if (translated.trim() === ref.original.trim()) {
                                    outcome.same = true;
                                    if (ref.type === 'attribute-title') outcome.attributeSame = true;
                                    else {
                                        outcome.visibleSame = true;
                                        styleUnchangedListTitleText(ref, 'identical_after_explicit_ja_retry');
                                    }
                                    msTranslationDebug('result.rejected_as_same', {
                                        index: i,
                                        type: ref.type,
                                        sourceText: ref.original,
                                        translatedText: translated,
                                        itemHref: ref.item.getAttribute('href') || '',
                                        reason: 'identical_after_explicit_ja_retry'
                                    }, 'warn');
                                    continue;
                                }
                            } else {
                                outcome.same = true;
                                if (ref.type === 'attribute-title') outcome.attributeSame = true;
                                else {
                                    outcome.visibleSame = true;
                                    styleUnchangedListTitleText(ref, 'identical_to_source');
                                }
                                msTranslationDebug('result.rejected_as_same', {
                                    index: i,
                                    type: ref.type,
                                    sourceText: ref.original,
                                    translatedText: translated,
                                    itemHref: ref.item.getAttribute('href') || '',
                                    reason: 'identical_to_source'
                                }, 'warn');
                                continue;
                            }
                        }

                        translated = applySeasonPatterns(translated);
                        translated = await polishLeftovers(translated);
                        if (!config.translation || generation !== instantTranslationGeneration) return;
                        if (ref.type === 'attribute-title') {
                            const cleanTitle = translated.replace(/\s+/g, ' ').trim();
                            if (cleanTitle && cleanTitle !== ref.original.trim()) {
                                ref.item.setAttribute('title', cleanTitle);
                                outcome.success = true;
                                outcome.attributeSuccess = true;
                                msTranslationDebug('result.attribute_applied', {
                                    attribute: 'title',
                                    sourceText: ref.original,
                                    translatedText: cleanTitle,
                                    itemHref: ref.item.getAttribute('href') || ''
                                });
                            } else {
                                outcome.same = true;
                            }
                        } else {
                            let finalText = translated.trim();
                            if (ref.needsSpace && !finalText.startsWith(' ')) finalText = ' ' + finalText;
                            if (finalText.trim() !== ref.original.trim() && ref.node.parentNode) {
                                const span = document.createElement('span');
                                span.className = 'ms-translated-text';
                                span.textContent = finalText;
                                span.dataset.msOriginalText = ref.original;
                                ref.node.parentNode.replaceChild(span, ref.node);
                                outcome.success = true;
                                outcome.visibleSuccess = true;
                                msTranslationDebug('result.target_applied', {
                                    type: 'visible_text',
                                    sourceText: ref.original,
                                    translatedText: finalText,
                                    itemHref: ref.item.getAttribute('href') || '',
                                    nodeConnected: !!ref.node.isConnected
                                });
                            } else {
                                outcome.same = true;
                                outcome.visibleSame = true;
                                msTranslationDebug('result.target_apply_skipped', {
                                    type: 'visible_text',
                                    sourceText: ref.original,
                                    translatedText: finalText,
                                    itemHref: ref.item.getAttribute('href') || '',
                                    reason: ref.node.parentNode ? 'translated_text_same_as_source' : 'source_node_disconnected'
                                }, 'warn');
                            }
                        }
                    }
                }

                for (const item of listItems) {
                    const outcome = outcomes.get(item);
                    if (!outcome || !outcome.hasTarget) {
                        item.dataset.msTranslated = 'true';
                        setMsTranslationStatus(item, null);
                    } else if (outcome.failed) {
                        item.dataset.msTranslated = 'failed';
                        item.removeAttribute('data-javdb-ms-done');
                        setMsTranslationStatus(item, 'failed',
                            Date.now() - lastMsBlockedAt < 30000 ? 'Google 风控拦截/请求未完成' : '批量翻译请求失败');
                    } else if (outcome.visibleSuccess || (!outcome.hasVisibleTarget && outcome.attributeSuccess)) {
                        // 可见标题已翻译成功时，title 属性返回原文不应把整张卡片误判为 same。
                        item.dataset.msTranslated = 'true';
                        item.setAttribute('data-javdb-ms-done', 'true');
                        setMsTranslationStatus(item, null);
                    } else if (outcome.visibleSame || outcome.attributeSame || outcome.same) {
                        item.dataset.msTranslated = 'true';
                        item.removeAttribute('data-javdb-ms-done');
                        setMsTranslationStatus(item, 'same', '引擎返回原文，保留原文');
                    } else if (outcome.success) {
                        item.dataset.msTranslated = 'true';
                        item.setAttribute('data-javdb-ms-done', 'true');
                        setMsTranslationStatus(item, null);
                    } else {
                        item.dataset.msTranslated = 'true';
                        setMsTranslationStatus(item, null);
                    }
                    msTranslationDebug('status.aggregate', {
                        tag: item.tagName,
                        href: item.getAttribute('href') || '',
                        classes: typeof item.className === 'string' ? item.className : '',
                        outcome: outcome ? {
                            hasTarget: outcome.hasTarget,
                            hasVisibleTarget: outcome.hasVisibleTarget,
                            visibleSuccess: outcome.visibleSuccess,
                            visibleSame: outcome.visibleSame,
                            attributeSuccess: outcome.attributeSuccess,
                            attributeSame: outcome.attributeSame,
                            success: outcome.success,
                            same: outcome.same,
                            failed: outcome.failed
                        } : null,
                        finalStatus: item.getAttribute('data-javdb-ms-status') || 'done',
                        translated: item.dataset.msTranslated,
                        done: item.getAttribute('data-javdb-ms-done') === 'true'
                    });
                }
            }

            if (!config.translation || generation !== instantTranslationGeneration) {
                msTranslationDebug('pass.aborted_before_detail', {
                    reason: 'translation_disabled_or_generation_changed',
                    generation
                });
                return;
            }
            detailItems.forEach(element => setMsTranslationStatus(element, 'pending'));
            for (const element of detailItems) {
                if (!config.translation || generation !== instantTranslationGeneration) return;
                await msTranslateElement(element);
            }
            observeMsThemes();
            msTranslationDebug('pass.completed', {
                generation,
                scanned: document.querySelectorAll(MS_TRANSLATE_SELECTORS).length,
                pending: document.querySelectorAll('[data-javdb-ms-status="pending"],[data-javdb-ms-status="working"]').length,
                failed: document.querySelectorAll('[data-javdb-ms-status="failed"]').length,
                same: document.querySelectorAll('[data-javdb-ms-status="same"]').length,
                translated: document.querySelectorAll('[data-javdb-ms-done="true"]').length
            });
        } catch (error) {
            msTranslationDebug('pass.exception', {
                message: error && error.message,
                stack: error && error.stack
            }, 'error');
            console.error('[JavDB 增强助手] 谷歌翻译出错:', error);
        } finally {
            scheduleMsStatusRefresh();
            scheduleMsAutoRetry();
        }
    }



    // 监听 DOM 变化，处理动态加载的内容 - 恢复原版的高频监听实现
    // DOM 变化翻译任务合并：避免高频动态更新时堆积重复的 500ms 定时任务。
    let msDomTranslationTimer = null;
    // 详情增强节流计时器必须位于观察器回调之外，才能跨回调共享。
    let jhsDetailEnhanceTimer = null;

    function observeDOMChanges() {
        const observer = new MutationObserver((mutations) => {
            if (config.translation) {
                // 本地词库只处理本轮新增节点，不再因每次 DOM 变化反复扫描整个 document.body。
                mutations.forEach(mutation => {
                    mutation.addedNodes.forEach(addedNode => {
                        if (addedNode.nodeType === Node.ELEMENT_NODE || addedNode.nodeType === Node.TEXT_NODE) {
                            translateTextNodes(addedNode);
                        }
                    });
                });
                translatePlaceholders();
                translateTitle();
                translateButtonValues();
                translateTooltipAttributes(); 
                translateTitleAttributes();
                translateDataConfirmAttributes(); 
            }
            // 【已删除】autoClickAgeVerificationFast() 不能放在这里，否则会创建无数个定时器导致卡死
            
            // 自动关闭应用推广横幅（横幅动态注入且尚未写入关闭 cookie 时重新拉起检查）
            // 先检测域名，再执行可恢复的净化规则。
            detectLatestDomain();
            applyInstantPurifySettings();
            // 自动关闭应用推广横幅是独立功能，不受「净化页面」总开关影响。
            if (config.hideBanner && !document.cookie.includes('hide_app_banner_v2=') &&
                document.querySelector('aside.app-banner')) {
                autoClickAppBannerCloseFast();
            } else if (!config.hideBanner && autoClickAppBannerCloseFast._timer) {
                clearInterval(autoClickAppBannerCloseFast._timer);
                autoClickAppBannerCloseFast._timer = null;
            }
            if (config.fixVipCover) {
                fixMemberExclusiveVideo(); 
            }
            if (config.showOriginTitle) {
                fixOriginTitle(); 
            }
            if (config.copyButtons) {
                addCopyButtons(); 
            }
            if (config.paginationJump) {
                enhancePaginationJump(); 
            }
            if (config.openNewTab) {
                applyOpenInNewTab(); 
            }
            // 内置谷歌翻译增强（共用翻译开关）；同一时间最多保留一个待执行任务。
            if (config.translation && !msDomTranslationTimer) {
                msDomTranslationTimer = setTimeout(() => {
                    msDomTranslationTimer = null;
                    runMsTranslation();
                }, 500);
            }
            
            // --- 动态加载时补充已下载标记按钮 ---
            if (config.downloadMark) {
                applyDownloadMarks();    // 列表页封面标记
                applyDetailPageMark();   // 详情页封面标记
            }
            if (config.loadReviews) {
                mergeThirdPartyReviews();
            }
            // 🚀 悬浮大图：动态加载/瀑布流追加的封面重新绑定（WeakSet 幂等）
            if (config.hoverBigImg) {
                initHoverBigImg();
            }
            // 🚀 详情页长缩略图 / 更高画质预览视频 / 封面快捷按钮（均幂等）
            // 【修复页面卡死】此前直接挂在 MutationObserver 回调里：enhancePreviewVideo 换源/load()
            // 本身会引发 video 元素 DOM/缓冲变动 → 再次触发本回调 → 反复增强重新拉流，形成
            // "观察→改DOM→再观察"的高频循环拖垮页面。现改为节流+微任务化：每 800ms 最多执行一轮，
            // 且放入 requestIdleCallback/setTimeout 与观察器回调解耦，杜绝同步级联触发。
            const runDetailEnhancements = () => {
                if (jhsDetailEnhanceTimer) return;
                jhsDetailEnhanceTimer = setTimeout(() => {
                    jhsDetailEnhanceTimer = null;
                    try {
                        loadScreenShotOnDetail();
                        enhancePreviewVideo();
                        addCoverQuickButtons();
                    } catch (e) {}
                }, 800);
            };
            runDetailEnhancements();
        });
        
        // 尝试安全地添加观察者
        if (document.body) {
            observer.observe(document.body, { childList: true, subtree: true });
        } else {
            document.addEventListener('DOMContentLoaded', () => {
                observer.observe(document.body, { childList: true, subtree: true });
            });
        }
        if (config.copyButtons) {
            observeThemeChange(); 
        }
    }
  
    // 初始化：执行翻译、自动点击及监听
    function init() {
        loadConfig();
        rebuildActiveTranslations();
        detectLatestDomain();       // 从顶部域名栏获取最新域名（供链接重写与设置面板展示）
        loadWatched();              // 读取已下载记录
        setupWatchedSync();         // 注册跨标签页同步
        injectStyles();
        applyInstantPurifySettings();
        ensureMsStatusStyles();
        applyDevCoverBlur();
        if (config.developerModeEnabled) {
            if (config.devUseNetworkDict && config.devNetworkDictUrl) {
                loadNetworkDict(config.devNetworkDictUrl).then(loaded => {
                    if (!loaded) {
                        config.devUseNetworkDict = false;
                        networkTranslations = Object.create(null);
                        rebuildActiveTranslations();
                        saveConfig();
                    }
                });
            }
        }
        setupAutoReloadOn503();     // 503错误页自动重载
        
        // 尽早执行链接重写（在DOMContentLoaded之前）
        if (config.linkRewrite) {
            rewriteLinksToTempDomain();
        }
        setupVipLinkObserver();
        
        if (document.body) {
            const { panel, overlay } = createSettingsPanel();
            createSettingsTrigger(panel, overlay);
            createInstantPanel();
            ensureMsStatusStyles();
            renderMsTranslationStats();
            
            // 执行初次翻译
            translationStatus.success = runTranslation();
            if (!translationStatus.success && config.translation) {
                setupAutoRetry();
            }
            
            // 添加手动触发按钮
            if (config.retryButton) {
                addRetryButton();
            }
            addCopyButtons();
            createWatchedUI();      // 已下载列表触发按钮+面板
            fixMemberExclusiveVideo();
            fixOriginTitle();
            enhancePaginationJump();
            applyOpenInNewTab();   // 全局链接新窗口打开
            hookSearchOpenNewTab(); // 🚀 搜索新窗口 + 分页当前页
            autoClickAgeVerificationFast();
            autoClickAppBannerCloseFast(); // 自动关闭底部APP下载推广横幅（自动点击其关闭按钮）
            attachSearchTypeListener();
            // 初始谷歌翻译增强
            if (config.translation) {
                setTimeout(runMsTranslation, 1000);
            }
            observeDOMChanges();
            if (config.copyButtons) {
                applyButtonTheme(); // 初次应用按钮主题
            }
            if (config.downloadMark) {
                applyDownloadMarks(); // 列表页封面标记按钮
                applyDetailPageMark(); // 详情页封面标记按钮
            }
            if (config.loadReviews) {
                mergeThirdPartyReviews();
            }
            if (config.loadRelated) {
                initRelatedEnhancement();
            }
            if (config.loadActressInfo) {
                // 异步执行，不阻塞后续初始化；init 不是 async 函数，不能直接 await
                loadActressInfo().catch(e => console.error("[JavDB增强] 女优信息加载出错:", e));
            }
            // 🚀 弹窗方式打开页面 + 悬浮大图
            setupDialogOpenDetail();
            initHoverBigImg();
            // 🚀 封面快捷按钮事件委托（一次性绑定，幂等）+ 详情页长缩略图/高画质预览视频初次执行
            bindCoverQuickButtonEvents();
            ensureNativePreviewHook();
            loadScreenShotOnDetail();
            enhancePreviewVideo();
            addCoverQuickButtons();
        } else {
            document.addEventListener('DOMContentLoaded', () => {
                init();
            });
        }
    }
  
    // 确保在DOMContentLoaded时也执行一次链接重写
    document.addEventListener('DOMContentLoaded', () => {
        if (config.linkRewrite) {
            setTimeout(rewriteLinksToTempDomain, 0);
        }
    });
    
    // 在 document-start 阶段先注入基于已保存配置的隐藏 CSS，避免刷新时短暂闪现。
    loadConfig();
    applyInstantPurifyCss();

    // 等待页面加载完成后初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
