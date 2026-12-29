# Notiva dependency review

29 December 2026 · npm 11.21.3 · Node 26.14.0 · Expo 54.0.37 · React Native 0.81.5

Compared the original lockfiles with the tested working tree using npm audit including development dependencies. Each advisory row corresponds to an npm source and affected range. Multiple ranges may refer to one GitHub advisory. Open means npm still reports the range for at least one copy. Cleared means absent from the final audit. Package counts include inherited findings and vary with npm metadata. Production dependency resolution includes tooling, so mobile reachability requires separate assessment. Exposure assessments are static and conditional. Version targets refer to the observed advisories, pending upstream support and regression testing.

## Frontend

Direct dependencies flagged through their own or inherited findings at baseline

`@expo/vector-icons` (open), `@react-native-community/datetimepicker` (open), `@react-navigation/bottom-tabs` (open), `@react-navigation/elements` (open), `@react-navigation/native` (open), `eslint` (cleared), `eslint-config-expo` (open), `expo` (open), `expo-clipboard` (open), `expo-constants` (open), `expo-dev-client` (open), `expo-file-system` (open), `expo-font` (open), `expo-haptics` (open), `expo-image` (open), `expo-linking` (open), `expo-module-scripts` (open), `expo-network` (open), `expo-notifications` (open), `expo-router` (open), `expo-secure-store` (open), `expo-splash-screen` (open), `expo-status-bar` (open), `expo-symbols` (open), `expo-system-ui` (open), `expo-web-browser` (open), `react-native` (open), `react-native-gesture-handler` (open), `react-native-reanimated` (open), `react-native-safe-area-context` (open), `react-native-screens` (open), `react-native-svg` (open), `react-native-svg-transformer` (open), `react-native-worklets` (open)

### @xmldom/xmldom

Transitive · 0.8.13, 0.9.10 → 0.8.15, 0.9.12

