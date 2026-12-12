const link = new URL(location.href);
const access = link.pathname.startsWith('/access/') ?
  link.pathname.slice('/access/'.length) :
  link.searchParams.get('access') || sessionStorage.getItem('shiny-client-access');
if (access) {
  sessionStorage.setItem('shiny-client-access', access);
}

const app = document.getElementById('app');
const errorBox = document.getElementById('access-error');
const list = document.getElementById('photo-list');
const files = [];
let wilayas = [];

async function api(path, options = {}) {
  const response = await fetch('/api/' + path, {
    ...options,
    headers: { Authorization: 'Bearer ' + access, ...(options.headers || {}) }
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Please try again.');
  return result;
}

function notice(text, isError = false) {
  const box = document.getElementById('success');
  box.hidden = false;
  box.style.borderColor = isError ? '#ddc0b9' : '#c6d8c7';
  box.style.background = isError ? '#fbf4f2' : '#eff7ef';
  box.textContent = text;
  box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function renderPhotos() {
  list.replaceChildren();
  document.getElementById('photo-count').textContent = files.length + (files.length === 1 ? ' photo' : ' photos');
  files.forEach((item, index) => {
    const tile = document.createElement('div');
    tile.className = 'photo';
    const img = document.createElement('img');
    img.src = item.preview;
    img.alt = item.file.name;
    const label = document.createElement('small');
    label.textContent = item.status;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Remove';
    remove.onclick = () => { URL.revokeObjectURL(item.preview); files.splice(index, 1); renderPhotos(); };
    tile.append(img, label, remove);
    list.append(tile);
  });
}

async function preparePhoto(file) {
  if (file.size <= 4 * 1024 * 1024) return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2048 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const compressed = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.8));
  if (!compressed || compressed.size > 4 * 1024 * 1024) throw new Error('This photo is too large to upload.');
  return compressed;
}

document.getElementById('photos').addEventListener('change', async event => {
  for (const file of event.target.files) {
    const item = { file, preview: URL.createObjectURL(file), status: 'Uploading…', key: null };
    files.push(item);
    renderPhotos();
    try {
      const uploadFile = await preparePhoto(file);
      const response = await api('upload', { method: 'POST', headers: { 'Content-Type': uploadFile.type }, body: uploadFile });
      item.key = response.key;
      item.status = 'Uploaded';
    } catch (error) {
      item.status = error.message;
      notice(error.message, true);
    }
    renderPhotos();
  }
  event.target.value = '';
});

document.getElementById('product-form').addEventListener('submit', async event => {
  event.preventDefault();
  const button = document.getElementById('save-product');
  const name = document.getElementById('name').value.trim();
  const priceDzd = Number(document.getElementById('price').value);
  if (!files.length || files.some(file => !file.key)) return notice('Wait for all photos to upload, then save.', true);
  button.disabled = true;
  button.textContent = 'Saving…';
  try {
    const result = await api('products', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, priceDzd, images: files.map(file => file.key) }) });
    const count = files.length;
    files.forEach(file => URL.revokeObjectURL(file.preview));
    files.length = 0;
    renderPhotos();
    event.target.reset();
    notice(result.product.name + ' saved with ' + count + (count === 1 ? ' photo. Ready for the next product.' : ' photos. Ready for the next product.'));
    document.getElementById('name').focus();
    loadRecent();
  } catch (error) { notice(error.message, true); }
  finally { button.disabled = false; button.textContent = 'Save product'; }
});

function showTab(which) {
  for (const tab of ['products', 'delivery']) {
    document.getElementById(tab + '-tab').classList.toggle('active', tab === which);
    document.getElementById(tab + '-panel').hidden = tab !== which;
  }
}
document.getElementById('products-tab').onclick = () => showTab('products');
document.getElementById('delivery-tab').onclick = () => showTab('delivery');

async function loadRecent() {
  try {
    const { products } = await api('products');
    const recent = document.getElementById('recent-list');
    recent.replaceChildren();
    for (const product of products.slice(0, 8)) {
      const row = document.createElement('div');
      row.className = 'recent-row';
      const name = document.createElement('span');
      name.textContent = product.name;
      const detail = document.createElement('small');
      detail.textContent = product.priceDzd + ' DZD · ' + product.photoCount + ' photos';
      row.append(name, detail);
      recent.append(row);
    }
  } catch {}
}

document.getElementById('delivery-form').addEventListener('submit', async event => {
  event.preventDefault();
  const button = document.getElementById('save-delivery');
  const fees = Object.fromEntries(wilayas.map((name, index) => [name, Number(document.getElementById('fee-' + index).value)]));
  button.disabled = true;
  try {
    await api('delivery', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fees }) });
    notice('Delivery prices saved.');
    showTab('products');
  } catch (error) { notice(error.message, true); }
  finally { button.disabled = false; }
});

async function start() {
  if (!access) { errorBox.hidden = false; return; }
  try {
    const [names, delivery] = await Promise.all([fetch('/wilayas.json').then(r => r.json()), api('delivery')]);
    wilayas = names;
    const container = document.getElementById('delivery-list');
    names.forEach((name, index) => {
      const row = document.createElement('label');
      row.className = 'delivery-row';
      const title = document.createElement('span');
      title.textContent = name;
      const input = document.createElement('input');
      input.id = 'fee-' + index;
      input.type = 'number';
      input.min = 0;
      input.step = 1;
      input.required = true;
      input.value = delivery.fees[name] ?? 500;
      input.setAttribute('aria-label', 'Delivery price for ' + name + ' in DZD');
      row.append(title, input, document.createTextNode('DZD'));
      container.append(row);
    });
    app.hidden = false;
    loadRecent();
  } catch (error) {
    errorBox.textContent = error.message === 'This link is invalid.' ?
      'This upload link is invalid. Ask for a new link.' :
      'Could not connect to the uploader. Check your connection and try again.';
    errorBox.hidden = false;
  }
}
start();
