// 나대용의 기본 수리. 망치에서 날아온 널빤지가 0.4초에 선체에 붙는다.
const FXN = (() => {
  const INK = '#1A2140', GOLD = '#FFC42E';
  const PLUS = [-3,-9, 3,-9, 3,-3, 9,-3, 9,3, 3,3, 3,9, -3,9, -3,3, -9,3, -9,-3, -3,-3];
  const STAR = [0,-10, 2,-2, 8,0, 2,2, 0,10, -2,2, -8,0, -2,-2];

  // 꼭짓점들을 이어 색을 채우고 둥근 먹선을 두른다.
  function shape(c, points, color, width) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.lineWidth = width;
    c.stroke();
  }

  // 금빛 모서리와 나뭇결, 양끝의 쇠못을 그린다.
  function plank(c) {
    shape(c, [-21,-7, 21,-8, 22,7, -20,8], GOLD, 3.5);
    c.fillStyle = '#E0A765';
    c.fillRect(-18, -3, 37, 8);
    c.fillStyle = '#FFF0A0';
    c.fillRect(-18, -5, 35, 2);
    c.fillStyle = '#B4713A';
    c.fillRect(-9, 1, 16, 2);
    c.lineWidth = 2;
    c.fillStyle = '#A9AFBD';
    for (const x of [-14, 14]) {
      c.beginPath();
      c.arc(x, 0, 3, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
  }

  const mend = {
    dur: .75,
    // 단계에 따라 널빤지를 한 장씩 늘리고 수리 직후 더하기 표시를 띄운다.
    draw(c, t, { x0, y0, x, y, h, lv = 1, calm }) {
      if (t <= 0 || t >= .75) return;
      const q = Math.min(1, t / .4), u = Math.max(0, (t - .4) / .35);
      const k = h / 82, cy = y - h * .38;
      c.save();
      c.lineJoin = 'round';
      c.strokeStyle = INK;
      c.globalAlpha *= Math.min(1, t / .045, (1 - u) * 3);
      for (let i = 0; i < lv; i++) {
        const row = i - (lv - 1) / 2;
        const arc = h * (calm ? .35 : .65) * 4 * q * (1 - q);
        const pop = calm ? 0 : .18 * Math.max(0, 1 - u * 5);
        const s = k * .7 * (.65 + .35 * q + pop * q ** 10) * (1 - u ** 3);
        c.save();
        c.translate(x0 + (x - x0 + row * 4 * k) * q, y0 + (cy - y0 + row * 12 * k) * q - arc);
        c.rotate(-.12 + (calm ? 0 : (1 - q) * 2.4));
        c.scale(s, s);
        plank(c);
        c.restore();
      }
      if (u > 0) {
        for (let i = 0; i < 3; i++) {
          const star = i === 2;
          const s = k * (star ? (.6 + lv * .18) * (calm ? .55 : 1) : i ? .63 : .94)
            * Math.min(1, u * 5, (1 - u) * 4);
          c.save();
          c.translate(x + [-7, 11, 21][i] * k, cy - k * ([24, 18, 3][i] + u * (star ? 9 : 29)));
          c.scale(s, s);
          shape(c, star ? STAR : PLUS, i ? GOLD : '#65ED89', 2.5);
          c.restore();
        }
      }
      c.restore();
    }
  };
  return { mend };
})();
