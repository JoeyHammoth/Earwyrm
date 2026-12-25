import mermaid from '../vendor/mermaid/mermaid.esm.min.mjs';
for (const code of document.querySelectorAll('pre > code.language-mermaid')) {
  const div = document.createElement('div');
  div.className = 'mermaid'; div.textContent = code.textContent;
  code.parentElement.replaceWith(div);
}
mermaid.initialize({ startOnLoad: false, securityLevel: 'strict',
  theme: matchMedia('(prefers-color-scheme: light)').matches ? 'default' : 'dark' });
await mermaid.run();
