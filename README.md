# 둥둥 쾅! 임진왜란

![둥둥 쾅! 임진왜란 표지](concept/web/share.jpg)

임진왜란의 조선 무기와 장수로 일본군 진영을 무너뜨리는 웹 게임입니다. 길 없이 양쪽이 바로 맞붙습니다. Three.js로 만들었고, 설치 없이 브라우저에서 바로 돌아갑니다.

![3단계 성이 신기전을 쏘는 모습](사진/성공격.png)

**바로 하기: https://hckyeong.github.io/doongdoong-clash/**

임진왜란의 대표 전투 여덟 곳을 일어난 차례대로 싸웁니다. 전투마다 진짜 사진과 이야기, 깜짝 퀴즈가 먼저 나옵니다.

| 차례 | 전투 | 때(음력) | 이 전투만의 장치 |
|---|---|---|---|
| 1 | 옥포 해전 | 1592년 5월 | 배우는 첫 싸움 |
| 2 | 정암진 전투 | 1592년 5월 | 늪에 빠진 적을 의병이 덮침 |
| 3 | 한산도 대첩 | 1592년 7월 | 꾀어낸 적을 학익진으로 감쌈 |
| 4 | 진주성 대첩 | 1592년 10월 | 140초 동안 성 지키기 |
| 5 | 평양성 탈환 | 1593년 1월 | 2단계로 시작하는 적의 성, 승병 지원 |
| 6 | 행주대첩 | 1593년 2월 | 아홉 번의 공격 막기 |
| 7 | 명량대첩 | 1597년 9월 | 중간에 바뀌는 물살 |
| 8 | 노량해전 | 1598년 11월 | 옆 배로 옮는 불 |

## 하는 법

1. 적을 물리쳐 군량을 모읍니다. 센 적일수록 많이 줍니다.
2. 추천 표시를 참고해 병사와 장수를 내보냅니다. 한 번에 나와 있는 병사는 두 나라 모두 열다섯 부대까지입니다.
3. 병사 강화 단추 하나로 모든 병사를, 성 강화 단추로 우리 성을 3단계까지 강화합니다. 일본군도 함께 강해집니다.
   장수는 싸움에서 모은 별로 싸움 밖에서 키웁니다. 별로 필살기를 해방하고, 강화에 쓴 별은 언제든 돌려받습니다. 새 장수도 별 3개로 뽑습니다. 이기면 별을 셋까지 받고, 보통은 하나, 어려움은 둘을 더 받습니다. 이미 이긴 전투를 다시 이기면 둘 적게 받습니다(적어도 하나).
4. 성이 크게 다치면 성문을 열고 되받아칩니다. 일본군도 똑같이 되받아칩니다.
5. 밀리면 **후퇴**(징)를 눌러 모두 성 앞으로 물러났다가 함께 다시 나갑니다.
6. 고른 장수의 수만큼 일본 장수가 나옵니다. 체력은 우리 장수와 비슷하고, 쓰러지면 쉬었다가 다시 나옵니다. 장수는 두 나라 모두 3층 누각, 2층 누각, 1층 누각 세 티어로 나뉘고, 위로 갈수록 셉니다. 우리 장수와 만나면 가위바위보로 겨룹니다. 이긴 장수는 가위바위보에서만 나오는 필살기를 씁니다. 우리가 이기면 우리 장수가, 지면 일본 장수가 씁니다. **장수 강화**에서 **스킬 보기**를 누르면 단계별 영상이 나옵니다. 스킬은 2단계로 강화하면 한 번 더 이어지고, 3단계에서는 큰 끝내기가 나옵니다.
7. 우리 성이 무너지기 전에 적 진영을 부수면 이깁니다. 진주성은 140초를 버티면, 행주산성은 아홉 번의 공격을 막고 남은 적까지 모두 물리치면 이깁니다.

첫 화면을 누르면 전투 지도가 나옵니다. **자동사냥**을 누르면 병사 내보내기와 강화를 모두 알아서 합니다. 이기면 별도 똑같이 받고, 싸우는 중에 언제든 자동과 직접을 바꿀 수 있습니다. 폰에서는 가로 화면으로 합니다.

