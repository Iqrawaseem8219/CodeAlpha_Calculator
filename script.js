
(() => {
  const screen = document.getElementById('screen');
  const preview = document.getElementById('preview');
  const keys = document.querySelector('.keys');

  let expression = '';

  function updateScreen() {
    screen.value = expression || '0';
    computePreview();
  }

  function evaluateExpression(expr) {
    if (!expr) return '';
    let jsExpr = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');

    jsExpr = jsExpr.replace(/(\d+(\.\d+)?|\.\d+)%/g, '($1/100)');

    if (!/^[0-9+\-*/().\s]+$/.test(jsExpr)) {
      throw new Error('Invalid characters in expression');
    }
    if (jsExpr.length > 300) throw new Error('Expression too long');

    const result = new Function('return (' + jsExpr + ')')();
    if (typeof result === 'number' && isFinite(result)) {
      return Math.round((result + Number.EPSILON) * 1e12) / 1e12;
    }
    throw new Error('Invalid result');
  }

  function computePreview() {
    if (!expression) {
      preview.textContent = '';
      return;
    }
    try {
      const r = evaluateExpression(expression);
      preview.textContent = '= ' + r;
    } catch (e) {
      preview.textContent = '';
    }
  }

  function applyPercentToLastNumber() {
    const match = /(\d+(\.\d+)?|\.\d+)$/.exec(expression);
    if (match) {
      const last = match[1];
      expression = expression.slice(0, -last.length) + '(' + last + '/100)';
      updateScreen();
      return true;
    }
    return false;
  }

  keys.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    const val = btn.dataset.value;
    const action = btn.dataset.action;

    if (action === 'clear') {
      expression = '';
      updateScreen();
      return;
    }

    if (action === 'delete') {
      expression = expression.slice(0, -1);
      updateScreen();
      return;
    }

    if (action === 'percent') {
      applyPercentToLastNumber();
      return;
    }

    if (action === 'equals') {
      try {
        const result = evaluateExpression(expression);
        expression = String(result);
        preview.textContent = '';
        updateScreen();
      } catch (err) {
        preview.textContent = 'Error';
      }
      return;
    }

    if (val) {
      if (expression === '0' && /^[0-9]$/.test(val)) {
        expression = val;
      } else {
        expression += val;
      }
      updateScreen();
    }
  });

  window.addEventListener('keydown', (ev) => {
    const key = ev.key;

    if (/^[0-9]$/.test(key)) {
      expression += key;
      updateScreen();
      ev.preventDefault();
      return;
    }

    const map = {
      '+': '+',
      '-': '−',
      '*': '×',
      '/': '÷',
      '.': '.',
      '(': '(',
      ')': ')'
    };

    if (map[key]) {
      expression += map[key];
      updateScreen();
      ev.preventDefault();
      return;
    }

    if (key === 'Enter' || key === '=') {
      try {
        const result = evaluateExpression(expression);
        expression = String(result);
        preview.textContent = '';
        updateScreen();
      } catch (err) {
        preview.textContent = 'Error';
      }
      ev.preventDefault();
      return;
    }

    if (key === 'Backspace') {
      expression = expression.slice(0, -1);
      updateScreen();
      ev.preventDefault();
      return;
    }

    if (key === 'Escape') {
      expression = '';
      updateScreen();
      ev.preventDefault();
      return;
    }

    if (key === '%') {
      applyPercentToLastNumber();
      ev.preventDefault();
      return;
    }
  });

  // init
  screen.value = '0';
  preview.textContent = '';
})();