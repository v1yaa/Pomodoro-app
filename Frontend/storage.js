const storageApiUrl = 'http://localhost:4000/api/storage';

const uploadForm = document.getElementById('upload-form');
const fileInput = document.getElementById('file-input');
const fileList = document.getElementById('file-list');

function getToken() {
  return localStorage.getItem('token');
}

async function fetchFiles() {
  const token = getToken();
  const res = await fetch(`${storageApiUrl}/myfiles`, {
    headers: { Authorization: 'Bearer ' + token },
  });
  const files = await res.json();
  fileList.innerHTML = '';
  files.forEach(file => {
    const li = document.createElement('li');
    li.innerHTML = `
      <a href="${storageApiUrl}/download/${file._id}" target="_blank">${file.originalname}</a>
      <button onclick="deleteFile('${file._id}')">Delete</button>
    `;
    fileList.appendChild(li);
  });
}

window.deleteFile = async function(id) {
  const token = getToken();
  if (!confirm('Delete this file?')) return;
  await fetch(`${storageApiUrl}/delete/${id}`, {
    method: 'DELETE',
    headers: { Authorization: 'Bearer ' + token },
  });
  fetchFiles();
};

uploadForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const file = fileInput.files[0];
  if (!file) return;
  const token = getToken();
  const formData = new FormData();
  formData.append('file', file);

  await fetch(`${storageApiUrl}/upload`, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token },
    body: formData
  });
  fileInput.value = '';
  fetchFiles();
});

fetchFiles();