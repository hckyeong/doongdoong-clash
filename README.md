# 둥둥 쾅! 맞붙기

![둥둥 쾅! 조선 수비대 표지](concept/web/share.jpg)

임진왜란의 조선 무기와 장수로 일본군 진영을 무너뜨리는 웹 게임입니다. 길 없이 양쪽이 바로 맞붙습니다. Three.js로 만들었고, 설치 없이 브라우저에서 바로 돌아갑니다.

![3단계 성이 신기전을 쏘는 육지 1](사진/성공격.png)

**바로 하기: https://hckyeong.github.io/doongdoong-clash/**

지금은 바다 1과 육지 1을 해 볼 수 있습니다. 판마다 조선 장수 세 명과 일본 장수 세 명이 싸웁니다.

## 하는 법

1. 적을 물리쳐 군량을 모읍니다. 센 적일수록 많이 줍니다.
2. 추천 표시를 참고해 병사와 장수를 내보냅니다.
3. 카드 아래 단추로 병사와 성을 3단계까지 강화하고, 장수의 잠긴 스킬을 해방합니다. 일본군도 함께 강해집니다.
4. 성이 크게 다치면 성문을 열고 되받아칩니다. 일본군도 똑같이 되받아칩니다.
5. 일본 장수가 한 판에 세 명 나옵니다. 우리 장수와 만나면 가위바위보로 겨룹니다.
6. 우리 성이 무너지기 전에 적 진영을 부수면 이깁니다.

첫 화면에서 왼쪽 그림을 누르면 바다, 오른쪽 그림을 누르면 육지에서 싸웁니다. **자동사냥**을 누르면 병사 내보내기와 강화를 모두 알아서 합니다. 폰에서는 가로 화면으로 합니다.

![와키자카와 이순신의 가위바위보](사진/가위바위보.png)

## 내 컴퓨터에서 열기

`index.html`을 브라우저로 엽니다. 글꼴은 Google Fonts에서 받아 옵니다.

## 폴더

| 자리 | 내용 |
|---|---|
| `index.html` | 맞붙기 게임과 설명 |
| `clash/` | 맞붙기의 규칙(`rules.js`), 화면(`view.js`), 조작(`ui.js`), 모형, 이펙트, 소리 |
| `game/` | 맞붙기가 함께 쓰는 모형과 툰 셰이딩, 그리고 길을 막는 첫 시험판(`game/index.html`) |
| `concept/web/` | 캐릭터 도안과 유물 사진 |
| `balance/`, `clash/sim.js` | 난이도 시험 도구 |

## 난이도 시험

Node.js가 있으면 컴퓨터끼리 여러 판을 돌려 이긴 횟수를 볼 수 있습니다.

```
node clash/sim.js 60 2
```

`60`은 판 수, `2`는 난이도입니다(1 쉬움, 2 보통, 3 어려움).

## 출처

- [Three.js](https://threejs.org) r128, MIT License
- 글꼴 [Jua](https://fonts.google.com/specimen/Jua), [IBM Plex Sans KR](https://fonts.google.com/specimen/IBM+Plex+Sans+KR), SIL Open Font License
- 게임 코드와 3D 모형, 소리, 캐릭터 도안은 AI(Claude, ChatGPT Astra)와 대화하며 만들었습니다.

첫 시험판의 유물 카드에 쓴 사진:

| 파일(`concept/web/`) | 유물 | 출처와 이용 조건 |
|---|---|---|
| `photo_panokseon.webp` | 수군조련도 병풍의 일부 | [국립고궁박물관](https://www.gogung.go.kr/gogung/pgm/psgudMng/view.do?psgudSn=366503&menuNo=800065), 공공누리 제1유형 |
| `photo_cheonja.webp` | 천자총통 | 국립진주박물관 소장, 사진 [국립중앙박물관](https://www.museum.go.kr/MUSEUM/contents/M0502000000.do?schM=view&searchId=search&relicId=4635), 공공누리 제1유형 |
| `photo_gakgung.webp` | 각궁 | [국립고궁박물관](https://www.gogung.go.kr/gogung/pgm/psgudMng/view.do?psgudSn=370166&menuNo=800065), 공공누리 제1유형 |
| `photo_bigyeok.webp` | 비격진천뢰 | 국립고궁박물관 소장, [국가유산포털](https://www.heritage.go.kr), 공공누리 제1유형 |
| `photo_singijeon.webp` | 신기전 화차(복원품) | [Kang Byeong Kee](https://commons.wikimedia.org/wiki/File:Hwacha-Shinkigeon_Style.jpg), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). JPG를 WebP로 바꿨습니다 |
| `photo_geobukseon.webp` | 『이충무공전서』(1795)의 거북선 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Geobukseon2.jpg), 퍼블릭 도메인 |
