# Telemetry 수집/분석 시스템 개발 계획

네트워크 보안 제품(방화벽, IPS, Anti-DDoS, WIPS)의 텔레메트리를 수집하고 분석하는 기능 개발 계획서입니다.

---

## 장비별 텔레메트리 수집 항목 (Palo Alto Networks PAN-OS 참고)

Palo Alto Networks PAN-OS 기반 보안 장비의 실제 로그 필드를 참고하여 정리한 텔레메트리 수집 항목입니다.
각 장비 타입별로 수집하는 로그 타입과 주요 필드를 정의합니다.

### 1. 공통 필드 (Common Fields)

모든 로그 타입에 공통으로 포함되는 필드입니다.

| 필드명 | 타입 | 설명 |
|--------|------|------|
| receive_time | datetime | 로그 수신 시각 |
| serial | string | 장비 시리얼 번호 |
| type | string | 로그 타입 (TRAFFIC, THREAT, SYSTEM 등) |
| subtype | string | 로그 서브타입 (start, end, drop, deny 등) |
| time_generated | datetime | 로그 생성 시각 (장비 기준) |
| vsys | string | 가상 시스템 이름 (vsys1 등) |
| device_name | string | 장비 호스트명 |
| action_flags | string | 추가 액션 플래그 (0x…) |
| sequence_number | bigint | 로그 시퀀스 번호 |
| dg_hierarchy_level_1 | int | Device Group 계층 레벨 1 |
| dg_hierarchy_level_2 | int | Device Group 계층 레벨 2 |
| dg_hierarchy_level_3 | int | Device Group 계층 레벨 3 |
| dg_hierarchy_level_4 | int | Device Group 계층 레벨 4 |

### 2. 방화벽 (Firewall) — Traffic Log

PAN-OS Traffic Log 기반 필드입니다. 세션의 시작/종료/차단 등 트래픽 흐름 정보를 기록합니다.

| 필드명 | 타입 | 설명 |
|--------|------|------|
| src | string | 출발지 IP 주소 |
| dst | string | 목적지 IP 주소 |
| natsrc | string | NAT 변환 후 출발지 IP |
| natdst | string | NAT 변환 후 목적지 IP |
| rule | string | 매칭된 보안 정책(룰) 이름 |
| srcuser | string | 출발지 사용자 |
| dstuser | string | 목적지 사용자 |
| app | string | 식별된 애플리케이션 (web-browsing, ssl 등) |
| from | string | 출발지 보안 존 (zone) |
| to | string | 목적지 보안 존 (zone) |
| inbound_if | string | 인바운드 인터페이스 |
| outbound_if | string | 아웃바운드 인터페이스 |
| logset | string | 로그 포워딩 프로파일명 |
| sessionid | bigint | 세션 ID |
| repeatcnt | int | 반복 횟수 |
| sport | int | 출발지 포트 |
| dport | int | 목적지 포트 |
| natsport | int | NAT 변환 후 출발지 포트 |
| natdport | int | NAT 변환 후 목적지 포트 |
| flags | string | 세션 플래그 |
| proto | int | IP 프로토콜 번호 (6=TCP, 17=UDP 등) |
| action | string | 수행된 액션 (allow, deny, drop, reset-client, reset-server, reset-both) |
| bytes | bigint | 총 전송 바이트 수 |
| bytes_sent | bigint | 클라이언트→서버 바이트 수 |
| bytes_received | bigint | 서버→클라이언트 바이트 수 |
| packets | bigint | 총 패킷 수 |
| start | datetime | 세션 시작 시각 |
| elapsed | int | 세션 지속 시간 (초) |
| category | string | URL 카테고리 |
| padding | string | 내부 패딩 필드 |
| pkts_sent | bigint | 클라이언트→서버 패킷 수 |
| pkts_received | bigint | 서버→클라이언트 패킷 수 |
| session_end_reason | string | 세션 종료 사유 (threat, policy-deny, aged-out, tcp-fin, tcp-rst-from-client, tcp-rst-from-server 등) |
| action_source | string | 액션 수행 주체 (from-policy, from-zone 등) |
| src_uuid | string | 출발지 UUID (VM-Series) |
| dst_uuid | string | 목적지 UUID (VM-Series) |
| tunnelid | int | GRE/IPSec 터널 ID |
| monitortag | string | 모니터 태그 |
| parent_session_id | bigint | 부모 세션 ID (터널 내부 세션) |
| parent_start_time | datetime | 부모 세션 시작 시각 |
| tunnel | string | 터널 타입 (GRE, IPSec, N/A) |
| assoc_id | int | SCTP Association ID |
| chunks | int | SCTP Chunks |
| chunks_sent | int | SCTP 전송 Chunks |
| chunks_received | int | SCTP 수신 Chunks |
| rule_uuid | string | 룰 UUID |
| http2_connection | int | HTTP/2 커넥션 ID |
| link_change_count | int | SD-WAN 링크 변경 횟수 |
| sdwan_policy_name | string | SD-WAN 정책명 |

