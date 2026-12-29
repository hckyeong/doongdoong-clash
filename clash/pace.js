// 그리는 크기 조절. 50장마다 한 장에 걸린 평균 시간(초)을 받아 크기 배율(1이 가장 또렷함)을 돌려준다.
// 느리면 한 단계 낮추고, 한동안 넉넉하면 한 단계 올린다. 올렸다가 바로 느려지면 다음에는 세 배 오래 기다린다.
// 저전력 모드처럼 기기가 초당 30장으로 묶어 둔 때는 낮춰도 빨라지지 않는다. 그때는 낮추기 전 크기로 돌려놓고 30장을 기준으로 본다.
const PACE = () => {
  let scale = 1, slow = 1 / 45, still = 0, from = 1, easy = 0, wait = 8, risen = 0;
  return (avg, low) => {
    const full = slow < 1 / 30;   // 아직 60장을 기준으로 보는 중
    if (avg > slow) {
      easy = 0; if (risen) { wait = Math.min(200, wait * 3); risen = 0; }
      still = full && avg > 1 / 32 && avg < 1 / 28 ? still + 1 : 0;
      if (still === 1) from = scale;
      if (still > 2) { scale = from; slow = 1 / 27; still = 0; } else if (scale > low) scale *= 0.8;
    } else {
      still = 0; if (risen) risen--; if (avg < 1 / 50) slow = 1 / 45;
      easy = avg < (full ? 1 / 55 : 1 / 29) ? easy + 1 : 0;
      if (scale < 1 && easy >= wait) { scale = Math.min(1, scale / 0.8); if (scale > 0.99) scale = 1; easy = 0; risen = 3; }
    }
    return scale;
  };
};
// 초당 60장 제한. 144Hz 같은 빠른 모니터에서 다음 장면을 그릴 때가 됐는지 알려 준다. 화면 신호는 조금씩 어긋나서 4ms까지는 일찍 그려도 된다
const SIXTY = () => { let due = 0; return now => { if (now < due - 4) return false; due = (now - due > 50 ? now : due) + 1000 / 60; return true; }; };
if (typeof module !== 'undefined') module.exports = PACE;
