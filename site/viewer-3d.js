// 3D教材の上部目次。通信できない場合も胸腔内解剖へのリンクを残す。
(async () => {
  const host = document.getElementById('nav-placeholder');
  if (host?.dataset.source !== 'nav.html' || location.protocol === 'file:') return;
  try {
    const response = await fetch(host.dataset.source, {mode: 'same-origin', cache: 'no-cache'});
    if (!response.ok) throw new Error();
    const template = document.createElement('template');
    template.innerHTML = await response.text();
    const content = template.content;
    const nav = content.querySelector('#lungatlas-nav');
    const button = nav?.querySelector('#nav-hamburger');
    if (!button || !nav.querySelector('#nav-anatomy')) throw new Error();
    for (const a of nav.querySelectorAll('a[href^="/lungatlas/"]')) {
      a.href = new URL(a.getAttribute('href').slice('/lungatlas/'.length), location.href);
    }
    if (location.pathname.endsWith('/lung-ct.html')) {
      nav.querySelector('#nav-anatomy').classList.add('active');
      nav.querySelector('#nav-lung-ct')?.classList.add('active');
    }
    const note = content.querySelector('.disclaimer-footer');
    if (note) {
      const previous = document.querySelector('.disclaimer-footer');
      if (previous) previous.replaceWith(note);
      else document.body.append(note);
    }
    const style = content.querySelector('style');
    if (style) document.head.prepend(style);
    host.replaceWith(nav);
    const links = nav.querySelector('.nav-links');
    links.id = 'viewer-menu';
    button.setAttribute('aria-controls', links.id);
    new MutationObserver(() => {
      button.setAttribute('aria-label', button.getAttribute('aria-expanded') === 'true'
        ? 'メニューを閉じる' : 'メニューを開く');
    }).observe(button, {attributes: true, attributeFilter: ['aria-expanded']});
    nav.addEventListener('keydown', e => {
      if (e.key === 'Escape' && links.classList.contains('is-open')) {
        e.stopPropagation();
        button.click();
        button.focus();
      }
    });
    const mobile = document.createElement('script');
    mobile.src = 'mobile.js';
    document.body.append(mobile);
  } catch {
    console.warn('共通の目次を読み込めませんでした。');
  }
})();

// 右上葉と肺門・縦隔で操作の起点を OrbitControls の注視点に揃える。
// ブラウザ自体のズーム等は、各ビューアのショートカットに渡さない。
document.querySelector('.viewer-frame')?.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey || e.altKey) && e.target.matches('canvas')) e.stopPropagation();
}, true);

window.bindOrbitKeys = (canvas, camera, controls, THREE, name, home, changed = () => {}) => {
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', name + '。矢印で回転、Shiftと矢印で移動、プラスとマイナスで拡大縮小、Homeで全体に戻す');
  canvas.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.key === 'Home') {
      e.preventDefault();
      home();
      return;
    }
    const x = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft');
    const y = Number(e.key === 'ArrowUp') - Number(e.key === 'ArrowDown');
    const scale = ['+', '='].includes(e.key) ? 1 / 1.1 : e.key === '-' ? 1.1 : 1;
    if (!x && !y && scale === 1) return;
    e.preventDefault();
    changed();
    const offset = camera.position.clone().sub(controls.target);
    if (e.shiftKey && (x || y)) {
      const half = camera.isOrthographicCamera ? camera.top : offset.length() * Math.tan(camera.fov * Math.PI / 360);
      const step = half * .1 / camera.zoom;
      const delta = new THREE.Vector3(x, y, 0).applyQuaternion(camera.quaternion).multiplyScalar(step);
      controls.target.add(delta);
      camera.position.add(delta);
    } else if (camera.isOrthographicCamera && scale !== 1) {
      camera.zoom = THREE.MathUtils.clamp(camera.zoom / scale, controls.minZoom, controls.maxZoom);
      camera.updateProjectionMatrix();
    } else {
      const orbit = new THREE.Spherical().setFromVector3(offset);
      orbit.theta += x * .1;
      orbit.phi = THREE.MathUtils.clamp(orbit.phi - y * .1, .01, Math.PI - .01);
      orbit.radius = THREE.MathUtils.clamp(orbit.radius * scale, controls.minDistance, controls.maxDistance);
      camera.position.setFromSpherical(orbit).add(controls.target);
    }
    controls.update();
  });
};