### 3. IPS (Threat Prevention) — Threat Log

Threat Log 기반 필드입니다. 위협 탐지(바이러스, 스파이웨어, 취약점 공격 등) 정보를 기록합니다.

| 필드명 | 타입 | 설명 |
|--------|------|------|
| src | string | 출발지 IP |
| dst | string | 목적지 IP |
| natsrc | string | NAT 출발지 IP |
| natdst | string | NAT 목적지 IP |
| rule | string | 매칭된 보안 정책 이름 |
| srcuser | string | 출발지 사용자 |
| dstuser | string | 목적지 사용자 |
| app | string | 식별된 애플리케이션 |
| from | string | 출발지 존 |
| to | string | 목적지 존 |
| inbound_if | string | 인바운드 인터페이스 |
| outbound_if | string | 아웃바운드 인터페이스 |
| sessionid | bigint | 세션 ID |
| repeatcnt | int | 반복 횟수 |
| sport | int | 출발지 포트 |
| dport | int | 목적지 포트 |
| natsport | int | NAT 출발지 포트 |
| natdport | int | NAT 목적지 포트 |
| proto | int | 프로토콜 번호 |
| action | string | 수행된 액션 (alert, drop, reset-client, reset-server, reset-both, block-url, block-ip, sinkhole 등) |
| threatid | bigint | 위협 ID (고유 식별 번호) |
| threat_name | string | 위협 이름 |
| category | string | 위협 카테고리 (brute-force, code-execution, info-leak 등) |
| severity | string | 위협 심각도 (informational, low, medium, high, critical) |
| direction | string | 공격 방향 (client-to-server, server-to-client) |
| url_idx | int | URL 인덱스 |
| url | string | 관련 URL |
| pcap_id | bigint | PCAP 캡처 ID |
| filedigest | string | 파일 해시 (SHA256) |
| filetype | string | 파일 타입 |
| sender | string | 이메일 발신자 |
| receiver | string | 이메일 수신자 |
| subject | string | 이메일 제목 |
| cloud | string | WildFire 클라우드 |
| wildfire_report_id | int | WildFire 보고서 ID |
| user_agent | string | HTTP User-Agent |
| content_type | string | HTTP Content-Type |
| referer | string | HTTP Referer |
| misc | string | 기타 추가 정보 |
| tunnel | string | 터널 타입 |
| thr_category | string | 위협 상세 카테고리 |
| contentver | string | 콘텐츠 DB 버전 |

### 4. Anti-DDoS (Zone Protection) — DoS Protection Log

Zone Protection 및 DoS Protection 프로파일 기반 필드입니다. 프로토콜별 flood 공격 탐지/차단 정보를 기록합니다.

| 필드명 | 타입 | 설명 |
|--------|------|------|
| src | string | 공격 출발지 IP |
| dst | string | 공격 대상 IP |
| rule | string | 매칭된 DoS 보호 정책 이름 |
| from | string | 출발지 존 (공격 유입 존) |
| to | string | 목적지 존 (보호 대상 존) |
| inbound_if | string | 인바운드 인터페이스 |
| outbound_if | string | 아웃바운드 인터페이스 |
| sessionid | bigint | 세션 ID |
| sport | int | 출발지 포트 |
| dport | int | 목적지 포트 |
| proto | int | 프로토콜 번호 |
| action | string | 수행된 액션 (allow, deny, drop, random-drop, syn-cookies) |
| threatid | bigint | DoS 위협 ID |
| threat_name | string | DoS 공격 타입명 |
| severity | string | 심각도 |
| attack_type | string | 공격 유형 (syn-flood, udp-flood, icmp-flood, icmpv6-flood, other-ip-flood, smurf, land-attack 등) |
| threshold | int | 설정된 임계치 (패킷/초) |
| current_rate | int | 현재 감지된 비율 (패킷/초) |
| max_rate | int | 최대 감지된 비율 (패킷/초) |
| activate_rate | int | 보호 활성화 임계치 |
| alarm_rate | int | 알람 발생 임계치 |
| drop_rate | int | 차단 시작 임계치 |
| block_duration | int | 차단 유지 시간 (초) |
| elapsed | int | 이벤트 지속 시간 (초) |

