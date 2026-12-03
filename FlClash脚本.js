/**
 * FlClash 配置文件后处理脚本（Mihomo / Clash Meta）
 * 目标：
 * 1. 绝对只用日本节点：外网流量仅在日本节点间自动测速与故障转移。
 * 2. 移除 QUIC 封锁：解放外网 UDP 443，提升 YouTube 与游戏连通性。
 * 3. 修复嗅探黑名单：精准保护小米全生态与局域网协议。
 * 4. 小米优先：小米域名与系统包名直连，排在广告拦截之前。
 */

const JP_REGEX = /(🇯🇵|日本|JP|Japan|东京|大阪|埼玉|福冈|名古屋)/i;
const EXCLUDE_REGEX = /(到期|剩余|流量|官网|套餐|重置|过期|公告|群)/i;

function main(config) {
  if (!config || !Array.isArray(config.proxies)) return config;

  // 1. 严格筛选日本节点
  const jpProxies = config.proxies
    .map((p) => p.name)
    .filter((name) => name && !EXCLUDE_REGEX.test(name) && JP_REGEX.test(name));
  // 没有日本节点时拒绝连接，绝不改用其他地区
  const fallbackProxies = jpProxies.length > 0 ? jpProxies : ["REJECT"];

  // 2. 策略组：外网专注日本节点
  config["proxy-groups"] = [
    { name: "日本自动", type: "url-test", url: "https://cp.cloudflare.com/generate_204", interval: 300, tolerance: 60, lazy: true, proxies: fallbackProxies },
    { name: "日本故障转移", type: "fallback", url: "https://cp.cloudflare.com/generate_204", interval: 300, lazy: true, proxies: fallbackProxies },
    { name: "日本手动", type: "select", proxies: ["日本自动", "日本故障转移", ...fallbackProxies] },
    // 遇到误杀时，可手动将“广告拦截”切为 DIRECT
    { name: "广告拦截", type: "select", proxies: ["REJECT", "DIRECT"] },
  ];

  // 3. 规则集配置
  config["rule-providers"] = {
    ...(config["rule-providers"] || {}),
    private_domain: { type: "http", behavior: "domain", format: "mrs", url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/private.mrs", path: "./ruleset/jp_private_domain.mrs", interval: 86400, proxy: "日本手动" },
    private_ip: { type: "http", behavior: "ipcidr", format: "mrs", url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/private.mrs", path: "./ruleset/jp_private_ip.mrs", interval: 86400, proxy: "日本手动" },
    cn_domain: { type: "http", behavior: "domain", format: "mrs", url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/cn.mrs", path: "./ruleset/jp_cn_domain.mrs", interval: 86400, proxy: "日本手动" },
    cn_ip: { type: "http", behavior: "ipcidr", format: "mrs", url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/cn.mrs", path: "./ruleset/jp_cn_ip.mrs", interval: 86400, proxy: "日本手动" },
    reject_domain: { type: "http", behavior: "domain", format: "mrs", url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-ads-all.mrs", path: "./ruleset/jp_reject_domain.mrs", interval: 86400, proxy: "日本手动" },
  };

  // 4. 核心分流规则
  config.rules = [
    "RULE-SET,private_domain,DIRECT",
    "RULE-SET,private_ip,DIRECT,no-resolve",

    // 小米放最前：排在广告拦截之前，保证系统功能不被误杀
    // 小米域名
    "DOMAIN-SUFFIX,xiaomi.net,DIRECT",
    "DOMAIN-SUFFIX,mi-connect.com,DIRECT",
    "DOMAIN-SUFFIX,mioffice.cn,DIRECT",
    "DOMAIN-SUFFIX,xiaomiev.com,DIRECT",
    "DOMAIN-SUFFIX,xiaomixiaoai.com,DIRECT",
    "DOMAIN-SUFFIX,micloud.net,DIRECT",
    "DOMAIN-SUFFIX,mi-img.com,DIRECT",
    "DOMAIN-SUFFIX,xiaomi.com,DIRECT",
    "DOMAIN-SUFFIX,xiaomi.cn,DIRECT",
    "DOMAIN-SUFFIX,miui.com,DIRECT",
    "DOMAIN-SUFFIX,mi.com,DIRECT",
    "DOMAIN-SUFFIX,mgslb.com,DIRECT",
    "DOMAIN-SUFFIX,mi-dun.com,DIRECT",
    "DOMAIN-SUFFIX,mi-fds.com,DIRECT",
    "DOMAIN-SUFFIX,mi-idc.com,DIRECT",
    "DOMAIN-SUFFIX,mieco.net,DIRECT",
    "DOMAIN-SUFFIX,mifile.cn,DIRECT",
    "DOMAIN-SUFFIX,mijia.tech,DIRECT",
    "DOMAIN-SUFFIX,mitvos.com,DIRECT",
    "DOMAIN-SUFFIX,miwifi.com,DIRECT",
    "DOMAIN-SUFFIX,xiaomicp.com,DIRECT",
    "DOMAIN-SUFFIX,xiaomidns.cn,DIRECT",
    "DOMAIN-SUFFIX,xiaomidns.com,DIRECT",
    "DOMAIN-SUFFIX,xiaomidns.com.cn,DIRECT",
    "DOMAIN-SUFFIX,xiaomidns.net,DIRECT",
    "DOMAIN-SUFFIX,xiaomiinc.cn,DIRECT",
    "DOMAIN-SUFFIX,xiaomiinc.com,DIRECT",
    "DOMAIN-SUFFIX,xiaomiinc.com.cn,DIRECT",
    "DOMAIN-SUFFIX,xiaomiinc.net,DIRECT",
    "DOMAIN-SUFFIX,xiaomimobile.com,DIRECT",
    "DOMAIN-SUFFIX,xiaominr.com,DIRECT",
    "DOMAIN-SUFFIX,xiaomiprint.com,DIRECT",
    "DOMAIN-SUFFIX,xiaomisa.cn,DIRECT",
    "DOMAIN-SUFFIX,xiaomisa.com,DIRECT",
    "DOMAIN-SUFFIX,xiaomisa.net,DIRECT",
    "DOMAIN-SUFFIX,xiaomisa.org,DIRECT",
    "DOMAIN-SUFFIX,xiaomiwear.com,DIRECT",
    "DOMAIN-SUFFIX,migames.com,DIRECT",
    "DOMAIN-SUFFIX,wali.com,DIRECT",
    "DOMAIN-SUFFIX,airstarfinance.net,DIRECT",
    "DOMAIN-SUFFIX,mipay.com,DIRECT",
    "DOMAIN-SUFFIX,duokan.com,DIRECT",
    "DOMAIN-SUFFIX,duokanbox.com,DIRECT",
    "DOMAIN-SUFFIX,xiaomiyoupin.com,DIRECT",
    "DOMAIN-SUFFIX,youpin.cn,DIRECT",
    "DOMAIN-SUFFIX,youpin.com.cn,DIRECT",
    "DOMAIN-SUFFIX,zmifi.com,DIRECT",
    "DOMAIN-SUFFIX,miaibox.com,DIRECT",
    "DOMAIN-SUFFIX,xiaoaiassist.com,DIRECT",
    "DOMAIN-SUFFIX,xiaomimimo.com,DIRECT",
    "DOMAIN-SUFFIX,miot-spec.org,DIRECT",
    "DOMAIN-SUFFIX,mi-home.com,DIRECT",
    // 小米与系统组件包名
    "PROCESS-NAME,com.android.updater,DIRECT",
    "PROCESS-NAME,com.android.providers.downloads,DIRECT",
    "PROCESS-NAME,com.xiaomi.finddevice,DIRECT",
    "PROCESS-NAME,com.xiaomi.account,DIRECT",
    "PROCESS-NAME,com.miui.cloudservice,DIRECT",
    "PROCESS-NAME,com.miui.cloudbackup,DIRECT",
    "PROCESS-NAME,com.mipay.wallet,DIRECT",
    "PROCESS-NAME,com.miui.tsmclient,DIRECT",
    "PROCESS-NAME,com.mi.health,DIRECT",
    "PROCESS-NAME,com.xiaomi.miplay_client,DIRECT",
    "PROCESS-NAME,com.xiaomi.mi_connect_service,DIRECT",
    "PROCESS-NAME,com.xiaomi.mircs,DIRECT",
    "PROCESS-NAME,com.miui.carlink,DIRECT",
    "PROCESS-NAME,com.miui.miuishare,DIRECT",
    "PROCESS-NAME,com.miui.gallery,DIRECT",
    "PROCESS-NAME,com.xiaomi.smarthome,DIRECT",
    "PROCESS-NAME,com.miui.voiceassist,DIRECT",
    "PROCESS-NAME,com.xiaomi.xmsf,DIRECT",
    "PROCESS-NAME,com.miui.analytics,DIRECT",
    "PROCESS-NAME,com.xiaomi.vipaccount,DIRECT",
    "PROCESS-NAME,com.android.fileexplorer,DIRECT",
    "PROCESS-NAME,com.android.thememanager,DIRECT",
    "PROCESS-NAME,com.miui.player,DIRECT",
    "PROCESS-NAME,com.miui.video,DIRECT",
    "PROCESS-NAME,com.xiaomi.gamecenter,DIRECT",
    "PROCESS-NAME,com.xiaomi.market,DIRECT",
    "PROCESS-NAME,com.miui.huanji,DIRECT",
    "PROCESS-NAME,com.miui.securitycenter,DIRECT",
    "PROCESS-NAME,com.miui.securityadd,DIRECT",
    "PROCESS-NAME,com.miui.guardprovider,DIRECT",
    "PROCESS-NAME,com.miui.powerkeeper,DIRECT",
    "PROCESS-NAME,com.miui.daemon,DIRECT",
    "PROCESS-NAME,com.miui.packageinstaller,DIRECT",
    "PROCESS-NAME,com.xiaomi.misettings,DIRECT",
    "PROCESS-NAME,com.miui.weather2,DIRECT",
    "PROCESS-NAME,com.miui.notes,DIRECT",
    "PROCESS-NAME,com.miui.micloudsync,DIRECT",
    "PROCESS-NAME,com.xiaomi.simactivate.service,DIRECT",
    "PROCESS-NAME,com.xiaomi.metoknlp,DIRECT",
    "PROCESS-NAME,com.miui.hybrid,DIRECT",
    "PROCESS-NAME,com.miui.systemAdSolution,DIRECT",
    "PROCESS-NAME,com.xiaomi.discover,DIRECT",

    // 微信与 QQ：同样排在广告拦截之前
    "DOMAIN-SUFFIX,qq.com,DIRECT",
    "DOMAIN-SUFFIX,qq.com.cn,DIRECT",
    "DOMAIN-SUFFIX,qq.cn.com,DIRECT",
    "DOMAIN-SUFFIX,qqmail.com,DIRECT",
    "DOMAIN-SUFFIX,foxmail.com,DIRECT",
    "DOMAIN-SUFFIX,imqq.com,DIRECT",
    "DOMAIN-SUFFIX,idqqimg.com,DIRECT",
    "DOMAIN-SUFFIX,qzone.com,DIRECT",
    "DOMAIN-SUFFIX,gtimg.cn,DIRECT",
    "DOMAIN-SUFFIX,gtimg.com,DIRECT",
    "DOMAIN-SUFFIX,gtimg.com.cn,DIRECT",
    "DOMAIN-SUFFIX,qpic.cn,DIRECT",
    "DOMAIN-SUFFIX,qlogo.cn,DIRECT",
    "DOMAIN-SUFFIX,wechat.com,DIRECT",
    "DOMAIN-SUFFIX,weixin.com,DIRECT",
    "DOMAIN-SUFFIX,servicewechat.com,DIRECT",
    "DOMAIN-SUFFIX,wxgateway.com,DIRECT",
    "DOMAIN-SUFFIX,wxlivecdn.com,DIRECT",
    "DOMAIN-SUFFIX,wxcloudrun.com,DIRECT",
    "DOMAIN-SUFFIX,weixinbridge.com,DIRECT",
    "DOMAIN-SUFFIX,wechatpay.cn,DIRECT",
    "DOMAIN-SUFFIX,tenpay.com,DIRECT",
    "DOMAIN-SUFFIX,mmbizurl.cn,DIRECT",
    "DOMAIN-SUFFIX,wxaurl.cn,DIRECT",
    "DOMAIN-SUFFIX,wxmpurl.cn,DIRECT",
    "DOMAIN-SUFFIX,url.cn,DIRECT",
    "DOMAIN-SUFFIX,weiyun.com,DIRECT",
    "DOMAIN-SUFFIX,myapp.com,DIRECT",
    "DOMAIN-SUFFIX,tencent.com,DIRECT",
    "DOMAIN-SUFFIX,tencent.cn,DIRECT",
    "DOMAIN-SUFFIX,tencent.com.cn,DIRECT",
    "DOMAIN-SUFFIX,tencent.net,DIRECT",
    "DOMAIN-SUFFIX,qlivecdn.com,DIRECT",
    "PROCESS-NAME,com.tencent.mm,DIRECT",
    "PROCESS-NAME,com.tencent.mobileqq,DIRECT",
    "PROCESS-NAME,com.tencent.tim,DIRECT",
    "PROCESS-NAME,com.tencent.qqlite,DIRECT",

    "RULE-SET,reject_domain,广告拦截",

    // ==========================================
    // --- 显式域名优先匹配 (防安卓 TUN 抓取进程名失效) ---
    // ==========================================

    // Apple 全家桶直连
    "DOMAIN-SUFFIX,apple.com,DIRECT",
    "DOMAIN-SUFFIX,apple.com.cn,DIRECT",
    "DOMAIN-SUFFIX,icloud.com,DIRECT",
    "DOMAIN-SUFFIX,icloud.com.cn,DIRECT",
    "DOMAIN-SUFFIX,mzstatic.com,DIRECT",
    "DOMAIN-SUFFIX,aaplimg.com,DIRECT",
    "DOMAIN-SUFFIX,cdn-apple.com,DIRECT",
    "DOMAIN-SUFFIX,apple-cloudkit.com,DIRECT",
    "DOMAIN-SUFFIX,apple-mapkit.com,DIRECT",
    "DOMAIN-SUFFIX,itunes.com,DIRECT",
    "DOMAIN-SUFFIX,me.com,DIRECT",
    "DOMAIN-SUFFIX,mac.com,DIRECT",
    
    // 手机银行与金融支付防风控
    "DOMAIN-SUFFIX,cmbchina.com,DIRECT",
    "DOMAIN-SUFFIX,icbc.com.cn,DIRECT",
    "DOMAIN-SUFFIX,ccb.com,DIRECT",
    "DOMAIN-SUFFIX,boc.cn,DIRECT",
    "DOMAIN-SUFFIX,abchina.com,DIRECT",
    "DOMAIN-SUFFIX,psbc.com,DIRECT",
    "DOMAIN-SUFFIX,bankcomm.com,DIRECT",
    "DOMAIN-SUFFIX,pingan.com.cn,DIRECT",
    "DOMAIN-SUFFIX,unionpay.com,DIRECT",
    "DOMAIN-SUFFIX,95516.com,DIRECT",


    // 测速、玩机与交易平台
    "DOMAIN-SUFFIX,speedtest.net,DIRECT",
    "DOMAIN-SUFFIX,speedtest.cn,DIRECT",
    "DOMAIN-SUFFIX,coolapk.com,DIRECT",
    "DOMAIN-SUFFIX,coolapkmarket.com,DIRECT",
    "DOMAIN-SUFFIX,afdian.net,DIRECT",
    "DOMAIN-SUFFIX,paijitang.com,DIRECT",

    // 腾讯系与阿里系
    "DOMAIN-SUFFIX,alipay.com,DIRECT",
    "DOMAIN-SUFFIX,taobao.com,DIRECT",
    "DOMAIN-SUFFIX,tmall.com,DIRECT",
    "DOMAIN-SUFFIX,alicdn.com,DIRECT",

    // 国内高频电商、音视频、社交与工具
    "DOMAIN-SUFFIX,jd.com,DIRECT",
    "DOMAIN-SUFFIX,360buyimg.com,DIRECT",
    "DOMAIN-SUFFIX,pinduoduo.com,DIRECT",
    "DOMAIN-SUFFIX,yangkeduo.com,DIRECT",
    "DOMAIN-SUFFIX,sf-express.com,DIRECT",
    "DOMAIN-SUFFIX,cainiao.com,DIRECT",
    "DOMAIN-SUFFIX,douyin.com,DIRECT",
    "DOMAIN-SUFFIX,douyincdn.com,DIRECT",
    "DOMAIN-SUFFIX,iesdouyin.com,DIRECT",
    "DOMAIN-SUFFIX,snssdk.com,DIRECT",
    "DOMAIN-SUFFIX,toutiao.com,DIRECT",
    "DOMAIN-SUFFIX,kuaishou.com,DIRECT",
    "DOMAIN-SUFFIX,yximgs.com,DIRECT",
    "DOMAIN-SUFFIX,xiaohongshu.com,DIRECT",
    "DOMAIN-SUFFIX,xhscdn.com,DIRECT",
    "DOMAIN-SUFFIX,bilibili.com,DIRECT",
    "DOMAIN-SUFFIX,bilivideo.com,DIRECT",
    "DOMAIN-SUFFIX,hdslb.com,DIRECT",
    "DOMAIN-SUFFIX,biliapi.net,DIRECT",
    "DOMAIN-SUFFIX,iqiyi.com,DIRECT",
    "DOMAIN-SUFFIX,youku.com,DIRECT",
    "DOMAIN-SUFFIX,mgtv.com,DIRECT",
    "DOMAIN-SUFFIX,163.com,DIRECT",
    "DOMAIN-SUFFIX,music.126.net,DIRECT",
    "DOMAIN-SUFFIX,amap.com,DIRECT",
    "DOMAIN-SUFFIX,autonavi.com,DIRECT",
    "DOMAIN-SUFFIX,baidu.com,DIRECT",
    "DOMAIN-SUFFIX,bdstatic.com,DIRECT",
    "DOMAIN-SUFFIX,meituan.com,DIRECT",
    "DOMAIN-SUFFIX,dianping.com,DIRECT",
    "DOMAIN-SUFFIX,ele.me,DIRECT",
    "DOMAIN-SUFFIX,didiglobal.com,DIRECT",
    "DOMAIN-SUFFIX,xiaojukeji.com,DIRECT",
    "DOMAIN-SUFFIX,zhihu.com,DIRECT",
    "DOMAIN-SUFFIX,zhimg.com,DIRECT",
    "DOMAIN-SUFFIX,douban.com,DIRECT",
    "DOMAIN-SUFFIX,weibo.com,DIRECT",
    "DOMAIN-SUFFIX,weibocdn.com,DIRECT",
    "DOMAIN-SUFFIX,xianyu.com,DIRECT",
    "DOMAIN-SUFFIX,quark.cn,DIRECT",
    "DOMAIN-SUFFIX,zhuanzhuan.com,DIRECT",
    "DOMAIN-SUFFIX,dji.com,DIRECT",
    "DOMAIN-SUFFIX,dji.net,DIRECT",
    "DOMAIN-SUFFIX,500px.com.cn,DIRECT",
    "DOMAIN-SUFFIX,12306.cn,DIRECT",
    "DOMAIN-SUFFIX,ctrip.com,DIRECT",
    "DOMAIN-SUFFIX,qunar.com,DIRECT",
    "DOMAIN-SUFFIX,umetrip.com,DIRECT",
    "DOMAIN-SUFFIX,csair.com,DIRECT",
    "DOMAIN-SUFFIX,ch.com,DIRECT",
    "DOMAIN-SUFFIX,wps.cn,DIRECT",
    "DOMAIN-SUFFIX,kdocs.cn,DIRECT",
    "DOMAIN-SUFFIX,dingtalk.com,DIRECT",
    "DOMAIN-SUFFIX,feishu.cn,DIRECT",
    "DOMAIN-SUFFIX,larksuite.com,DIRECT",
    "DOMAIN-SUFFIX,aliyun.com,DIRECT",
    "DOMAIN-SUFFIX,aliyuncs.com,DIRECT",
    "DOMAIN-SUFFIX,myqcloud.com,DIRECT",
    "DOMAIN-SUFFIX,volces.com,DIRECT",
    "DOMAIN-SUFFIX,byteimg.com,DIRECT",
    "DOMAIN-SUFFIX,huawei.com,DIRECT",
    "DOMAIN-SUFFIX,hicloud.com,DIRECT",
    "DOMAIN-SUFFIX,oppo.com,DIRECT",
    "DOMAIN-SUFFIX,vivo.com,DIRECT",

    // ==========================================
    // --- 进程名直连双保险兜底 (小写严格匹配) ---
    // ==========================================

    // 测速、玩机与系统工具
    "PROCESS-NAME,com.huawei.hwtestspeed,DIRECT",
    "PROCESS-NAME,org.zwanoo.android.speedtest,DIRECT",
    "PROCESS-NAME,com.caict.speedtest,DIRECT",
    "PROCESS-NAME,com.taier.telecom,DIRECT",
    "PROCESS-NAME,com.topjohnwu.magisk,DIRECT",
    "PROCESS-NAME,bin.mt.plus,DIRECT",
    "PROCESS-NAME,moe.shizuku.privileged.api,DIRECT",
    "PROCESS-NAME,com.omarea.vtools,DIRECT",
    "PROCESS-NAME,me.piebridge.brevent,DIRECT",
    "PROCESS-NAME,com.coolapk.market,DIRECT",
    "PROCESS-NAME,com.afdian.app,DIRECT",
    "PROCESS-NAME,com.paijitang.app,DIRECT",
    "PROCESS-NAME,com.digibites.accubattery,DIRECT",
    
    // Apple Music 与媒体设备同步
    "PROCESS-NAME,com.apple.android.music,DIRECT",
    "PROCESS-NAME,com.flowmix.app,DIRECT",
    "PROCESS-NAME,cn.flowmix.app,DIRECT",

    // 国内游戏直连
    "PROCESS-NAME,com.netease.sky,DIRECT",
    "PROCESS-NAME,com.tencent.klbq,DIRECT",
    "PROCESS-NAME,com.yingjiao.mrfz,DIRECT",
    
    // 工具/摄影类直连
    "PROCESS-NAME,com.baidu.netdisk,DIRECT",
    "PROCESS-NAME,com.alicloud.databox,DIRECT",
    "PROCESS-NAME,com.netease.gl,DIRECT",
    "PROCESS-NAME,com.oray.sunlogin,DIRECT",
    "PROCESS-NAME,com.dji.mimo,DIRECT",
    "PROCESS-NAME,com.dji.ronin,DIRECT",
    "PROCESS-NAME,com.dji.store,DIRECT",
    "PROCESS-NAME,com.mt.mtxx.mtxx,DIRECT",
    "PROCESS-NAME,com.xt.retouch,DIRECT",
    "PROCESS-NAME,com.ovital.ovitalmap,DIRECT",

    // 其它日常应用包名直连
    "PROCESS-NAME,com.eg.android.alipaygphone,DIRECT",
    "PROCESS-NAME,com.taobao.taobao,DIRECT",
    "PROCESS-NAME,com.jingdong.app.mall,DIRECT",
    "PROCESS-NAME,com.xunmeng.pinduoduo,DIRECT",
    "PROCESS-NAME,com.ss.android.ugc.aweme,DIRECT",
    "PROCESS-NAME,com.smile.gifmaker,DIRECT",
    "PROCESS-NAME,com.xingin.xhs,DIRECT",
    "PROCESS-NAME,tv.danmaku.bili,DIRECT",
    "PROCESS-NAME,com.netease.cloudmusic,DIRECT",
    "PROCESS-NAME,com.tencent.qqmusic,DIRECT",
    "PROCESS-NAME,com.autonavi.minimap,DIRECT",
    "PROCESS-NAME,com.baidu.baidumap,DIRECT",
    "PROCESS-NAME,com.sankuai.meituan,DIRECT",
    "PROCESS-NAME,me.ele,DIRECT",
    "PROCESS-NAME,com.sdu.didi.psnger,DIRECT",
    "PROCESS-NAME,com.zhihu.android,DIRECT",
    "PROCESS-NAME,com.douban.frodo,DIRECT",
    "PROCESS-NAME,com.sina.weibo,DIRECT",
    "PROCESS-NAME,com.baidu.tieba,DIRECT",
    "PROCESS-NAME,com.sf.activity,DIRECT",
    "PROCESS-NAME,com.cainiao.wireless,DIRECT",
    "PROCESS-NAME,com.mobileticket,DIRECT",
    "PROCESS-NAME,ctrip.android.view,DIRECT",
    "PROCESS-NAME,com.umetrip.android.ms.activity,DIRECT",
    "PROCESS-NAME,cn.wps.moffice_eng,DIRECT",
    "PROCESS-NAME,com.alibaba.android.rimet,DIRECT",
    "PROCESS-NAME,com.ss.android.lark,DIRECT",
    "PROCESS-NAME,com.tencent.wemeet.app,DIRECT",
    "PROCESS-NAME,com.hpbr.bosszhipin,DIRECT",

    // 规则集兜底与最终分流出口
    "RULE-SET,cn_domain,DIRECT",
    "RULE-SET,cn_ip,DIRECT,no-resolve",
    
    // (已删除全局 UDP 443 REJECT 规则，解除外网 QUIC/HTTP3 封锁)

    "MATCH,日本手动",
    // 节点不支持 UDP 时会继续向下匹配，这里拦住，避免漏成直连
    "NETWORK,udp,REJECT",
  ];

  // 进程规则依赖进程查找
  config["find-process-mode"] = "always";

  // 5. 域名嗅探：修复了黑名单，精准保护小米全生态与局域网协议
  config.sniffer = {
    enable: true,
    "force-dns-mapping": true,
    "parse-pure-ip": true,
    sniff: {
      HTTP: { ports: [80, "8080-8880"], "override-destination": true },
      TLS: { ports: [443, 8443] },
      QUIC: { ports: [443, 8443] },
    },
    // 白名单防误杀：苹果推送、局域网直连、小米全系 IoT 域名
    "skip-domain": ["+.push.apple.com", "+.local", "+.lan", "+.mi.com", "+.xiaomi.com", "+.miui.com", "+.mi-home.com", "+.xiaomi.net"],
  };

  // 6. 严密隔离的 DNS 配置
  config.mode = "rule";
  config.dns = {
    enable: true,
    ipv6: true,
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",
    // 局域网及游戏联机 STUN/检测 域名不走 fake-ip
    "fake-ip-filter": [
      "+.lan", "+.local", "localhost.ptlogin2.qq.com", "+.srv.nintendo.net",
      "+.stun.playstation.net", "xbox.*.microsoft.com", "+.xboxlive.com",
      "+.msftconnecttest.com", "+.msftncsi.com"
    ],
    "default-nameserver": ["223.5.5.5", "119.29.29.29"],
    "proxy-server-nameserver": ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query"],
    "direct-nameserver": ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query", "223.5.5.5", "119.29.29.29"],
    "direct-nameserver-follow-policy": false,
    nameserver: ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query"],
    // 强制基于规则集的解析锁定国内 DNS
    "nameserver-policy": {
      "rule-set:cn_domain,private_domain": ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query", "223.5.5.5", "119.29.29.29"],
    },
    fallback: ["https://1.1.1.1/dns-query#日本手动", "https://8.8.8.8/dns-query#日本手动"],
    "fallback-filter": { geoip: true, "geoip-code": "CN", ipcidr: ["240.0.0.0/4"] },
  };

  return config;
}
