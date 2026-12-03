# FlClash Japan-Node Routing Script

[中文](README.md)

An override script for FlClash (Mihomo / Clash Meta core), aimed mainly at Android and Xiaomi phones.

Proxied traffic uses Japan nodes only. Xiaomi, WeChat, QQ and common mainland China apps connect directly.

## Features

- Selects Japan nodes by name and rejects connections if none are found
- Places Xiaomi, WeChat and QQ rules ahead of ad blocking
- Direct rules by both domain and Android package name
- No global QUIC (UDP 443) block
- Rejects UDP when the node does not support it, instead of falling back to a direct connection
- Includes DNS and domain sniffing settings

## Usage

1. Import a subscription into FlClash
2. Create an override script and paste in the full contents of `FlClash脚本.js` (the menu location varies by version)
3. Enable the script for the profile
4. Turn off "Override DNS"
5. Check that `日本手动` is set to `日本自动`
6. Update the rule sets once a node is working

## Proxy groups

Group names are in Chinese.

| Name | Meaning | Purpose |
|---|---|---|
| 日本手动 | Japan Manual | Default outbound for non-direct traffic: auto, failover or a single node |
| 日本自动 | Japan Auto | Picks a node by latency |
| 日本故障转移 | Japan Failover | Switches in order when a node is unavailable |
| 广告拦截 | Ad Block | REJECT by default, set to DIRECT if something is blocked by mistake |

## Routing order

Rules are matched from top to bottom.

1. LAN and private addresses: direct
2. Xiaomi, WeChat and QQ: direct
3. Ad domains: reject
4. Common mainland services, Apple, selected apps and games: direct
5. Mainland domain and IP rule sets: direct
6. Everything else: `日本手动`
7. UDP that the node cannot carry: reject

**Do not remove** the final `NETWORK,udp,REJECT`, even though it comes after `MATCH`. When a node does not support UDP, the core keeps matching further down. Without this rule, that traffic goes direct.

## Notes

- The script replaces the profile's proxy groups, rules, DNS and sniffer settings
- Node names must contain "日本", "JP", "Japan", 🇯🇵 or a Japanese city name written in Chinese characters
- The script has no effect on subscriptions that only provide `proxy-providers` without a node list
- Xiaomi and Tencent ads and analytics also connect directly
- The system downloader connects directly, so downloads of overseas files through it may fail
- Overseas pages opened inside WeChat or QQ are routed direct by package name and will likely fail to load
- Rule sets are downloaded from GitHub through a Japan node
- Routing rules do not apply in global or direct mode

## Testing

Tested on a computer with Mihomo v1.19.15:

- Configuration check passed
- Xiaomi, WeChat and QQ domains matched DIRECT (DNS and sniffing disabled, mock rule sets)
- UDP through a node without UDP support was rejected

The routing tests were run before the carrier-specific entries were removed. The configuration check was run again afterwards.

Android package-name rules, real DNS resolution and real nodes were **not covered by these tests**. Check actual routing on the Connections page of your phone.

## Customization

- Direct app: add `"PROCESS-NAME,package.name,DIRECT",`
- Direct domain: add `"DOMAIN-SUFFIX,domain,DIRECT",`
- Place new rules before `MATCH`. To bypass ad blocking, place them before `RULE-SET,reject_domain`
- Other regions: edit `JP_REGEX` and the proxy group names

## Feedback

When opening an issue, include the phone model, OS version, FlClash version and a screenshot of the Connections page.

**Do not post subscription links, node details or full configuration files.**

## Credits

- [Mihomo](https://github.com/MetaCubeX/mihomo)
- [FlClash](https://github.com/chen08209/FlClash)
- Rule sets: [MetaCubeX/meta-rules-dat](https://github.com/MetaCubeX/meta-rules-dat)
- Xiaomi and Tencent domain reference: [v2fly/domain-list-community](https://github.com/v2fly/domain-list-community)

## Disclaimer

1. This project is only a routing rule script for Mihomo / FlClash, intended for learning network rule configuration and personal research
2. It does not provide proxy nodes, subscription links, circumvention software or any network service
3. Users must comply with the laws of their location. In mainland China this includes the Cybersecurity Law and the Interim Provisions on the Administration of International Networking of Computer Information Networks. Unauthorized channels must not be used for international networking
4. Any illegal use of this project is prohibited
5. The script is provided "as is", with no guarantee of availability, security or routing results
6. To the extent permitted by law, whoever uses, modifies or distributes this project bears the consequences of doing so
7. Do not use this project if you disagree with any of the above