### 5. WIPS (WildFire / URL Filtering)

#### 5-1. WildFire Submissions Log

WildFire 클라우드 분석 제출 결과를 기록합니다. 파일 기반 위협 판정 정보입니다.

| 필드명 | 타입 | 설명 |
|--------|------|------|
| src | string | 파일 전송 출발지 IP |
| dst | string | 파일 전송 목적지 IP |
| rule | string | 매칭된 보안 정책 |
| app | string | 애플리케이션 |
| sessionid | bigint | 세션 ID |
| sport | int | 출발지 포트 |
| dport | int | 목적지 포트 |
| proto | int | 프로토콜 번호 |
| action | string | 액션 |
| filedigest | string | 파일 해시 (SHA256) |
| filetype | string | 파일 타입 (PE, PDF, APK, Flash, JAR 등) |
| filename | string | 파일명 |
| file_size | int | 파일 크기 (bytes) |
| verdict | string | WildFire 판정 결과 (benign, malware, grayware, phishing) |
| sender | string | 이메일 발신자 (해당 시) |
| receiver | string | 이메일 수신자 (해당 시) |
| subject | string | 이메일 제목 (해당 시) |
| cloud | string | WildFire 클라우드 (wildfire.paloaltonetworks.com 등) |
| wildfire_report_id | int | WildFire 분석 보고서 ID |
| sample_sha256 | string | 분석 샘플 SHA256 해시 |
| upload_timestamp | datetime | WildFire 업로드 시각 |
| report_timestamp | datetime | 분석 결과 수신 시각 |

#### 5-2. URL Filtering Log

URL 필터링 정책에 의한 웹 접근 제어 정보를 기록합니다.

| 필드명 | 타입 | 설명 |
|--------|------|------|
| src | string | 요청 출발지 IP |
| dst | string | 요청 목적지 IP |
| rule | string | 매칭된 보안 정책 |
| srcuser | string | 요청 사용자 |
| app | string | 애플리케이션 |
| from | string | 출발지 존 |
| to | string | 목적지 존 |
| sessionid | bigint | 세션 ID |
| sport | int | 출발지 포트 |
| dport | int | 목적지 포트 |
| proto | int | 프로토콜 번호 |
| action | string | 수행된 액션 (alert, block-url, continue, override, allow) |
| url | string | 접근 URL (전체 경로) |
| url_category | string | URL 카테고리 (malware, phishing, adult, gambling, social-networking 등) |
| content_type | string | HTTP Content-Type |
| http_method | string | HTTP 메서드 (GET, POST 등) |
| user_agent | string | 브라우저 User-Agent 문자열 |
| referer | string | HTTP Referer 헤더 |
| http_headers | string | 주요 HTTP 헤더 (JSON 또는 key-value) |
| url_category_list | string | 다중 카테고리 목록 (쉼표 구분) |
| severity | string | 심각도 |

### 6. System Log

장비 시스템 이벤트(설정 변경, 인증, HA 상태, 리소스 등)를 기록합니다.

| 필드명 | 타입 | 설명 |
|--------|------|------|
| event_id | string | 이벤트 고유 ID |
| module | string | 이벤트 발생 모듈 (general, auth, ha, config, upgrade 등) |
| severity | string | 심각도 (informational, low, medium, high, critical) |
| description | string | 이벤트 상세 설명 |
| object_name | string | 대상 객체명 (인터페이스, 정책 등) |
| result | string | 이벤트 결과 (Succeeded, Failed, N/A) |
| config_ver | int | 설정 버전 번호 |
| opaque | string | 추가 상세 데이터 |
| admin | string | 관리자 계정 (설정 변경 시) |
| client | string | 관리 접근 클라이언트 타입 (Web, CLI, API) |
| cmd | string | 실행된 명령어 (CLI 감사 시) |
| path | string | 설정 변경 경로 (XPath) |
| before_change | string | 변경 전 값 |
| after_change | string | 변경 후 값 |

### 7. GlobalProtect Log

VPN(GlobalProtect) 접속 관련 이벤트를 기록합니다.