Expo plist parsing at build time. Restrict imported project metadata.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [xmldom: XML fragment injection via invalid EntityReference.nodeName during requireWellFormed serialization](https://github.com/advisories/GHSA-6gmq-8vp8-gcm6) | moderate | `>=0.9.0 <=0.9.11` | Cleared |
| [xmldom: XML fragment injection via invalid EntityReference.nodeName during requireWellFormed serialization](https://github.com/advisories/GHSA-6gmq-8vp8-gcm6) | moderate | `>=0.7.0 <=0.8.14` | Cleared |
| [xmldom: HTML raw-text closing-tag case mismatch causes output amplification](https://github.com/advisories/GHSA-6mj3-qw4j-hgrw) | high | `>=0.9.0-beta.1 <=0.9.11` | Cleared |
| [xmldom PI grammar regex ReDoS: quadratic backtracking on unterminated processing instructions](https://github.com/advisories/GHSA-g53g-w8rj-fmg7) | high | `>=0.9.0-beta.9 <=0.9.10` | Cleared |
| [xmldom: Element name injection via createElement() bypasses requireWellFormed](https://github.com/advisories/GHSA-w2rr-34g9-rvrj) | high | `>=0.7.0 <=0.8.13` | Cleared |
| [xmldom: Element name injection via createElement() bypasses requireWellFormed](https://github.com/advisories/GHSA-w2rr-34g9-rvrj) | high | `>=0.9.0 <=0.9.10` | Cleared |
| [xmldom: Attribute name injection via setAttribute() bypasses requireWellFormed](https://github.com/advisories/GHSA-4w3w-2rp5-g8jm) | high | `>=0.7.0 <=0.8.13` | Cleared |
| [xmldom: Attribute name injection via setAttribute() bypasses requireWellFormed](https://github.com/advisories/GHSA-4w3w-2rp5-g8jm) | high | `>=0.9.0 <=0.9.10` | Cleared |
| [xmldom: Processing Instruction Target Injection Bypasses requireWellFormed](https://github.com/advisories/GHSA-c7q8-3ch8-vqpv) | high | `>=0.9.0 <=0.9.11` | Cleared |
| [xmldom: Processing Instruction Target Injection Bypasses requireWellFormed](https://github.com/advisories/GHSA-c7q8-3ch8-vqpv) | high | `>=0.7.0 <=0.8.14` | Cleared |
| [xmldom: DocType `name` Injection Bypasses requireWellFormed](https://github.com/advisories/GHSA-27p8-2357-5qqv) | high | `>=0.9.0 <=0.9.11` | Cleared |
| [xmldom: DocType `name` Injection Bypasses requireWellFormed](https://github.com/advisories/GHSA-27p8-2357-5qqv) | high | `>=0.7.0 <=0.8.14` | Cleared |
| [xmldom: Creation-time XML Name/QName validation is bypassable via an embedded line terminator, allowing injection on the default serialization path](https://github.com/advisories/GHSA-3px3-54cx-rmw9) | high | `>=0.9.0 <=0.9.11` | Cleared |
| [xmldom: requireWellFormed DocType publicId/systemId validation is bypassable via an embedded line terminator](https://github.com/advisories/GHSA-vr34-hp96-76pp) | high | `>=0.9.10 <=0.9.11` | Cleared |
| [xmldom: Parser silently accepts a not-well-formed end tag whose name is followed by a line break and trailing content](https://github.com/advisories/GHSA-6h8r-xr42-gp59) | moderate | `>=0.9.0 <=0.9.11` | Cleared |
| [xmldom: Parser silently accepts a not-well-formed end tag whose name is followed by a line break and trailing content](https://github.com/advisories/GHSA-6h8r-xr42-gp59) | moderate | `>=0.7.0 <=0.8.14` | Cleared |
| [xmldom: Quadratic-time attribute deduplication](https://github.com/advisories/GHSA-8344-3jmq-59r6) | high | `>=0.9.0 <=0.9.11` | Cleared |
| [xmldom: Quadratic-time attribute deduplication](https://github.com/advisories/GHSA-8344-3jmq-59r6) | high | `>=0.7.0 <=0.8.14` | Cleared |
| [xmldom: End-tag Whitespace-Trim Regex ReDoS — quadratic backtracking in the 0.8.x end-tag parser](https://github.com/advisories/GHSA-x4fp-j954-r2f4) | high | `>=0.7.0 <=0.8.14` | Cleared |
| [xmldom: Quadratic-memory consumption](https://github.com/advisories/GHSA-965w-775f-mr7g) | high | `>=0.9.0 <=0.9.11` | Cleared |
| [xmldom: Quadratic-memory consumption](https://github.com/advisories/GHSA-965w-775f-mr7g) | high | `>=0.7.0 <=0.8.14` | Cleared |
| [xmldom: Quadratic-time parsing via the malformed-input recovery path — `parseElementStartPart` re-scan and `normalize()` adjacent-text merge](https://github.com/advisories/GHSA-93r5-fhx6-vmg9) | high | `>=0.9.0 <=0.9.11` | Cleared |
| [xmldom: Quadratic-time parsing via the malformed-input recovery path — `parseElementStartPart` re-scan and `normalize()` adjacent-text merge](https://github.com/advisories/GHSA-93r5-fhx6-vmg9) | high | `>=0.7.0 <=0.8.14` | Cleared |

### brace-expansion

Transitive · 1.1.15, 2.1.4, 5.0.6 → 1.1.22, 2.1.8, 5.1.6

Glob patterns in tooling. Backend use is nodemon development only. Keep patterns trusted.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [brace-expansion: DoS via exponential-time expansion of consecutive non-expanding {} groups](https://github.com/advisories/GHSA-3jxr-9vmj-r5cp) | high | `<1.1.16` | Cleared |
| [brace-expansion: DoS via exponential-time expansion of consecutive non-expanding {} groups](https://github.com/advisories/GHSA-3jxr-9vmj-r5cp) | high | `>=3.0.0 <5.0.7` | Cleared |
| [brace-expansion: DoS via unbounded expansion length causing an out-of-memory process crash](https://github.com/advisories/GHSA-mh99-v99m-4gvg) | high | `<1.1.17` | Cleared |
| [brace-expansion: DoS via unbounded expansion length causing an out-of-memory process crash](https://github.com/advisories/GHSA-mh99-v99m-4gvg) | high | `>=4.0.0 <5.0.8` | Cleared |
| [brace-expansion: DoS via unbounded intermediate arrays, bypassing the CVE-2026-14257 mitigation](https://github.com/advisories/GHSA-rgw5-rvv9-x895) | high | `>=4.0.0 <5.0.9` | Cleared |
| [brace-expansion: DoS via unbounded intermediate arrays, bypassing the CVE-2026-14257 mitigation](https://github.com/advisories/GHSA-rgw5-rvv9-x895) | high | `<1.1.18` | Cleared |
| [brace-expansion: Quadratic-time expansion of the `{a},b}` rewrite causes CPU denial of service](https://github.com/advisories/GHSA-q2hr-2g5m-vwhr) | moderate | `<1.1.21` | Cleared |
| [brace-expansion: Quadratic-time expansion of the `{a},b}` rewrite causes CPU denial of service](https://github.com/advisories/GHSA-q2hr-2g5m-vwhr) | moderate | `>=2.0.0 <2.1.7` | Cleared |
| [brace-expansion: Quadratic-time expansion of the `{a},b}` rewrite causes CPU denial of service](https://github.com/advisories/GHSA-q2hr-2g5m-vwhr) | moderate | `>=4.0.0 <5.0.12` | Cleared |
| [brace-expansion: DoS via uncontrolled recursion on nested brace groups causing stack exhaustion](https://github.com/advisories/GHSA-qhr7-859c-m2p7) | high | `<1.1.20` | Cleared |
| [brace-expansion: DoS via uncontrolled recursion on nested brace groups causing stack exhaustion](https://github.com/advisories/GHSA-qhr7-859c-m2p7) | high | `>=2.0.0 <2.1.6` | Cleared |
| [brace-expansion: DoS via uncontrolled recursion on nested brace groups causing stack exhaustion](https://github.com/advisories/GHSA-qhr7-859c-m2p7) | high | `>=4.0.0 <5.0.11` | Cleared |
| [brace-expansion: DoS via uncontrolled recursion in parseCommaParts causing stack exhaustion](https://github.com/advisories/GHSA-6j4f-fj2g-mc7p) | high | `<1.1.19` | Cleared |
| [brace-expansion: DoS via uncontrolled recursion in parseCommaParts causing stack exhaustion](https://github.com/advisories/GHSA-6j4f-fj2g-mc7p) | high | `>=2.0.0 <2.1.5` | Cleared |
| [brace-expansion: DoS via uncontrolled recursion in parseCommaParts causing stack exhaustion](https://github.com/advisories/GHSA-6j4f-fj2g-mc7p) | high | `>=4.0.0 <5.0.10` | Cleared |

### compression

Transitive · 1.8.1 → 1.8.2

Expo development server HTTP compression. Restrict dev server network access.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [compression vulnerable to Denial of Service via memory leak on premature response close](https://github.com/advisories/GHSA-vc2v-76pw-4v95) | high | `<1.8.2` | Cleared |

### cross-spawn

Transitive · 7.0.6 → 7.1.2

Windows CLI subprocess handling during development and builds. No mobile process spawning identified.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [cross-spawn: Command injection on Windows when spawning batch files](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) | critical | `>=7.0.0 <7.1.0` | Cleared |
| [cross-spawn: Argument injection on Windows via backslashes before a double quote](https://github.com/advisories/GHSA-m6qr-m48x-3xhh) | high | `>=7.0.4 <7.1.0` | Cleared |
| [cross-spawn: Command injection on Windows when the command is not a plain program name or path](https://github.com/advisories/GHSA-w3gc-668g-rf8f) | high | `>=7.0.0 <7.1.1` | Cleared |

### css-what

Transitive · 6.2.2 → 6.2.2

SVG selector parsing via SVGO. Use trusted assets. Needs compatible css-select/SVGO supporting 8.1+.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [css-what accepts and re-emits raw CSS structural delimiters in selectors (scope-escape / CSS injection in consumers)](https://github.com/advisories/GHSA-4x64-245j-54h4) | moderate | `>=3.0.0 <8.1.0` | Open |
| [css-what: Deeply nested selectors overflow the parser call stack](https://github.com/advisories/GHSA-2xp8-p559-r942) | moderate | `>=2.0.0 <8.1.0` | Open |
| [css-what: Serializing deeply nested selector ASTs exhausts the call stack](https://github.com/advisories/GHSA-9j36-46c5-8qff) | moderate | `>=3.0.0 <8.1.0` | Open |

### decode-uri-component

Transitive · 0.2.2 → 0.2.2

React Navigation core uses query-string in getStateFromPath. The installed Expo Router fork uses URL.searchParams for incoming queries. No untrusted path to this decoder was confirmed in Notiva. Exercise custom-scheme links and any navigation fallback before release. Seek a query-string parent supporting a release above 0.5.0. Current range ^0.2.2 excludes it.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [decode-uri-component: Denial of service via exponential decoding of malformed percent-encoded input](https://github.com/advisories/GHSA-vcc3-ghjq-m6fr) | moderate | `<=0.4.2` | Open |
| [decode-uri-component vulnerable to denial of service via quadratic replacement of percent-encoded runs](https://github.com/advisories/GHSA-qr28-fpjm-wq7f) | high | `<=0.5.0` | Open |

### domutils

Transitive · 3.2.2 → 3.2.2

SVGO via css-select processes project assets. Avoid untrusted SVG. Needs a parent accepting a release above 4.0.2.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [domutils: Many nodes from deeply nested or wide documents cause excessive CPU use in removeSubsets()](https://github.com/advisories/GHSA-42h4-gpjh-8xhf) | high | `>=1.3.0 <=4.0.2` | Open |
| [domutils: Deeply nested documents make find() and findAll() take quadratic time](https://github.com/advisories/GHSA-qx47-vpjg-465w) | moderate | `>=3.1.0 <=4.0.2` | Open |
| [domutils: Deeply nested documents overflow the call stack during text extraction](https://github.com/advisories/GHSA-f3vc-4w2g-4762) | moderate | `>=1.1.0 <=4.0.2` | Open |
| [domutils: Deeply nested documents overflow the call stack in findOne(), existsOne() and getElementById()](https://github.com/advisories/GHSA-5pwf-qwq7-cwxj) | moderate | `>=1.0.0 <=4.0.2` | Open |
| [domutils: Comparing the positions of deeply nested nodes takes quadratic time](https://github.com/advisories/GHSA-pvqx-4ghw-x6gp) | moderate | `>=1.5.0 <=4.0.2` | Open |
| [domutils: Nested feed items multiply media objects in getFeed()](https://github.com/advisories/GHSA-67qx-9g9r-35qr) | high | `>=2.8.0 <=4.0.2` | Open |

### fast-uri

Transitive · 3.1.7 → 3.1.9

AJV schema handling in tooling. No direct application URI parsing identified.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [fast-uri vulnerable to inconsistent host case normalization via percent-encoded octets](https://github.com/advisories/GHSA-hrr3-gc8f-f4qj) | moderate | `>=3.0.0 <3.1.8` | Cleared |
| [fast-uri vulnerable to URI scheme spoofing via percent-encoded scheme decoding](https://github.com/advisories/GHSA-w74x-v6f9-j3xg) | moderate | `>=3.0.0 <3.1.9` | Cleared |
| [fast-uri vulnerable to improper path equivalence in relative reference normalization](https://github.com/advisories/GHSA-xhq7-xmqj-769h) | low | `>=3.0.0 <3.1.9` | Cleared |
| [fast-uri vulnerable to host confusion via unchecked WHATWG host canonicalization](https://github.com/advisories/GHSA-wjr9-j795-jxcr) | moderate | `>=3.1.3 <3.1.9` | Cleared |
| [fast-uri vulnerable to scheme injection via an unescaped first-segment colon in suffix references](https://github.com/advisories/GHSA-333x-w4r6-6crp) | low | `>=3.0.0 <3.1.9` | Cleared |

### glob

Transitive · 13.0.6, 7.2.3 → 13.0.7, 7.2.3

Expo CLI and config file discovery. Keep build patterns trusted. 13.0.7 is deprecated. Review parent support for a release above 14.0.5.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [Glob: AbortSignal cancellation bypass allows post-timeout filesystem traversal](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) | moderate | `>=9.0.0 <13.0.7` | Cleared |
| [Glob : `ignore` patterns lack the braceExpandMax limit applied to `pattern`](https://github.com/advisories/GHSA-qxr8-q827-836c) | moderate | `>=13.0.5 <=14.0.5` | Open |

### handlebars

Transitive · 4.7.9 → 4.7.10

ts-jest templates, test tooling. Use trusted templates.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [Handlebars: JavaScript Injection via AST Type Confusion in compile (bypass of CVE-2026-33937)](https://github.com/advisories/GHSA-8r5x-fm3f-whwj) | critical | `>=4.0.0 <=4.7.9` | Cleared |
| [Handlebars: JavaScript Injection via Own Property Check Bypass](https://github.com/advisories/GHSA-p8wg-vrv2-v86f) | critical | `>=3.0.0 <=4.7.9` | Cleared |
| [Handlebars: JavaScript Injection via Unsafe Inline Embedding of Precompiled Templates](https://github.com/advisories/GHSA-xw65-4hp5-5hc7) | moderate | `<=4.7.9` | Cleared |

### image-size

Transitive · 1.2.1 → 1.2.1

Metro examines asset headers. Restrict input images. Review upstream Metro support for a release above 2.0.2.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [image-size: JXL and HEIF parsers allow denial of service through infinite loops](https://github.com/advisories/GHSA-5p2g-fcmc-qvqq) | high | `>=1.2.0 <=2.0.2` | Open |
| [image-size: ICNS parser allows denial of service through an infinite loop](https://github.com/advisories/GHSA-w3rx-r6r6-pgpr) | high | `>=0.6.3 <=2.0.2` | Open |

### js-yaml

Transitive · 3.14.2, 4.2.0 → 3.15.3, 4.3.3

Lint and build configuration. No app YAML input identified.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [JS-YAML: Quadratic-complexity DoS in merge key handling via repeated aliases](https://github.com/advisories/GHSA-h67p-54hq-rp68) | moderate | `<3.15.0` | Cleared |
| [js-yaml: YAML merge-key chains can force quadratic CPU consumption](https://github.com/advisories/GHSA-52cp-r559-cp3m) | high | `>=4.0.0 <4.3.0` | Cleared |
| [js-yaml: YAML merge-key chains can force quadratic CPU consumption](https://github.com/advisories/GHSA-52cp-r559-cp3m) | high | `>=3.0.0 <3.15.0` | Cleared |
| [JS-YAML: Quadratic CPU consumption in !!omap resolution (3.x and 4.x) — CVE-2026-59870 fix not backported](https://github.com/advisories/GHSA-5p4m-2wfm-xmqj) | high | `>=3.0.0 <3.15.1` | Cleared |
| [JS-YAML: Quadratic CPU consumption in !!omap resolution (3.x and 4.x) — CVE-2026-59870 fix not backported](https://github.com/advisories/GHSA-5p4m-2wfm-xmqj) | high | `>=4.0.0 <4.3.1` | Cleared |
| [js-yaml: maxTotalMergeKeys does not limit CPU use for empty merge sources](https://github.com/advisories/GHSA-2883-xcg3-v3hh) | high | `>=3.0.0 <3.15.2` | Cleared |
| [js-yaml: maxTotalMergeKeys does not limit CPU use for empty merge sources](https://github.com/advisories/GHSA-2883-xcg3-v3hh) | high | `>=4.0.0 <4.3.2` | Cleared |

### minimatch

Transitive · 10.2.5, 3.1.5, 9.0.9 → 10.2.6, 3.1.5, 9.0.9

Expo build file matching or backend dev watcher. Keep patterns trusted. Review parent compatibility with 11.0.8+.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [minimatch has potential denial of service via globparts amplification](https://github.com/advisories/GHSA-g3hv-75wg-m249) | moderate | `>=7.0.0 <11.0.1` | Open |
| [minimatch: minimatch.escape() output matches more or less than the literal input](https://github.com/advisories/GHSA-c859-jr93-m5j4) | moderate | `>=7.4.0 <=11.0.7` | Open |

### nanoid

Transitive · 3.3.15 → 3.3.20

Navigation uses generated IDs at runtime. No externally selected generator length identified.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [nanoid: non-secure generators can loop indefinitely with negative size](https://github.com/advisories/GHSA-28wg-ghj8-5hjv) | high | `<3.3.16` | Cleared |
| [nanoid: custom generators can loop indefinitely when size is zero](https://github.com/advisories/GHSA-2v37-7h3g-55p8) | high | `<3.3.18` | Cleared |

### node-forge

Transitive · 1.4.0 → 1.6.0

Expo CLI certificate and signing tools. No Notiva mobile certificate processing identified.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [Forge: ASN.1 OID first arc truncation in asn1.oidToDer](https://github.com/advisories/GHSA-4642-5mcj-2rqw) | low | `<=1.4.0` | Cleared |
| [Forge: Prototype Pollution in forge.http cookie handling via a malicious Set-Cookie](https://github.com/advisories/GHSA-6wvx-3r32-xmcg) | moderate | `<=1.4.0` | Cleared |
| [Forge: TLS client crash when the server sends no certificate](https://github.com/advisories/GHSA-525v-9gp9-w22h) | moderate | `<=1.4.0` | Cleared |
| [Forge: Regular expression denial of service in PEM decoding (pem.decode)](https://github.com/advisories/GHSA-7wch-p9px-956x) | high | `<=1.4.0` | Cleared |
| [Forge: Denial of Service via infinite loop in BigInteger.modInverse() with negative input (incomplete fix of CVE-2026-33891)](https://github.com/advisories/GHSA-h6cr-wjv9-3cpp) | low | `<=1.4.0` | Cleared |
| [Forge: verifyCertificateChain() removes trusted CA certificates with the same subject from the CA store](https://github.com/advisories/GHSA-4487-j8r4-4g2f) | low | `<=1.4.0` | Cleared |
| [Forge: AES-GCM authentication bypass via unvalidated tagLength option](https://github.com/advisories/GHSA-5cwg-6vw7-rj6p) | moderate | `<=1.4.0` | Cleared |
| [Forge: PKCS#12 MAC forgery and constant-key PBE via zero iteration count](https://github.com/advisories/GHSA-jc66-7q78-782g) | high | `<=1.4.0` | Cleared |
| [Forge: Denial of service in TLS record processing via a record interleaved with a fragmented handshake message](https://github.com/advisories/GHSA-8hrf-8g6f-7xwp) | high | `<=1.4.0` | Cleared |
| [Forge: Denial of service in TLS record processing via call stack exhaustion](https://github.com/advisories/GHSA-hqq3-7jhf-c5jx) | high | `<=1.4.0` | Cleared |
| [Forge: X.509 basicConstraints bypass in verifyCertificateChain() via deprecated extension OIDs 2.5.29.10 and 2.5.29.13](https://github.com/advisories/GHSA-5x38-2vff-x55p) | high | `<=1.4.0` | Cleared |
| [Forge: Certificate signature verified with the issuer's RSA signature scheme](https://github.com/advisories/GHSA-9wg5-mj3p-v49q) | low | `<=1.4.0` | Cleared |
| [Forge: Incomplete PKCS#7 padding validation in AES/DES CBC and ECB decryption](https://github.com/advisories/GHSA-2vgq-wchc-25w7) | low | `<=1.4.0` | Cleared |
| [Forge: RSA PKCS#1 v1.5 signature forgery via non-canonical DigestInfo encoding](https://github.com/advisories/GHSA-6qrw-m8cv-hcxf) | high | `<=1.4.0` | Cleared |
| [Forge: Ed25519 signature verification accepts small-order public keys](https://github.com/advisories/GHSA-6889-vf6x-f3g5) | low | `<=1.4.2` | Cleared |
| [Forge: TLS client crash on an unsupported ServerHello compression method](https://github.com/advisories/GHSA-w4xr-hqv8-ch44) | moderate | `<=1.4.2` | Cleared |
| [Forge: TLS client crash on a handshake record received without a session](https://github.com/advisories/GHSA-j8rw-jp99-435v) | moderate | `<=1.4.2` | Cleared |
| [Forge: ReDoS in forge.http response header and cookie trimming](https://github.com/advisories/GHSA-6cv4-p8m7-4r25) | moderate | `>=0.1.2 <=1.4.2` | Cleared |
| [Forge: RSA multi-prime private keys are read as two-prime keys, and signatures leak a factor of the modulus](https://github.com/advisories/GHSA-w73w-hhm4-q25p) | low | `<=1.4.3` | Cleared |
| [Forge: ASN.1 resource exhaustion via BIT STRING decoding in asn1.fromDer](https://github.com/advisories/GHSA-rhr8-3pm8-cq29) | high | `<=1.4.0` | Cleared |
| [node-forge: RSA PKCS#1 v1.5 signature forgery via extra elements in nested DigestAlgorithm](https://github.com/advisories/GHSA-2g46-22mc-6gwp) | high | `<=1.4.0` | Cleared |
| [Forge: X.509 pathLenConstraint not enforced by verifyCertificateChain() for CA certificates without keyUsage](https://github.com/advisories/GHSA-h46v-rmh6-fq4f) | moderate | `<=1.4.0` | Cleared |
| [Forge: Certificates can be changed without invalidating their signature through another encoding](https://github.com/advisories/GHSA-4f24-j528-49r3) | low | `<1.5.0` | Cleared |
| [Forge: Certificates can be issued for a different name if a name has characters above 0xFF](https://github.com/advisories/GHSA-v27q-xm59-5w47) | moderate | `<=1.4.5` | Cleared |
| [Forge: Restrictions of an issuer in the CA store are not enforced by verifyCertificateChain()](https://github.com/advisories/GHSA-j9p8-jr9h-jf4f) | moderate | `<1.5.0` | Cleared |
| [Forge: Certificates can be changed without invalidating their signature through a misplaced "=" in base64 data](https://github.com/advisories/GHSA-q5xr-2c22-5qfr) | high | `<=1.4.5` | Cleared |

### parse5

Transitive · 7.3.0 → 7.3.0

jsdom HTML parser in tests. Upgrade jsdom only after validating Node and parser compatibility with 8.1.1+.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [parse5: denial of service through incorrect low-surrogate pairing](https://github.com/advisories/GHSA-wp8c-jm64-5g84) | high | `>=7.0.0 <8.1.1` | Open |

### postcss

Transitive · 8.4.49 → 8.4.49

Metro CSS and source maps in the build. Trusted files only. Expo Metro pins ~8.4.32. Seek SDK 54-compatible parent supporting 8.5.23+.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [PostCSS has XSS via Unescaped </style> in its CSS Stringify Output](https://github.com/advisories/GHSA-qx2v-qp2m-jg93) | moderate | `<8.5.10` | Open |
| [PostCSS: Arbitrary file read and information disclosure via attacker-controlled sourceMappingURL in CSS comments](https://github.com/advisories/GHSA-6g55-p6wh-862q) | high | `<=8.5.11` | Open |
| [PostCSS: incomplete fix of GHSA-6g55-p6wh-862q — attacker-controlled sourceMappingURL reads arbitrary .map files when `from` is unset](https://github.com/advisories/GHSA-fxqj-rqcc-2cmp) | moderate | `<=8.5.22` | Open |
| [PostCSS: Path Traversal in Previous Source Map Auto-Loading (sourceMappingURL) leads to Arbitrary .map File Disclosure](https://github.com/advisories/GHSA-r28c-9q8g-f849) | high | `<=8.5.17` | Open |

### semver

Transitive · 5.7.2, 6.3.1, 7.6.3, 7.7.2, 7.8.5 → 5.7.3, 6.3.2, 7.6.3, 7.7.2, 7.8.6

Backend JWT tooling uses version checks. Frontend Expo Router and Worklets constrain two copies to 7.6.3 and 7.7.2. No user-supplied version path found. Seek parent releases permitting 7.8.6+.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [node-semver has Regular Expression Denial of Service (ReDoS) in range parsing](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) | moderate | `>=7.0.0 <7.8.6` | Open |
| [node-semver has Regular Expression Denial of Service (ReDoS) in range parsing](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) | moderate | `>=6.0.0 <6.3.2` | Cleared |
| [node-semver has Regular Expression Denial of Service (ReDoS) in range parsing](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) | moderate | `<5.7.3` | Cleared |

### shell-quote

Transitive · 1.9.0 → 1.12.1

React devtools subprocess quoting on developer hosts. No production command execution path identified.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [shell-quote: `quote()` command injection via a line terminator in a token after a `{ comment }` token](https://github.com/advisories/GHSA-pqg4-j6r4-53mv) | critical | `>=1.8.4 <1.11.0` | Cleared |

### source-map-js

Transitive · 1.2.1 → 1.3.0

Build-time CSS source maps. Keep source maps trusted.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [source-map-js allows event-loop denial of service through indexed source-map section offsets](https://github.com/advisories/GHSA-68fv-2mgg-jv7q) | high | `>=1.0.0 <1.2.2` | Cleared |

### svgo

Transitive · 3.3.3 → 3.3.5

SVGR preprocesses project SVG. Do not use an optimizer as an upload sanitizer.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [SVGO removeScripts plugin leaves some executable scripts intact](https://github.com/advisories/GHSA-2p49-hgcm-8545) | high | `>=3.0.0 <3.3.4` | Cleared |
| [SVGO: removeScripts incompletely sanitizes executable HTML in SVG foreignObject elements](https://github.com/advisories/GHSA-4vpr-x523-8j87) | moderate | `>=3.0.0 <3.3.5` | Cleared |
| [SVGO: removeScripts allows executable links through namespace and control-character bypasses](https://github.com/advisories/GHSA-w27v-7q3p-w38r) | high | `>=3.0.0 <3.3.5` | Cleared |

### tar

Transitive · 7.5.22 → 7.5.24

Expo CLI archive extraction on the build host. Use trusted archives and isolated builds. Seek Expo CLI supporting tar 8.0.2+ before changing major.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [node-tar UnpackSync never completes sync-stream extraction after any failing entry (PEND/UNPEND imbalance)](https://github.com/advisories/GHSA-25mm-r35j-6hgm) | high | `>=7.5.22 <8.0.0` | Open |
| [node-tar: Symlink containment bypass via nested symlink + '..' (lexical linkpath check)](https://github.com/advisories/GHSA-mhqm-9wj8-w7r4) | high | `<8.0.0` | Open |
| [node-tar: Symlink linkpath containment bypass via entry paths ending in '/.'](https://github.com/advisories/GHSA-jmj2-9c5q-vw73) | high | `>=7.5.5 <8.0.0` | Open |
| [node-tar: SymbolicLink extraction escapes the extraction directory on non-Windows hosts via a backslash separator differential](https://github.com/advisories/GHSA-hqgx-p3r3-2cfg) | high | `<8.0.0` | Open |
| [node-tar: Symlink linkpath escape check is lexical: '..' after an in-archive symlink creates symlinks outside the extraction directory](https://github.com/advisories/GHSA-gvrf-jx37-rjv5) | high | `<8.0.0` | Open |
| [node-tar: Nested symlink target can escape node-tar extraction root](https://github.com/advisories/GHSA-6wwr-g865-f46r) | high | `>=7.5.22 <8.0.0` | Open |
| [node-tar: Symlink target escapes the extraction directory through an in-archive symlink chain](https://github.com/advisories/GHSA-4pf9-5fpx-xmr6) | high | `>=7.5.5 <8.0.0` | Open |
| [node-tar: Symlink containment bypass via chained symlinks lets tar.x() create links that resolve outside the extraction directory (regression since 7.5.5)](https://github.com/advisories/GHSA-3wwj-8j6r-q339) | high | `>=7.5.5 <8.0.0` | Open |
| [node-tar async extraction deadlocks permanently when an entry's linkpath is a hierarchical relative of its own path](https://github.com/advisories/GHSA-98v3-7xjr-fg83) | high | `>=7.5.22 <8.0.0` | Open |
| [node-tar: Incomplete NUL-byte truncation in ustar, GNU, and PAX names causes name differentials and async crashes](https://github.com/advisories/GHSA-wpwg-r92p-fjjh) | high | `<8.0.0` | Open |
| [node-tar parses PAX extended headers by newline-splitting instead of length-delimiting, causing record dropping and forged-field injection](https://github.com/advisories/GHSA-rgjp-p5j7-w36x) | high | `>=7.5.0 <8.0.0` | Open |
| [node-tar: Archive framing differential from PAX size still being applied to GNU/PAX meta entries via ReadEntry and related size/precedence inconsistencies](https://github.com/advisories/GHSA-qv2w-fc3h-pm27) | high | `<8.0.0` | Open |
| [node-tar: ReadEntry pending PAX size reapplication permits metadata-body file smuggling](https://github.com/advisories/GHSA-p96f-8xj2-g85p) | moderate | `>=7.0.0 <8.0.0` | Open |
| [node-tar: Newline injection in PAX extended-header records enables entry-attribute forgery (path overwrite → npm postinstall RCE on Windows)](https://github.com/advisories/GHSA-mpg7-vg3p-wc3m) | high | `<8.0.0` | Open |
| [node-tar: Global PAX extended header injects attacker-controlled linkpath into tar.Parser entries, bypassing strict-mode validation](https://github.com/advisories/GHSA-ffhw-4r4q-5cwv) | high | `<8.0.0` | Open |
| [node-tar: A small archive exhausts memory or CPU through path-reservation bookkeeping](https://github.com/advisories/GHSA-7c32-79xj-j3jp) | high | `<8.0.2` | Open |
| [node-tar crashes the process with an uncaught exception on a 4-byte zstd magic header when the Node runtime lacks native zstd](https://github.com/advisories/GHSA-72fp-85cc-g945) | high | `>=7.5.22 <8.0.0` | Open |
| [node-tar: Non-finite PAX size (Infinity) bypasses validation, causing extraction entry loss and an uncaught exception when re-packing](https://github.com/advisories/GHSA-ph3c-p786-j4rp) | high | `>=7.0.0 <7.5.24` | Cleared |
| [node-tar PathReservations.getDirs() quadratic memory amplification via unbounded symlink linkpath depth — uncatchable OOM process kill](https://github.com/advisories/GHSA-xm6h-2993-3ch9) | high | `<8.0.0` | Open |
| [node-tar: Decompression within the ratio limit is buffered in memory without backpressure, and zero-size entries queue without bound](https://github.com/advisories/GHSA-9hmx-4f52-v64x) | high | `<8.0.0` | Open |
| [node-tar async extract: deep symlink linkpath reaches quadratic getDirs, causing uncatchable heap-exhaustion DoS](https://github.com/advisories/GHSA-5qxq-cgm8-6j7r) | high | `<8.0.0` | Open |
| [node-tar: Uncapped linkpath drives quadratic getDirs in async path reservation causing uncatchable OOM DoS](https://github.com/advisories/GHSA-343g-5v7x-x325) | high | `<8.0.0` | Open |
| [node-tar: Denial of service via unbounded memory allocation bypassing maxDecompressionRatio](https://github.com/advisories/GHSA-9239-v992-p74f) | high | `<8.0.0` | Open |

### terser

Transitive · 5.48.0 → 5.51.4

Metro bundle minification and source maps. No runtime minification identified.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [Terser: Input sourcemap sourcesContent leaks, revealing input source code](https://github.com/advisories/GHSA-6jpm-p5cq-9q44) | moderate | `>=5.0.0 <5.51.3` | Cleared |

### undici

Transitive · 6.28.1 → 6.29.2

Expo CLI network client. Production mobile networking uses React Native fetch.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [undici vulnerable to Denial of Service via unbounded memory in the EventSource parser](https://github.com/advisories/GHSA-4qv8-2p9j-2685) | moderate | `>=6.5.0 <6.29.1` | Cleared |
| [undici vulnerable to Denial of Service via unhandled error on excessive content-encodings](https://github.com/advisories/GHSA-xjj6-f33q-929c) | high | `>=6.23.0 <6.29.1` | Cleared |
| [undici vulnerable to TLS certificate validation bypass via dropped tls options in Agent](https://github.com/advisories/GHSA-2m5v-pch6-74hx) | high | `>=4.0.0 <6.29.1` | Cleared |
| [undici vulnerable to Denial of Service via TLS 1.2 certificate-changing renegotiation](https://github.com/advisories/GHSA-qrxm-fqhp-jwvm) | high | `>=4.2.1 <6.29.1` | Cleared |
| [undici WebSocket client vulnerable to Denial of Service via unbounded automatic PONG buffering](https://github.com/advisories/GHSA-9fm3-97px-rjf6) | moderate | `>=5.15.0 <6.29.1` | Cleared |

### uuid

Transitive · 7.0.3 → 7.0.3

Xcode project generation. Advisory concerns specific buffer-writing APIs. Review xcode compatibility with 11.1.1+.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [uuid: Missing buffer bounds check in v3/v5/v6 when buf is provided](https://github.com/advisories/GHSA-w5hq-g745-h8pq) | moderate | `<11.1.1` | Open |

### ws

Transitive · 6.2.4, 7.5.11, 8.21.3 → 6.2.9, 7.5.16, 8.23.4

Dev server, debugger and jsdom sockets. No direct app server using ws identified.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [ws: Memory exhaustion DoS via unbounded automatic pong responses](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) | high | `>=8.0.0 <8.23.0` | Cleared |
| [ws: Memory exhaustion DoS via unbounded automatic pong responses](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) | high | `>=7.0.0 <7.5.14` | Cleared |
| [ws: Memory exhaustion DoS via unbounded automatic pong responses](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) | high | `>=6.0.0 <6.2.7` | Cleared |

### zod

Transitive · 4.5.4 → 4.6.7

React hooks ESLint tooling. No runtime receipt of untrusted schemas identified.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [Zod can exhaust memory while validating oversized constrained collections](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) | high | `<4.6.6` | Cleared |

### Remaining inherited findings

Each row lists affected parents and the immediate dependencies that npm still flags. The package reviews above cover the underlying advisories.

| Package | Relationship | Severity | Via |
|---|---|---|---|
| @expo/cli | transitive | high | @expo/config, @expo/config-plugins, @expo/metro, @expo/metro-config, @expo/prebuild-config, expo, expo-router, glob, minimatch, react-native, tar |
| @expo/config | transitive | moderate | @expo/config-plugins, glob |
| @expo/config-plugins | transitive | moderate | glob, xcode |
| @expo/devtools | transitive | high | react-native |
| @expo/fingerprint | transitive | moderate | glob, minimatch |
| @expo/metro | transitive | high | metro, metro-config, metro-transform-worker |
| @expo/metro-config | transitive | high | @expo/config, @expo/metro, expo, glob, postcss |
| @expo/metro-runtime | transitive | high | expo, react-native |
| @expo/prebuild-config | transitive | moderate | @expo/config, @expo/config-plugins, expo |
| @expo/vector-icons | direct | high | expo-font, react-native |
| @react-native-community/datetimepicker | direct | high | expo, react-native |
| @react-native/community-cli-plugin | transitive | high | metro, metro-config |
| @react-native/virtualized-lists | transitive | high | react-native |
| @react-navigation/bottom-tabs | direct | high | @react-navigation/elements, @react-navigation/native, react-native, react-native-safe-area-context, react-native-screens |
| @react-navigation/core | transitive | high | query-string |
| @react-navigation/elements | direct | high | @react-navigation/native, react-native, react-native-safe-area-context |
| @react-navigation/native | direct | high | @react-navigation/core, react-native |
| @react-navigation/native-stack | transitive | high | @react-navigation/elements, @react-navigation/native, react-native, react-native-safe-area-context, react-native-screens |
| @svgr/plugin-svgo | transitive | moderate | svgo |
| @testing-library/react-native | transitive | high | react-native |
| @types/jsdom | transitive | high | parse5 |
| @typescript-eslint/eslint-plugin | transitive | moderate | @typescript-eslint/parser, @typescript-eslint/type-utils, @typescript-eslint/utils |
| @typescript-eslint/parser | transitive | moderate | @typescript-eslint/typescript-estree |
| @typescript-eslint/type-utils | transitive | moderate | @typescript-eslint/typescript-estree, @typescript-eslint/utils |
| @typescript-eslint/typescript-estree | transitive | moderate | minimatch |
| @typescript-eslint/utils | transitive | moderate | @typescript-eslint/typescript-estree |
| babel-preset-expo | transitive | moderate | expo |
| css-select | transitive | high | css-what, domutils |
| eslint-config-expo | direct | moderate | @typescript-eslint/eslint-plugin, @typescript-eslint/parser, eslint-plugin-expo |
| eslint-config-universe | transitive | moderate | @typescript-eslint/eslint-plugin, @typescript-eslint/parser |
| eslint-plugin-expo | transitive | moderate | @typescript-eslint/utils |
| expo | direct | high | @expo/cli, @expo/config, @expo/config-plugins, @expo/devtools, @expo/fingerprint, @expo/metro, @expo/metro-config, @expo/metro-runtime, @expo/vector-icons, babel-preset-expo, expo-asset, expo-constants, expo-file-system, expo-font, expo-keep-awake, expo-modules-core, react-native |
| expo-application | transitive | moderate | expo |
| expo-asset | transitive | high | expo, expo-constants, react-native |
| expo-clipboard | direct | high | expo, react-native |
| expo-constants | direct | high | @expo/config, expo, react-native |
| expo-dev-client | direct | moderate | expo, expo-dev-launcher, expo-dev-menu, expo-dev-menu-interface, expo-manifests, expo-updates-interface |
| expo-dev-launcher | transitive | moderate | expo, expo-dev-menu, expo-manifests |
| expo-dev-menu | transitive | moderate | expo, expo-dev-menu-interface |
| expo-dev-menu-interface | transitive | moderate | expo |
| expo-file-system | direct | high | expo, react-native |
| expo-font | direct | high | expo, react-native |
| expo-haptics | direct | moderate | expo |
| expo-image | direct | high | expo, react-native |
| expo-keep-awake | transitive | moderate | expo |
| expo-linking | direct | high | expo-constants, react-native |
| expo-manifests | transitive | moderate | @expo/config, expo |
| expo-module-scripts | direct | high | @testing-library/react-native, eslint-config-universe, glob, jest-expo |
| expo-modules-core | transitive | high | react-native |
| expo-network | direct | moderate | expo |
| expo-notifications | direct | high | expo, expo-application, expo-constants, react-native |
| expo-router | direct | high | @expo/metro-runtime, @react-navigation/bottom-tabs, @react-navigation/native, @react-navigation/native-stack, expo, expo-constants, expo-linking, query-string, react-native, react-native-gesture-handler, react-native-is-edge-to-edge, react-native-reanimated, react-native-safe-area-context, react-native-screens, semver |
| expo-secure-store | direct | moderate | expo |
| expo-splash-screen | direct | moderate | @expo/prebuild-config, expo |
| expo-status-bar | direct | high | react-native, react-native-is-edge-to-edge |
| expo-symbols | direct | high | expo, react-native |
| expo-system-ui | direct | high | expo, react-native |
| expo-updates-interface | transitive | moderate | expo |
| expo-web-browser | direct | high | expo, react-native |
| glob | transitive | moderate | minimatch |
| jest-environment-jsdom | transitive | high | @types/jsdom, jsdom |
| jest-expo | transitive | high | expo, jest-environment-jsdom, react-native |
| jsdom | transitive | high | parse5 |
| metro | transitive | high | image-size, metro-config, metro-transform-worker |
| metro-config | transitive | high | metro |
| metro-transform-worker | transitive | high | metro |
| query-string | transitive | high | decode-uri-component |
| react-native | direct | high | @react-native/community-cli-plugin, @react-native/virtualized-lists |
| react-native-gesture-handler | direct | high | react-native |
| react-native-is-edge-to-edge | transitive | high | react-native |
| react-native-reanimated | direct | high | react-native, react-native-is-edge-to-edge, react-native-worklets |
| react-native-safe-area-context | direct | high | react-native |
| react-native-screens | direct | high | react-native, react-native-is-edge-to-edge |
| react-native-svg | direct | high | css-select, react-native |
| react-native-svg-transformer | direct | high | @svgr/plugin-svgo, react-native, react-native-svg |
| react-native-worklets | direct | high | react-native, semver |
| svgo | transitive | moderate | css-select, css-what |
| xcode | transitive | moderate | uuid |

## Backend

Direct dependencies flagged through their own or inherited findings at baseline

`express` (cleared), `jsonwebtoken` (cleared), `mongoose` (cleared), `nodemailer` (cleared), `nodemon` (open)

### body-parser

Transitive · 2.3.0 → 2.4.0

Express JSON input reaches the public API. URL-encoded middleware is not mounted. Keep body limits.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [body-parser vulnerable to Denial of Service via trailing bytes after a compressed request body](https://github.com/advisories/GHSA-27r3-jxmh-p828) | high | `>=2.0.0 <2.4.0` | Cleared |

### brace-expansion

Transitive · 5.0.7 → 5.1.6

Glob patterns in tooling. Backend use is nodemon development only. Keep patterns trusted.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [brace-expansion: DoS via unbounded expansion length causing an out-of-memory process crash](https://github.com/advisories/GHSA-mh99-v99m-4gvg) | high | `>=4.0.0 <5.0.8` | Cleared |
| [brace-expansion: DoS via unbounded intermediate arrays, bypassing the CVE-2026-14257 mitigation](https://github.com/advisories/GHSA-rgw5-rvv9-x895) | high | `>=4.0.0 <5.0.9` | Cleared |
| [brace-expansion: Quadratic-time expansion of the `{a},b}` rewrite causes CPU denial of service](https://github.com/advisories/GHSA-q2hr-2g5m-vwhr) | moderate | `>=4.0.0 <5.0.12` | Cleared |
| [brace-expansion: DoS via uncontrolled recursion on nested brace groups causing stack exhaustion](https://github.com/advisories/GHSA-qhr7-859c-m2p7) | high | `>=4.0.0 <5.0.11` | Cleared |
| [brace-expansion: DoS via uncontrolled recursion in parseCommaParts causing stack exhaustion](https://github.com/advisories/GHSA-6j4f-fj2g-mc7p) | high | `>=4.0.0 <5.0.10` | Cleared |

### minimatch

Transitive · 10.2.5 → 10.2.6

Expo build file matching or backend dev watcher. Keep patterns trusted. Review parent compatibility with 11.0.8+.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [minimatch has potential denial of service via globparts amplification](https://github.com/advisories/GHSA-g3hv-75wg-m249) | moderate | `>=7.0.0 <11.0.1` | Open |
| [minimatch: minimatch.escape() output matches more or less than the literal input](https://github.com/advisories/GHSA-c859-jr93-m5j4) | moderate | `>=7.4.0 <=11.0.7` | Open |

### mongodb

Transitive · 7.2.0 → 7.9.1

Database driver used at runtime. SRV and timeout behavior depends on deployment. OIDC use unconfirmed.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [MongoDB Node.js driver SRV validation can redirect database traffic outside the expected domain](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c) | critical | `>=3.3.3 <7.8.0` | Cleared |
| [MongoDB Node.js driver timeout can expose other users’ database replies](https://github.com/advisories/GHSA-77w5-j825-v4qm) | high | `>=7.0.0 <7.8.0` | Cleared |
| [MongoDB Node.js Driver: OIDC ENVIRONMENT confusion bypasses ALLOWED_HOSTS and leaks human-callback bearer tokens](https://github.com/advisories/GHSA-c5cf-gf4q-92vj) | moderate | `>=6.7.0 <7.9.0` | Cleared |

### mongoose

Direct · 9.7.3 → 9.13.7

Direct runtime database layer. Review projection and filter construction on each new API. No arbitrary client filter interface identified.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [Mongoose: Connection-level sanitizeFilter not applied](https://github.com/advisories/GHSA-gg4r-jv3p-qx3c) | high | `>=9.0.0 <9.11.4` | Cleared |
| [Mongoose: sanitizeFilter not applied on countDocuments](https://github.com/advisories/GHSA-pcrw-h46h-c93h) | critical | `>=9.0.0 <9.9.2` | Cleared |
| [Mongoose: Discriminator key values matching inherited properties (e.g. __t: 'constructor') bypass schema casting and can poison collections](https://github.com/advisories/GHSA-wr5m-5jph-8m96) | moderate | `>=9.0.0 <9.11.4` | Cleared |
| [Mongoose walks into inherited properties when hydrating, setting, and merging, allowing overwrites of built-in functions (denial of service) and shared schema state](https://github.com/advisories/GHSA-8332-j7wj-wjw4) | high | `>=9.0.0 <9.11.4` | Cleared |
| [Mongoose: Prototype pollution via Schema.prototype.virtual()](https://github.com/advisories/GHSA-6972-9mcm-vhwj) | moderate | `>=9.0.0 <9.11.4` | Cleared |
| [Mongoose: `sanitizeFilter` bypass via MongoDB internal top-level query operators such as `$_internalSchemaXor`](https://github.com/advisories/GHSA-25v4-hrwm-qj9f) | moderate | `>=9.0.0 <9.12.2` | Cleared |
| [Mongoose: sanitizeProjection can be bypassed to include fields deselected with `select: false`](https://github.com/advisories/GHSA-xfcm-rmv3-crmq) | high | `>=9.0.0 <9.12.2` | Cleared |
| [Mongoose: sanitizeProjection does not strip projection expressions, allowing field values to be read under other keys](https://github.com/advisories/GHSA-5554-xpxf-j3jr) | moderate | `>=9.0.0-rc0 <9.12.2` | Cleared |

### nodemailer

Direct · 10.0.13 → 10.6.11

Direct runtime recovery mail transport. User-supplied recipients reach address parsing. Verify one intended recipient using staging mail.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [Nodemailer: A nested comment ends early in addressparser, releasing the rest of the comment as a recipient](https://github.com/advisories/GHSA-8c8m-p3m8-cjg8) | moderate | `>=3.0.0 <10.1.4` | Cleared |
| [Nodemailer: A ";" inside a quoted string or comment ends an address group early in addressparser, turning display text into a recipient](https://github.com/advisories/GHSA-m943-m63m-w62w) | moderate | `>=3.0.0 <10.1.4` | Cleared |
| [Nodemailer: A ">" inside a quoted local part ends an angle-addr early in addressparser, delivering to a domain the header does not name](https://github.com/advisories/GHSA-85x2-q946-cp5h) | moderate | `>=3.0.0 <10.1.4` | Cleared |

### proxy-addr

Transitive · 2.0.7 → 2.0.8

Express request IP selection affects rate limits. No explicit trust proxy configured. Check proxy behavior on Render before changing it.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [proxy-addr vulnerable to IP spoofing via IPv4-mapped IPv6 trust subnet](https://github.com/advisories/GHSA-jqcg-44mw-7w3h) | critical | `>=1.1.0 <2.0.8` | Cleared |

### qs

Transitive · 6.15.3 → 6.17.2

Express dependency. No explicit extended query parser or form middleware in server.js. Keep hostile query input out of database filters.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [qs array-limit bypass via bracket-key comma parsing](https://github.com/advisories/GHSA-x5fp-wj9c-mxmx) | moderate | `>=6.14.2 <=6.15.3` | Cleared |
| [qs: Denial of Service via Attacker Controlled isBuffer](https://github.com/advisories/GHSA-4mjr-xmp4-gh2g) | moderate | `>=2.2.5 <6.16.0` | Cleared |
| [qs : qs.stringify with arrayFormat 'comma' throws an uncaught TypeError on array elements carrying a non-callable own toString (DoS)](https://github.com/advisories/GHSA-6pq8-jhm2-2vcw) | moderate | `>=6.7.0 <=6.16.0` | Cleared |

### semver

Transitive · 7.8.5 → 7.8.6

Backend JWT tooling uses version checks. Frontend Expo Router and Worklets constrain two copies to 7.6.3 and 7.7.2. No user-supplied version path found. Seek parent releases permitting 7.8.6+.

| Advisory | Severity | Affected range | Result |
|---|---|---|---|
| [node-semver has Regular Expression Denial of Service (ReDoS) in range parsing](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) | moderate | `>=7.0.0 <7.8.6` | Cleared |

### Remaining inherited findings

Each row lists affected parents and the immediate dependencies that npm still flags. The package reviews above cover the underlying advisories.

| Package | Relationship | Severity | Via |
|---|---|---|---|
| nodemon | direct | moderate | minimatch |

