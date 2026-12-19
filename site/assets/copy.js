// Copy buttons. They stay hidden without JavaScript. data-copy holds the text; data-copy-from, the id of the element to copy.
for (const b of document.querySelectorAll('[data-copy],[data-copy-from]')) {
  b.hidden = false;
  b.addEventListener('click', async () => {
    const o = b.textContent, s = b.dataset.copy ?? document.getElementById(b.dataset.copyFrom).textContent;
    try { await navigator.clipboard.writeText(s); b.textContent = b.dataset.ok; } catch { b.textContent = b.dataset.ko; }
    setTimeout(() => { b.textContent = o; }, 1600);
  });
}
