// js/log.js
function login() {
  const email = document.getElementById('usser').value;
  const password = document.getElementById('pass').value;

  supabase.auth.signInWithPassword({ email, password })
    .then(({ data, error }) => {
      if (error) {
        alert("Error: " + error.message);
        return;
      }
      localStorage.setItem("Administrador", data.user.email);
      window.open("main.html", "_self");
    });
}

function logout() {
  supabase.auth.signOut()
    .then(() => {
      localStorage.removeItem("Administrador");
      window.open("index.html", "_self");
    });
}

function verusuario() {
  supabase.auth.getUser()
    .then(({ data, error }) => {
      if (!error && data.user) {
        localStorage.setItem("Administrador", data.user.email);
      }
    });
}

function toggleMenu() {
  document.getElementById('navbarNav').classList.toggle('show');
}

function abrirModal(id) {
  document.getElementById(id).classList.add('show');
}

function cerrarModal(id) {
  document.getElementById(id).classList.remove('show');
}