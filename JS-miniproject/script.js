class Student {
  constructor(name, email, marks) {
    this.name = name;
    this.email = email;
    this.marks = marks;
  }
}

let students = JSON.parse(localStorage.getItem("students")) || [];
let editIndex = -1;

function saveToLocal() {
  localStorage.setItem("students", JSON.stringify(students));
}

function addOrUpdateStudent() {
  let name = document.getElementById("name").value.trim();
  let email = document.getElementById("email").value.trim();
  let marks = document.getElementById("marks").value.trim();
  let msg = document.getElementById("msg");

  if (name === "") { msg.textContent = "Name required"; return; }
  if (!/^\S+@\S+\.\S+$/.test(email)) { msg.textContent = "Invalid email"; return; }
  if (marks === "" || isNaN(marks)) { msg.textContent = "Marks must be a number"; return; }
  msg.textContent = "";

  if (editIndex === -1) {
      students.push(new Student(name, email, Number(marks)));
  } else {
      students[editIndex].name = name;
      students[editIndex].email = email;
      students[editIndex].marks = Number(marks);
      editIndex = -1;
      document.getElementById("submitBtn").textContent = "Add Student";
  }

  saveToLocal();
  renderTable();
  clearForm();
}

function clearForm() {
  document.getElementById("name").value = "";
  document.getElementById("email").value = "";
  document.getElementById("marks").value = "";
}

function editStudent(i) {
  let s = students[i];
  document.getElementById("name").value = s.name;
  document.getElementById("email").value = s.email;
  document.getElementById("marks").value = s.marks;
  document.getElementById("submitBtn").textContent = "Update Student";
  editIndex = i;
}

function deleteStudent(i) {
  students.splice(i,1);
  saveToLocal();
  renderTable();
}

function searchStudent() {
  let text = document.getElementById("search").value.toLowerCase();
  let filtered = students.filter(s => s.name.toLowerCase().includes(text));
  renderTable(filtered);
}

function updateDashboard() {
  document.getElementById("totalStd").textContent = students.length;

  if (students.length === 0) {
    document.getElementById("avgMarks").textContent = 0;
    document.getElementById("highMarks").textContent = 0;
    return;
  }

  let avg = students.reduce((a, b) => a + b.marks, 0) / students.length;
  let high = Math.max(...students.map(s => s.marks));

  document.getElementById("avgMarks").textContent = avg.toFixed(2);
  document.getElementById("highMarks").textContent = high;
}

function renderTable(data = students) {
  let body = document.getElementById("tableBody");
  body.innerHTML = "";

  data.forEach((s, index) => {
    let row = `
      <tr class="${s.marks < 35 ? "low" : ""}">
        <td>${s.name}</td>
        <td>${s.email}</td>
        <td>${s.marks}</td>
        <td>
          <button onclick="editStudent(${index})">Edit</button>
          <button onclick="deleteStudent(${index})">Delete</button>
        </td>
      </tr>`;
    body.innerHTML += row;
  });

  updateDashboard();
}

async function loadExternalJSON() {
  try {
    let response = await fetch("students.json");
    let data = await response.json();
    students = students.concat(data);
    saveToLocal();
    renderTable();
  } catch (e) {
    alert("Could not load JSON!");
  }
}

renderTable();
