const form = document.getElementById('form');
const list = document.getElementById('list');
const emptyMessage = document.getElementById('empty');
const filter = document.getElementById('filter');
const fieldNames = ['description', 'amount', 'type', 'category', 'date'];

function getData(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (e) {
    return null;
  }
}

function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.log('Could not save data');
  }
}

let transactions = getData('transactions') || [];

function formatMoney(number) {
  return '₹' + number.toFixed(2);
}

function validateForm(values) {
  let valid = true;

  fieldNames.forEach((name) => {
    document.getElementById(name + 'Error').textContent = '';
  });

  if (values.description.trim() === '') {
    document.getElementById('descriptionError').textContent = 'Please enter a description';
    valid = false;
  }

  if (values.amount === '' || Number(values.amount) <= 0) {
    document.getElementById('amountError').textContent = 'Enter an amount greater than 0';
    valid = false;
  }

  if (values.type === '') {
    document.getElementById('typeError').textContent = 'Please select a type';
    valid = false;
  }

  if (values.category === '') {
    document.getElementById('categoryError').textContent = 'Please select a category';
    valid = false;
  }

  if (values.date === '') {
    document.getElementById('dateError').textContent = 'Please choose a date';
    valid = false;
  }

  return valid;
}

function getTotal(type) {
  return transactions
    .filter((item) => item.type === type)
    .reduce((sum, item) => sum + item.amount, 0);
}

function showSummary() {
  const income = getTotal('income');
  const expense = getTotal('expense');
  document.getElementById('income').textContent = formatMoney(income);
  document.getElementById('expense').textContent = formatMoney(expense);
  document.getElementById('balance').textContent = formatMoney(income - expense);
}

function showList() {
  list.innerHTML = '';

  const shown = transactions.filter((item) => {
    return filter.value === 'all' || item.type === filter.value;
  });

  emptyMessage.style.display = shown.length === 0 ? 'block' : 'none';

  shown.forEach((item) => {
    const li = document.createElement('li');
    li.className = item.type;

    const info = document.createElement('div');
    const title = document.createElement('strong');
    const details = document.createElement('small');
    title.textContent = item.description;
    details.textContent = item.category + ' - ' + item.date;
    info.append(title, details);

    const money = document.createElement('span');
    money.className = 'money';
    money.textContent = (item.type === 'income' ? '+' : '-') + formatMoney(item.amount);

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete';
    deleteBtn.textContent = 'Delete';
    deleteBtn.dataset.id = item.id;

    li.append(info, money, deleteBtn);
    list.appendChild(li);
  });
}

function updatePage() {
  showSummary();
  showList();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const values = {};
  fieldNames.forEach((name) => {
    values[name] = document.getElementById(name).value;
  });

  if (!validateForm(values)) {
    return;
  }

  transactions.push({
    id: Date.now(),
    description: values.description.trim(),
    amount: Number(values.amount),
    type: values.type,
    category: values.category,
    date: values.date
  });

  saveData('transactions', transactions);
  form.reset();
  setToday();
  updatePage();
});

list.addEventListener('click', (event) => {
  if (event.target.classList.contains('delete')) {
    const id = Number(event.target.dataset.id);
    transactions = transactions.filter((item) => item.id !== id);
    saveData('transactions', transactions);
    updatePage();
  }
});

filter.addEventListener('change', showList);

document.getElementById('csvBtn').addEventListener('click', () => {
  let csv = 'Date,Description,Type,Category,Amount\n';
  transactions.forEach(({ date, description, type, category, amount }) => {
    csv += `${date},"${description}",${type},${category},${amount}\n`;
  });

  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  link.download = 'transactions.csv';
  link.click();
});

const themeBtn = document.getElementById('themeBtn');

function setTheme(dark) {
  document.body.classList.toggle('dark', dark);
  themeBtn.textContent = dark ? 'Light mode' : 'Dark mode';
}

themeBtn.addEventListener('click', () => {
  const dark = !document.body.classList.contains('dark');
  setTheme(dark);
  saveData('dark', dark);
});

function setToday() {
  document.getElementById('date').value = new Date().toISOString().slice(0, 10);
}

setTheme(getData('dark') === true);
setToday();
updatePage();
