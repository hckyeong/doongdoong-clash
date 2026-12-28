// 유물 카드 자료. 사진마다 소장처와 이용 조건을 함께 적는다. credit은 화면에 그대로 나온다.
const RELICS = (() => {
  const a = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`, KOGL = a('https://www.kogl.or.kr/info/licenseType1.do', '공공누리 제1유형'), GG = a('https://www.gogung.go.kr', 'www.gogung.go.kr');
  return {
    sea1: { img: 'photo_panokseon', name: '판옥선 옛 그림', kid: '노 젓는 사람은 아래층에, 싸우는 군사는 위층에 탄 큰 배예요.', credit: `${a('https://www.gogung.go.kr/gogung/pgm/psgudMng/view.do?psgudSn=366503&menuNo=800065', '「수군조련도 10폭 병풍」')}의 일부, 국립고궁박물관 소장(${GG}), ${KOGL}` },
    sea2: { img: 'photo_cheonja', name: '천자총통', kid: '조선 화포 가운데 가장 큰 대포예요. 쇠 날개를 단 커다란 화살도 쏘았어요.', credit: `${a('https://www.museum.go.kr/MUSEUM/contents/M0502000000.do?schM=view&searchId=search&relicId=4635', '천자총통')}, 국립진주박물관 소장, 사진 국립중앙박물관, ${KOGL}` },
    sea3: { img: 'photo_geobukseon', name: '거북선 옛 그림', kid: '판옥선 위에 덮개를 씌운 배예요. 용머리도 달려 있어요.', credit: `${a('https://commons.wikimedia.org/wiki/File:Geobukseon2.jpg', '『이충무공전서』(1795) 전라좌수영귀선')}, 일본 국립국회도서관 소장, 퍼블릭 도메인` },
    land1: { img: 'photo_gakgung', name: '각궁', kid: '물소 뿔을 붙여 만든 활이에요. 크기는 작아도 화살이 멀리 날아가요.', credit: `${a('https://www.gogung.go.kr/gogung/pgm/psgudMng/view.do?psgudSn=370166&menuNo=800065', '각궁')}, 국립고궁박물관 소장(${GG}), ${KOGL}` },
    land2: { img: 'photo_bigyeok', name: '비격진천뢰', kid: '떨어지고 나서 조금 기다렸다가 펑 터지는 쇠공이에요.', credit: `${a('https://www.heritage.go.kr/heri/cul/imgHeritage.do?ccimId=6323017&ccbaKdcd=12&ccbaAsno=0008600000000&ccbaCtcd=11', '비격진천뢰')}, 국립고궁박물관 소장, 국가유산청 국가유산포털(${a('https://www.heritage.go.kr', 'www.heritage.go.kr')}), ${KOGL}` },
    land3: { img: 'photo_singijeon', name: '신기전 화차', kid: '로켓처럼 나는 화살을 수레에 100개까지 꽂고 쏘았어요.', credit: `${a('https://commons.wikimedia.org/wiki/File:Hwacha-Shinkigeon_Style.jpg', '신기전기 화차(복원품)')}, 사진 Kang Byeong Kee, ${a('https://creativecommons.org/licenses/by/3.0/', 'CC BY 3.0')}, Wikimedia Commons` }
  };
})();
