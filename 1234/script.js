let users = JSON.parse(localStorage.getItem("users")) || {};
let userEnrollments = JSON.parse(localStorage.getItem("userEnrollments")) || {};
let courses = JSON.parse(localStorage.getItem("courses")) || [
  { name: "Data Structures", seats: 40, time: "Mon 10-12" },
  { name: "Algorithms", seats: 40, time: "Tue 2-4" },
];

let currentUser = null;

function saveData() {
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("userEnrollments", JSON.stringify(userEnrollments));
  localStorage.setItem("courses", JSON.stringify(courses));
}

function showLogin() {
  document.getElementById("registerForm").style.display = "none";
  document.getElementById("loginForm").style.display = "block";
  document.getElementById("logoutBtn").style.display = "none";
}

function showRegister() {
  document.getElementById("loginForm").style.display = "none";
  document.getElementById("registerForm").style.display = "block";
  document.getElementById("logoutBtn").style.display = "none";
}

function register() {
  let u = document.getElementById("regUsername").value.trim();
  let p = document.getElementById("regPassword").value.trim();

  if (u && p && !users[u]) {
    users[u] = p;
    saveData();
    alert("Registered! Now login.");
    showLogin();
  } else {
    alert("Invalid or existing username.");
  }
}

function login() {
  let u = document.getElementById("loginUsername").value.trim();
  let p = document.getElementById("loginPassword").value.trim();

  if (users[u] === p) {
    currentUser = u;
    document.getElementById("loginForm").style.display = "none";
    document.getElementById("registerForm").style.display = "none";
    document.getElementById("logoutBtn").style.display = "inline-block";

    if (u === "admin") {
      loadAdminPanel();
      document.getElementById("adminPage").style.display = "block";
    } else {
      loadCourses();
      document.getElementById("coursesPage").style.display = "block";
    }
  } else {
    alert("Invalid credentials.");
  }
}

function logout() {
  currentUser = null;
  document.getElementById("coursesPage").style.display = "none";
  document.getElementById("timetablePage").style.display = "none";
  document.getElementById("adminPage").style.display = "none";
  document.getElementById("logoutBtn").style.display = "none";
  showLogin();
}

function loadCourses() {
  let list = document.getElementById("courseList");
  list.innerHTML = "";

  courses.forEach((c, index) => {
    let enrolled = userEnrollments[currentUser]?.some(course => course.name === c.name);
    let li = document.createElement("li");

    li.innerHTML = `
      ${c.name} - ${c.time} - Seats: ${c.seats}
      <button onclick="enroll(${index})" ${enrolled || c.seats === 0 ? "disabled" : ""}>Enroll</button>`;
    list.appendChild(li);
  });
}

function enroll(index) {
  let c = courses[index];
  if (!userEnrollments[currentUser]) userEnrollments[currentUser] = [];

  if (!userEnrollments[currentUser].some(course => course.name === c.name)) {
    c.seats--;
    userEnrollments[currentUser].push(c);
    saveData();
    alert("Enrolled in " + c.name);
    loadCourses();
  }
}

function showTimetable() {
  document.getElementById("coursesPage").style.display = "none";
  document.getElementById("timetablePage").style.display = "block";

  let body = document.getElementById("timetableBody");
  body.innerHTML = "";

  (userEnrollments[currentUser] || []).forEach((c, index) => {
    let row = document.createElement("tr");
    row.innerHTML = `<td>${c.name}</td><td>${c.time}</td>
      <td><button onclick="unenroll(${index})">Remove</button></td>`;
    body.appendChild(row);
  });
}

function unenroll(index) {
  let course = userEnrollments[currentUser][index];
  let courseObj = courses.find(c => c.name === course.name);
  if (courseObj) courseObj.seats++;
  userEnrollments[currentUser].splice(index, 1);
  saveData();
  showTimetable();
}

function backToCourses() {
  document.getElementById("timetablePage").style.display = "none";
  document.getElementById("coursesPage").style.display = "block";
}

function loadAdminPanel() {
  let userList = document.getElementById("adminUserList");
  userList.innerHTML = "";

  for (let u in users) {
    if (u === "admin") continue;
    let enrolled = userEnrollments[u]?.map(c => c.name).join(", ") || "None";
    let li = document.createElement("li");
    li.innerHTML = `<strong>${u}</strong>: ${enrolled}`;
    userList.appendChild(li);
  }

  let courseList = document.getElementById("adminCourseList");
  courseList.innerHTML = "";

  courses.forEach((c, index) => {
    let li = document.createElement("li");
    li.innerHTML = `
      ${c.name} (${c.time}) - Seats: ${c.seats}
      <button onclick="deleteCourse(${index})">Delete</button>`;
    courseList.appendChild(li);
  });
}

function addCourse() {
  let name = document.getElementById("newCourseName").value.trim();
  let time = document.getElementById("newCourseTime").value.trim();
  let seats = parseInt(document.getElementById("newCourseSeats").value);

  if (name && time && seats > 0) {
    courses.push({ name, time, seats });
    saveData();
    loadAdminPanel();
  } else {
    alert("Enter valid course details.");
  }
}

function deleteCourse(index) {
  const courseName = courses[index].name;

  // Remove from enrollments
  for (let user in userEnrollments) {
    userEnrollments[user] = userEnrollments[user].filter(c => c.name !== courseName);
  }

  courses.splice(index, 1);
  saveData();
  loadAdminPanel();
}
