// Calculator class definition
class Calculator {
    add(a, b) {
        return a + b;
    }
    subtract(a, b) {
        return a - b;
    }
    multiply(a, b) {
        return a * b;
    }
    divide(a, b) {
        if (b === 0) {
            // Handle division by zero gracefully
            return 'Error';
        }
        return a / b;
    }
}

// Singleton instance
const calculator = new Calculator();

// ----------------------- UI Logic -----------------------

// Grab DOM elements
const displayElement = document.getElementById('display');
const allButtons = document.querySelectorAll('button');

// Internal state
let currentInput = '';
let storedOperand = null; // number
let pendingOperation = null; // string representing operation ('add', 'subtract', etc.)

/**
 * Updates the calculator display.
 * @param {string} value - The value to show on the display.
 */
function updateDisplay(value) {
    displayElement.value = value;
}

/**
 * Handles digit (or decimal point) input.
 * @param {string} digit - The digit character to append.
 */
function handleDigit(digit) {
    // Prevent multiple leading zeros
    if (digit === '0' && currentInput === '0') return;
    // Prevent multiple decimals
    if (digit === '.' && currentInput.includes('.')) return;
    currentInput += digit;
    updateDisplay(currentInput);
}

/**
 * Handles an operation button press.
 * @param {string} op - The operation identifier (add, subtract, multiply, divide, equals).
 */
function handleOperation(op) {
    if (op === 'equals') {
        computeResult();
        return;
    }
    // If there is already a pending operation and we have a current input,
    // compute intermediate result first.
    if (pendingOperation && currentInput !== '') {
        computeResult();
    }
    // Store the operand for the next operation
    if (currentInput !== '') {
        storedOperand = parseFloat(currentInput);
    }
    pendingOperation = op;
    currentInput = '';
}

/**
 * Performs the stored operation using the Calculator instance and updates the UI.
 */
function computeResult() {
    if (pendingOperation === null || currentInput === '' || storedOperand === null) {
        return; // Nothing to compute
    }
    const currentOperand = parseFloat(currentInput);
    let result;
    switch (pendingOperation) {
        case 'add':
            result = calculator.add(storedOperand, currentOperand);
            break;
        case 'subtract':
            result = calculator.subtract(storedOperand, currentOperand);
            break;
        case 'multiply':
            result = calculator.multiply(storedOperand, currentOperand);
            break;
        case 'divide':
            result = calculator.divide(storedOperand, currentOperand);
            break;
        default:
            return;
    }
    // Handle division by zero error string
    if (result === 'Error') {
        updateDisplay('Error');
        // Reset state after error
        clearAll();
        return;
    }
    // Prepare for possible further chaining
    currentInput = result.toString();
    storedOperand = null;
    pendingOperation = null;
    updateDisplay(currentInput);
}

/**
 * Resets all internal state and clears the display.
 */
function clearAll() {
    currentInput = '';
    storedOperand = null;
    pendingOperation = null;
    updateDisplay('');
}

/**
 * Central button click handler.
 * Determines whether the click was on a digit or operation button.
 */
function handleButtonClick(event) {
    const target = event.target;
    // Some buttons may not have dataset properties (e.g., clear button)
    const digit = target.dataset.digit || target.dataset.value; // fallback to data-value used in HTML
    const operation = target.dataset.operation;

    if (digit !== undefined) {
        handleDigit(digit);
    } else if (operation) {
        handleOperation(operation);
    }
}

// Add a generic "btn" class to all buttons for selector compatibility
allButtons.forEach(btn => btn.classList.add('btn'));

// Attach event listeners as per specification
document.querySelectorAll('.btn').forEach(btn => btn.addEventListener('click', handleButtonClick));
const clearBtn = document.getElementById('clear');
if (clearBtn) {
    clearBtn.addEventListener('click', clearAll);
}

// ----------------------- Keyboard Support -----------------------
function handleKeydown(e) {
    const key = e.key;
    if (key >= '0' && key <= '9') {
        handleDigit(key);
    } else if (key === '.') {
        handleDigit('.');
    } else if (key === '+' || key === '-') {
        handleOperation(key === '+' ? 'add' : 'subtract');
    } else if (key === '*') {
        handleOperation('multiply');
    } else if (key === '/') {
        handleOperation('divide');
    } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        computeResult();
    } else if (key === 'Backspace') {
        // Simple backspace handling
        currentInput = currentInput.slice(0, -1);
        updateDisplay(currentInput);
    } else if (key === 'Escape') {
        clearAll();
    }
}
window.addEventListener('keydown', handleKeydown);

// Initialise display
clearAll();