컴퓨터 단축키: `1`~`6` 병사, `7`~`9` 장수, `Q` 병사 강화, `W` 성 강화, `Space` 북, `R` 후퇴, `A` 자동사냥, `F` 전체 화면. 가위바위보는 `1` 가위, `2` 바위, `3` 보

![와키자카와 이순신의 가위바위보](사진/가위바위보.png)

## 내 컴퓨터에서 열기

`index.html`을 브라우저로 엽니다. 인터넷이 없어도 됩니다. 글꼴(Jua, IBM Plex Sans KR)은 게임에 쓰는 글자만 담아 `font/`에 넣었습니다. 글을 고쳐 새 글자가 생기면 `python tools/font.py 원본폴더`로 다시 만듭니다.

주소 끝에 `#perf`를 붙여 열면 그 기기에서 가장 무거운 싸움을 돌려 보고 속도를 숫자로 보여 줍니다.

## 폴더

| 자리 | 내용 |
|---|---|
| `index.html` | 맞붙기 게임과 설명 |
| `clash/` | 맞붙기의 규칙(`rules.js`), 여덟 전투(`stages.js`), 전투 이야기(`battles.js`), 전투 지도(`road.js`), 화면(`view.js`), 조작(`ui.js`), 모형, 이펙트, 소리 |
| `game/` | 맞붙기가 함께 쓰는 모형과 툰 셰이딩, 그리고 길을 막는 첫 시험판(`game/index.html`) |
| `concept/web/` | 캐릭터 도안과 유물 사진 |
| `font/`, `tools/font.py` | 줄인 글꼴(SIL Open Font License)과 만드는 도구 |
| `balance/`, `clash/sim.js` | 난이도 시험 도구 |

## 난이도 시험

Node.js가 있으면 컴퓨터끼리 여러 판을 돌려 이긴 횟수를 볼 수 있습니다.

```
node clash/sim.js 60 2 0 '' sea1,land1
```

`60`은 판 수, `2`는 난이도입니다(1 쉬움, 2 보통, 3 어려움). 마지막은 전투의 이름입니다(`clash/stages.js`의 `ROAD`).

## 출처

- [Three.js](https://threejs.org) r128, MIT License
- 글꼴 [Jua](https://fonts.google.com/specimen/Jua), [IBM Plex Sans KR](https://fonts.google.com/specimen/IBM+Plex+Sans+KR), SIL Open Font License
- 게임 코드와 3D 모형, 소리, 캐릭터 도안은 AI(Claude, ChatGPT Astra)와 대화하며 만들었습니다.

전투 이야기와 도감 사진의 출처와 이용 조건은 게임 화면의 사진 밑에 함께 나옵니다(`clash/battles.js`, `clash/people.js`, `clash/things.js`).

첫 시험판부터 유물 카드에 쓴 사진:

| 파일(`concept/web/`) | 유물 | 출처와 이용 조건 |
|---|---|---|
| `photo_panokseon.webp` | 수군조련도 병풍의 일부 | [국립고궁박물관](https://www.gogung.go.kr/gogung/pgm/psgudMng/view.do?psgudSn=366503&menuNo=800065), 공공누리 제1유형 |
| `photo_cheonja.webp` | 천자총통 | 국립진주박물관 소장, 사진 [국립중앙박물관](https://www.museum.go.kr/MUSEUM/contents/M0502000000.do?schM=view&searchId=search&relicId=4635), 공공누리 제1유형 |
| `photo_gakgung.webp` | 각궁 | [국립고궁박물관](https://www.gogung.go.kr/gogung/pgm/psgudMng/view.do?psgudSn=370166&menuNo=800065), 공공누리 제1유형 |
| `photo_bigyeok.webp` | 비격진천뢰 | 국립고궁박물관 소장, [국가유산포털](https://www.heritage.go.kr), 공공누리 제1유형 |
| `photo_singijeon.webp` | 신기전 화차(복원품) | [Kang Byeong Kee](https://commons.wikimedia.org/wiki/File:Hwacha-Shinkigeon_Style.jpg), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). JPG를 WebP로 바꿨습니다 |
| `photo_geobukseon.webp` | 『이충무공전서』(1795)의 거북선 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Geobukseon2.jpg), 퍼블릭 도메인 |
