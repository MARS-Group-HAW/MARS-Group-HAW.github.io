// Teaching example only. Times are minutes after 08:00.
(() => {
  const interval = document.getElementById('interval');
  const clock = minutes => '08:' + String(minutes).padStart(2, '0');
  function update() {
    const step = Number(interval.value);
    const train = ready => Math.ceil(ready / step) * step;
    const walk = train(14);
    const bike = train(9);
    const rows = [['On platform',14,9], ['Train leaves',walk,bike], ['At work',walk+10,bike+10]];
    document.getElementById('times').innerHTML = rows.map(([label,a,b]) =>
      '<tr><th scope="row">'+label+'</th><td>'+clock(a)+'</td><td>'+clock(b)+'</td></tr>').join('');
    document.getElementById('outcome').textContent = walk === bike
      ? 'Both catch the same train. Cycling saves five minutes on the way but adds five minutes of waiting.'
      : 'Cycling gets you to work ' + (walk-bike) + ' minutes earlier. You catch the previous train.';
  }
  interval.addEventListener('change', update);
  update();
  interval.closest('.soh-tool').hidden = false;
})();