| 필드명 | 타입 | 설명 |
|--------|------|------|
| stage | string | 연결 단계 (before-login, login, connected, logout, host-info 등) |
| auth_method | string | 인증 방식 (SAML, LDAP, RADIUS, certificate, local-db 등) |
| tunnel_type | string | 터널 타입 (IPSec, SSL, N/A) |
| srcuser | string | VPN 사용자명 |
| srcregion | string | 사용자 접속 지역 |
| machine_name | string | 사용자 단말 호스트명 |
| public_ip | string | 사용자 공인 IP |
| public_ipv6 | string | 사용자 공인 IPv6 |
| private_ip | string | VPN 할당 사설 IP |
| private_ipv6 | string | VPN 할당 사설 IPv6 |
| host_id | string | 호스트 고유 식별자 |
| serial_number | string | 단말 시리얼 번호 |
| client_ver | string | GlobalProtect 클라이언트 버전 |
| client_os | string | 클라이언트 OS 정보 |
| client_os_ver | string | 클라이언트 OS 버전 |
| gateway | string | 연결된 GP 게이트웨이 이름 |
| portal | string | 연결된 GP 포털 이름 |
| login_duration | int | 로그인 소요 시간 (초) |
| connect_method | string | 접속 방식 (pre-logon, user-logon, on-demand) |
| error_code | int | 에러 코드 (실패 시) |
| reason | string | 이벤트 사유 (성공/실패 원인) |

---

## Feature 1. 보안 장비 등록 및 관리

보안 장비(방화벽, IPS, Anti-DDoS, WIPS)를 시스템에 등록하고 상태를 관리하는 기능

### BE

- 장비 CRUD API (`POST/GET/PUT/DELETE /api/devices`)
- 장비 모델 설계: `Device(id, name, type, ip_address, port, protocol, status, created_at, updated_at)`
  - `type`: FIREWALL, IPS, ANTI_DDOS, WIPS (Enum)
  - `status`: ACTIVE, INACTIVE, MAINTENANCE, ERROR (Enum)
- 장비 연결 상태 확인 API (`GET /api/devices/{id}/health`)
- 장비 목록 필터링/검색 (type, status, keyword)

### FE

- 장비 목록 페이지 (`/devices`) - 테이블 뷰, 타입별 아이콘, 상태 뱃지
- 장비 등록/수정 폼 모달
- 장비 상세 페이지 (`/devices/{id}`) - 기본 정보 + 연결 상태 표시
- 장비 타입별 필터 및 검색 UI

### Kernel

- 해당 없음

---

## Feature 2. 텔레메트리 데이터 수집 (Ingestion)

보안 장비로부터 로그 및 이벤트 데이터를 수집하는 파이프라인 구축

### BE

- 텔레메트리 수집 엔드포인트 (`POST /api/telemetry/ingest`)
- 배치 수집 엔드포인트 (`POST /api/telemetry/ingest/batch`)
- 수집 데이터 스키마 정의:
  ```
  TelemetryEvent(id, device_id, event_type, severity, source_ip, dest_ip,
                 source_port, dest_port, protocol, action, payload, timestamp)
  ```
- 장비 타입별 파서 구현 (Firewall/IPS/Anti-DDoS/WIPS 로그 포맷 대응)
- 수집 상태 모니터링 API (`GET /api/telemetry/ingest/status`)

### FE

- 수집 현황 대시보드 위젯 (장비별 수집량, 마지막 수집 시각)
- 수집 상태 표시 (정상/지연/중단 뱃지)
- 수동 수집 트리거 버튼

### Kernel

- Netfilter 기반 패킷 캡처 모듈 작성 (nf_hook 등록)
- 캡처 필터 규칙 설정 (src/dst IP, port, protocol 기반)
- 캡처 데이터를 userspace로 전달하는 Netlink 소켓 구현
- 캡처 on/off 제어를 위한 procfs 또는 sysfs 인터페이스

---

## Feature 3. 실시간 대시보드

텔레메트리 데이터를 실시간으로 시각화하는 메인 대시보드

### BE

- 실시간 이벤트 스트림 API (`GET /api/telemetry/stream` - SSE/WebSocket)
- 대시보드 통계 집계 API:
  - `GET /api/dashboard/summary` - 전체 요약 (총 이벤트 수, 위협 수, 장비 상태)
  - `GET /api/dashboard/events-per-minute` - 분당 이벤트 추이
  - `GET /api/dashboard/top-threats` - 상위 위협 목록
  - `GET /api/dashboard/device-stats` - 장비별 이벤트 통계

