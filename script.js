document.addEventListener('DOMContentLoaded', () => {
    // ─── ELEMENT REFS ───
    const display        = document.getElementById('calcDisplay');
    const exprDisplay    = document.getElementById('calcExpression');
    const modeHint       = document.getElementById('modeHint');
    const modeBadge      = document.getElementById('modeBadge');
    const modePanel      = document.getElementById('modePanel');
    const mainGrid       = document.getElementById('mainGrid');
    const displaySection = document.querySelector('.display-section');
    const sidebar        = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    const hamburgerBtn   = document.getElementById('hamburgerBtn');
    const sidebarClose   = document.getElementById('sidebarClose');
    const mainContent    = document.getElementById('mainContent');
    const themeCheckbox  = document.getElementById('themeCheckbox');
    const splashScreen   = document.getElementById('splashScreen');
    const splashCalc     = document.getElementById('splashCalc');
    const layoutRoot     = document.getElementById('layoutRoot');

    let expression  = "";
    let currentMode = null;

    // ─── SPLASH SEQUENCE ───
    setTimeout(() => splashCalc.classList.add('reveal'), 400);
    setTimeout(() => {
        splashScreen.classList.add('fade-out');
        layoutRoot.style.transition = 'opacity 0.6s ease';
        layoutRoot.style.opacity    = '1';

        // Stagger buttons in
        mainGrid.querySelectorAll('.calc-btn').forEach((btn, i) => {
            btn.classList.add('btn-stagger');
            btn.style.animationDelay = `${0.04 + i * 0.022}s`;
        });

        setTimeout(() => splashScreen.remove(), 700);
    }, 2200);

    // ─── THEME ───
    const savedTheme = localStorage.getItem('calcg-theme') || 'light';
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeCheckbox.checked = true;
    }
    themeCheckbox.addEventListener('change', () => {
        const theme = themeCheckbox.checked ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('calcg-theme', theme);
    });

    // ─── SIDEBAR OPEN / CLOSE ───
    function openSidebar() {
        sidebar.classList.add('open');
        sidebarOverlay.classList.add('active');
        hamburgerBtn.classList.add('active');
        mainContent.classList.add('shifted');
    }

    function closeSidebar() {
        sidebar.classList.remove('open');
        sidebarOverlay.classList.remove('active');
        hamburgerBtn.classList.remove('active');
        mainContent.classList.remove('shifted');
    }

    hamburgerBtn.addEventListener('click', () => {
        sidebar.classList.contains('open') ? closeSidebar() : openSidebar();
    });
    sidebarClose.addEventListener('click', closeSidebar);
    sidebarOverlay.addEventListener('click', closeSidebar);

    // ─── ABOUT MODAL ───
    const aboutBtn     = document.getElementById('aboutBtn');
    const aboutOverlay = document.getElementById('aboutOverlay');
    const aboutClose   = document.getElementById('aboutClose');

    aboutBtn.addEventListener('click', () => aboutOverlay.classList.add('open'));
    aboutClose.addEventListener('click', () => aboutOverlay.classList.remove('open'));
    aboutOverlay.addEventListener('click', (e) => {
        if (e.target === aboutOverlay) aboutOverlay.classList.remove('open');
    });

    // ─── MODE DEFINITIONS ───
    const modes = {
        fractions:      { label: 'Fractions',      hint: '⁄ FRACTIONS MODE',      buttons: [{ label: 'a/b', val: '/' }, { label: '½', val: '1/2' }, { label: '¼', val: '1/4' }, { label: '¾', val: '3/4' }, { label: '⅓', val: '1/3' }, { label: '⅔', val: '2/3' }] },
        percentages:    { label: 'Percentages',    hint: '% PERCENTAGES MODE',     buttons: [{ label: 'x%', val: '/100' }, { label: '% of', val: '*' }, { label: '+ %', val: '+' }, { label: '- %', val: '-' }] },
        exponentiation: { label: 'Exponentiation', hint: 'xⁿ EXPONENTIATION MODE', buttons: [{ label: 'x²', val: '^2' }, { label: 'x³', val: '^3' }, { label: 'xⁿ', val: '^' }, { label: '2^x', val: '2^' }, { label: 'e^x', val: 'e^' }, { label: '10^x', val: '10^' }] },
        roots:          { label: 'Roots',          hint: '√ ROOTS MODE',           buttons: [{ label: '√x', val: 'sqrt(' }, { label: '³√x', val: 'cbrt(' }, { label: 'ⁿ√x', val: 'nthRoot(' }, { label: 'x^½', val: '^(1/2)' }, { label: 'x^⅓', val: '^(1/3)' }] },
        logarithms:     { label: 'Logarithms',     hint: 'log LOGARITHMS MODE',    buttons: [{ label: 'log', val: 'log10(' }, { label: 'ln', val: 'log(' }, { label: 'log₂', val: 'log2(' }, { label: '10^x', val: '10^' }, { label: 'e^x', val: 'e^' }] },
        derivatives:    { label: 'Derivatives',    hint: 'd/dx DERIVATIVES MODE',  buttons: [{ label: 'derivative(', val: 'derivative(' }, { label: 'd/dx sin', val: 'derivative(sin(x),x)' }, { label: 'd/dx cos', val: 'derivative(cos(x),x)' }, { label: 'd/dx ln', val: 'derivative(log(x),x)' }] },
        integrals:      { label: 'Integrals',      hint: '∫ INTEGRALS MODE',       buttons: [{ label: 'sin(', val: 'sin(' }, { label: 'cos(', val: 'cos(' }, { label: 'e^x', val: 'e^' }, { label: '1/x', val: '1/x' }] },
        equations:      { label: 'Equations',      hint: '= EQUATION SOLVER',      buttons: [{ label: 'x²+bx', val: 'x^2+' }, { label: 'solve(', val: 'solve(' }, { label: 'simplify(', val: 'simplify(' }, { label: 'x', val: 'x' }] },
        matrices:       { label: 'Matrices',       hint: '⊞ MATRIX MODE',          buttons: [{ label: '[[', val: '[[' }, { label: ']]', val: ']]' }, { label: '], [', val: '], [' }, { label: 'det(', val: 'det(' }, { label: 'inv(', val: 'inv(' }, { label: 'transpose(', val: 'transpose(' }] },
        trigonometry:   { label: 'Trigonometry',   hint: '∠ TRIG MODE',            buttons: [{ label: 'sin(', val: 'sin(' }, { label: 'cos(', val: 'cos(' }, { label: 'tan(', val: 'tan(' }, { label: 'asin(', val: 'asin(' }, { label: 'acos(', val: 'acos(' }, { label: 'atan(', val: 'atan(' }, { label: 'π', val: 'pi' }, { label: 'rad→°', val: '*(180/pi)' }] }
    };

    function applyMode(modeKey) {
        const mode = modes[modeKey];
        if (!mode) return;
        currentMode = modeKey;

        modeBadge.textContent = mode.label;
        modeHint.textContent  = mode.hint;

        // Animate badge
        modeBadge.classList.remove('pop'); void modeBadge.offsetWidth; modeBadge.classList.add('pop');

        // Build mode panel buttons
        modePanel.innerHTML = `<div class="mode-panel-title">${mode.label} — Quick Insert</div><div class="mode-panel-grid"></div>`;
        const grid = modePanel.querySelector('.mode-panel-grid');
        mode.buttons.forEach(b => {
            const btn = document.createElement('button');
            btn.className   = 'calc-btn btn-scientific';
            btn.textContent = b.label;
            btn.addEventListener('click', () => appendToExpression(b.val));
            grid.appendChild(btn);
        });
        modePanel.classList.add('open');

        // Highlight active sidebar item
        document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
        const activeItem = document.querySelector(`.sidebar-item[data-mode="${modeKey}"]`);
        if (activeItem) activeItem.classList.add('active');

        closeSidebar();
    }

    document.querySelectorAll('.sidebar-item').forEach(item => {
        item.addEventListener('click', () => applyMode(item.getAttribute('data-mode')));
    });

    // ─── MATH LOGIC ───
    function updateDisplay() {
        display.value = expression || '0';
        exprDisplay.textContent = expression;
    }

    function appendToExpression(val) {
        if (expression === 'Error') expression = '';
        if (expression === '0' && '0123456789'.includes(val)) expression = '';
        expression += val;
        updateDisplay();
    }

    function evaluate() {
        if (!expression) return;
        try {
            const result = math.evaluate(expression);
            expression = math.format(result, { precision: 14 }).toString();
            updateDisplay();
            exprDisplay.textContent = '';
            display.classList.remove('pop'); void display.offsetWidth; display.classList.add('pop');
        } catch (e) {
            displaySection.classList.add('error');
            display.value = 'Error';
            setTimeout(() => {
                displaySection.classList.remove('error');
                expression = '';
                updateDisplay();
            }, 1200);
        }
    }

    // ─── BUTTON LISTENERS ───
    mainGrid.querySelectorAll('.calc-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const val    = btn.getAttribute('data-val');
            const action = btn.getAttribute('data-action');
            if (action) {
                switch (action) {
                    case 'clear':
                        expression = '';
                        modeBadge.textContent = 'Standard';
                        modeHint.textContent  = '';
                        modePanel.classList.remove('open');
                        currentMode = null;
                        document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
                        break;
                    case 'backspace': expression = expression.slice(0, -1); break;
                    case 'negate':    expression = expression.startsWith('-') ? expression.slice(1) : '-' + expression; break;
                    case 'swap':      expression = expression.split('').reverse().join(''); break;
                    case '=':         evaluate(); return;
                }
                updateDisplay();
            } else if (val) {
                appendToExpression(val);
            }
        });
    });
});
