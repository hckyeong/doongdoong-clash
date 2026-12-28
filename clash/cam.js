// 맞붙기 전용 카메라. 길을 내려다볼 필요가 없어 45도에서 34도로 낮췄다. 하늘과 산이 보이면서도 싸움터가 앞뒤로 넓게 펼쳐진다.
// toonkit.js 다음, stage3d.js 앞에 붙인다. 모형과 재질은 그대로 쓴다.
(() => {
  const PITCH = 34 * Math.PI / 180, TILT = 0.24, W = 33.5, FOV = 22, stand = TK.stand;
  TK.PITCH = PITCH; TK.TILT = TILT; TK.stand = (model, tilt = TILT) => stand(model, tilt);
  TK.camera = (aspect = 16 / 9) => { const c = new THREE.PerspectiveCamera(FOV, aspect, 5, 200), dist = W / 2 / (Math.tan(FOV / 2 * Math.PI / 180) * aspect), tx = 0, ty = 1.6, tz = -0.4; c.position.set(tx, ty + Math.sin(PITCH) * dist, tz + Math.cos(PITCH) * dist); c.lookAt(tx, ty, tz); c.updateMatrixWorld(); return c; };
})();