### FE

- 메인 대시보드 페이지 (`/dashboard`)
- 통계 카드 컴포넌트 (총 이벤트, 위협 수, 활성 장비 수, 차단 건수)
- 시계열 차트 (분당 이벤트 수 추이 - 라인 차트)
- 장비 타입별 이벤트 분포 (파이/도넛 차트)
- 실시간 이벤트 피드 (최근 이벤트 스트리밍 테이블)
- 위협 심각도별 히트맵

### Kernel

- 해당 없음

---

## Feature 4. 이벤트 로그 검색 및 조회

수집된 텔레메트리 이벤트를 검색하고 상세 조회하는 기능

### BE

- 이벤트 목록 조회 API (`GET /api/telemetry/events`)
  - 페이지네이션 (offset, limit)
  - 필터: device_id, event_type, severity, source_ip, dest_ip, protocol, action
  - 날짜 범위 필터 (start_date, end_date)
  - 키워드 검색 (payload 내 텍스트 검색)
  - 정렬 (timestamp, severity)
- 이벤트 상세 조회 API (`GET /api/telemetry/events/{id}`)
- 이벤트 통계 API (`GET /api/telemetry/events/stats`) - 필터 조건에 맞는 집계

### FE

- 이벤트 목록 페이지 (`/events`)
- 고급 필터 패널 (장비, 타입, 심각도, IP, 날짜 범위)
- 이벤트 테이블 (severity 컬러코딩, 페이지네이션)
- 이벤트 상세 모달/사이드패널 (전체 payload 포맷팅 표시)
- 검색 자동완성 및 필터 프리셋 저장

### Kernel

- 해당 없음

---

## Feature 5. 알림 및 임계치 관리

특정 조건 충족 시 알림을 생성하고 임계치를 관리하는 기능

### BE

- 알림 규칙 CRUD API (`POST/GET/PUT/DELETE /api/alerts/rules`)
- 알림 규칙 모델:
  ```
  AlertRule(id, name, device_type, condition_field, operator, threshold,
            severity, window_seconds, is_active, created_at)
  ```
  - 예: "방화벽에서 1분간 CRITICAL 이벤트 10건 이상 → 알림"
- 발생된 알림 목록 API (`GET /api/alerts`)
- 알림 상태 변경 API (`PUT /api/alerts/{id}/acknowledge`)
- 알림 평가 로직 (수집 시점에 규칙 매칭)

### FE

- 알림 규칙 관리 페이지 (`/alerts/rules`) - 규칙 목록, 활성/비활성 토글
- 알림 규칙 생성/수정 폼 (조건 빌더 UI)
- 알림 목록 페이지 (`/alerts`) - 발생 알림 타임라인
- 알림 상세 (트리거 조건, 관련 이벤트 링크)
- 대시보드 내 알림 알림 뱃지/토스트

### Kernel

- 커널 레벨 rate-limit 감지 모듈 (초당 패킷 수 임계치 초과 감지)
- 임계치 초과 시 userspace 알림 전달 (Netlink 메시지)
- 동적 임계치 업데이트를 위한 procfs 인터페이스

---

## Feature 6. 위협 분석 및 통계

수집된 텔레메트리를 기반으로 위협을 분석하고 통계를 제공하는 기능

### BE

- 위협 분석 통계 API:
  - `GET /api/analytics/threat-summary` - 기간별 위협 요약
  - `GET /api/analytics/top-sources` - 상위 공격 소스 IP
  - `GET /api/analytics/top-targets` - 상위 공격 대상 IP
  - `GET /api/analytics/attack-types` - 공격 유형 분포
  - `GET /api/analytics/trend` - 위협 추이 (일/주/월)
- 장비 타입별 위협 분석 API (`GET /api/analytics/by-device-type/{type}`)
- IP 기반 위협 조회 API (`GET /api/analytics/ip/{ip_address}`) - 특정 IP 관련 모든 이벤트 집계

### FE

- 위협 분석 페이지 (`/analytics`)
- 공격 소스 Top-N 테이블 + 지오맵 (IP 기반)
- 공격 유형 분포 차트 (bar chart)
- 기간별 추이 차트 (일/주/월 토글)
- 장비 타입별 탭 분리 (방화벽/IPS/Anti-DDoS/WIPS)
- IP 드릴다운 상세 뷰 (특정 IP 클릭 시 관련 이벤트 목록)

