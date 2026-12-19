/* Small helpers shared by plan.html and kit.html. */
(function () {
  'use strict';

  // Build an element. Text always goes in as text, never as HTML, unless you pass innerHTML yourself.
  function el(tag, props, children) {
    const e = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      if (k === 'class') e.className = props[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), props[k]);
      else if (k in e && k !== 'list') e[k] = props[k];
      else e.setAttribute(k, props[k]);
    });
    [].concat(children === undefined ? [] : children).forEach(function (c) { if (c !== null) e.append(c); });
    return e;
  }
  function read(key, other) {
    try { return JSON.parse(localStorage.getItem(key)) || other; } catch (e) { return other; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }

  window.PhotoPage = { el: el, read: read, write: write };
})();
