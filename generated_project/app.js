(function() {
    // Obtain references to DOM elements
    const display = document.getElementById('display');
    const buttons = document.querySelectorAll('.btn');

    // Store the ongoing input string
    let currentExpression = '';

    // Utility functions
    function updateDisplay() {
        display.value = currentExpression || '0';
    }

    function appendCharacter(char) {
        currentExpression += char;
        updateDisplay();
    }

    function clearAll() {
        currentExpression = '';
        updateDisplay();
    }

    function evaluateExpression() {
        try {
            // Use Function constructor for safe eval of arithmetic only
            // Trim any trailing operators to avoid syntax errors
            const sanitized = currentExpression.replace(/[^0-9+\-*/.]/g, '');
            const result = Function('return ' + sanitized)();
            currentExpression = String(result);
        } catch (e) {
            currentExpression = 'Error';
        }
        updateDisplay();
    }

    // Event handler for button clicks
    function handleButtonClick(event) {
        const target = event.target;
        const value = target.dataset.value;
        const operator = target.dataset.operator;

        // Digits and decimal point
        if (value && /^[0-9.]$/.test(value)) {
            appendCharacter(value);
            return;
        }

        // Operators defined via data-operator attribute
        if (operator) {
            switch (operator) {
                case 'clear':
                    clearAll();
                    break;
                case 'equals':
                    evaluateExpression();
                    break;
                case 'add':
                case 'subtract':
                case 'multiply':
                case 'divide':
                    const opMap = {
                        add: '+',
                        subtract: '-',
                        multiply: '*',
                        divide: '/'
                    };
                    appendCharacter(opMap[operator]);
                    break;
                default:
                    // No action for unknown operators
                    break;
            }
            return;
        }

        // Equals button may not have data-operator; fallback to class check
        if (target.classList.contains('equals')) {
            evaluateExpression();
            return;
        }
    }

    // Attach click listeners to all buttons
    buttons.forEach(btn => btn.addEventListener('click', handleButtonClick));

    // Keyboard support
    function handleKeyPress(e) {
        const key = e.key;
        if (/^[0-9.]$/.test(key)) {
            appendCharacter(key);
        } else if (key === '+') {
            appendCharacter('+');
        } else if (key === '-') {
            appendCharacter('-');
        } else if (key === '*') {
            appendCharacter('*');
        } else if (key === '/') {
            appendCharacter('/');
        } else if (key === 'Enter' || key === '=') {
            evaluateExpression();
        } else if (key === 'Escape' || key.toLowerCase() === 'c') {
            clearAll();
        }
    }

    document.addEventListener('keydown', handleKeyPress);

    // Initialize display
    updateDisplay();
})();