### Kernel

- 패킷 통계 수집 모듈 (프로토콜별, 포트별 카운터)
- 통계 데이터 주기적 flush (configurable interval)
- `/proc/telemetry/stats` 읽기 인터페이스로 커널 통계 노출

---

## Feature 7. 보고서 생성

텔레메트리 데이터를 기반으로 정기/수동 보고서를 생성하는 기능

### BE

- 보고서 생성 API (`POST /api/reports/generate`)
  - 파라미터: report_type (daily/weekly/monthly/custom), date_range, device_types
- 보고서 목록 조회 API (`GET /api/reports`)
- 보고서 다운로드 API (`GET /api/reports/{id}/download`) - JSON/CSV 포맷
- 보고서 모델:
  ```
  Report(id, title, report_type, date_from, date_to, device_types,
         status, file_path, created_at)
  ```
- 보고서 내용: 기간 요약, 이벤트 통계, 상위 위협, 장비별 현황

### FE

- 보고서 페이지 (`/reports`)
- 보고서 생성 폼 (기간 선택, 장비 타입 선택, 보고서 유형)
- 보고서 목록 테이블 (생성일, 상태, 다운로드 버튼)
- 보고서 미리보기 화면 (테이블 + 차트 렌더링)

### Kernel

- 해당 없음

---

## Feature 8. 커널 패킷 필터링 규칙 관리

Netfilter 기반 패킷 필터링 규칙을 동적으로 관리하는 기능

### BE

- 필터링 규칙 CRUD API (`POST/GET/PUT/DELETE /api/kernel/rules`)
- 규칙 모델:
  ```
  KernelRule(id, name, direction, src_ip, dst_ip, src_port, dst_port,
             protocol, action, priority, is_active, created_at)
  ```
  - `direction`: INBOUND, OUTBOUND
  - `action`: ACCEPT, DROP, LOG
- 규칙 적용 API (`POST /api/kernel/rules/{id}/apply`) - 커널 모듈에 규칙 전달
- 규칙 적용 상태 조회 API (`GET /api/kernel/rules/status`)
- BE ↔ Kernel 연동 명세 정의 (Netlink 메시지 포맷)

### FE

- 필터링 규칙 관리 페이지 (`/kernel/rules`)
- 규칙 생성/수정 폼 (IP, 포트, 프로토콜, 액션 선택)
- 규칙 목록 테이블 (우선순위 드래그 정렬, 활성/비활성 토글)
- 규칙 적용 상태 표시 (적용됨/미적용/에러)

### Kernel

- Netfilter hook 기반 패킷 필터링 모듈 구현
- 규칙 테이블 관리 (동적 추가/삭제/수정)
- Netlink 소켓으로 userspace(BE)에서 규칙 수신
- 규칙 매칭 엔진 (IP, 포트, 프로토콜 조건 매칭)
- 매칭된 패킷에 대한 액션 수행 (ACCEPT/DROP/LOG)
- 규칙별 매칭 카운터 유지 및 통계 노출

---

## 구현 우선순위

| 순서 | Feature | 이유 |
|------|---------|------|
| 1 | Feature 1. 보안 장비 등록 및 관리 | 모든 기능의 기반 (device_id 참조) |
| 2 | Feature 2. 텔레메트리 데이터 수집 | 데이터 없이 분석 불가 |
| 3 | Feature 8. 커널 패킷 필터링 규칙 관리 | 수집과 병행하여 커널 모듈 개발 |
| 4 | Feature 4. 이벤트 로그 검색 및 조회 | 수집 데이터 확인/디버깅 필수 |
| 5 | Feature 3. 실시간 대시보드 | 핵심 사용자 화면 |
| 6 | Feature 5. 알림 및 임계치 관리 | 운영 필수 기능 |
| 7 | Feature 6. 위협 분석 및 통계 | 부가 분석 기능 |
| 8 | Feature 7. 보고서 생성 | 마지막 단계 |

---

## 기술 참고사항

- **BE**: FastAPI + SQLAlchemy + SQLite (기존 스택 유지)
- **FE**: Next.js 14 + TypeScript + Tailwind CSS (기존 스택 유지)
- **Kernel**: C 기반 Netfilter 커널 모듈, Netlink 소켓으로 userspace 통신
- **실시간 통신**: SSE (Server-Sent Events) 또는 WebSocket
- **차트 라이브러리**: Recharts 또는 Chart.js (FE)
